/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Pieza oscura y cinematográfica a 75 BPM en Si bemol menor: pedal grave, campanas FM, una "voz"
   sintética con formantes, 808 y batería a medio tiempo. Colores de menor armónico (La natural) y
   un toque frigio (Do bemol). Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var BPM = 75;
  var BEAT = 60 / BPM;
  var BAR = BEAT * 4;
  var STEP = BEAT / 4; // semicorchea

  // Un acorde por compás, en ciclos de 4 (notas MIDI). sub = nota del 808 / bajo
  var PROG_A = [
    { sub: 34, pad: [58, 61, 65, 68, 72] },   // Sibm9
    { sub: 34, pad: [58, 61, 65, 68, 71] },   // Sibm con Do bemol (frigio)
    { sub: 42, pad: [54, 58, 61, 65, 72] },   // Solbmaj7(9)
    { sub: 41, pad: [57, 60, 63, 65, 66] }    // Fa7(b9): La natural, tensión que vuelve a Sib
  ];
  var PROG_B = [
    { sub: 39, pad: [54, 58, 61, 63, 65] },   // Mibm9
    { sub: 42, pad: [54, 58, 61, 65, 68] },   // Solbmaj7
    { sub: 44, pad: [56, 60, 63, 68, 70] },   // Lab(add9)
    { sub: 41, pad: [57, 60, 63, 65, 66] }    // Fa7(b9)
  ];
  // Campanas: corcheas sobre las notas del acorde (una octava arriba)
  var BELL = [4, 2, 0, 1, 2, 4, 3, 1];

  // "Voz": [paso dentro del compás, nota, duración en pasos], un compás por acorde
  var VOX_A = [
    [[0, 77, 6], [6, 78, 2], [8, 77, 8]],
    [[0, 73, 4], [4, 72, 4], [8, 70, 8]],
    [[0, 70, 4], [4, 72, 4], [8, 73, 6], [14, 72, 2]],
    [[0, 69, 8], [8, 72, 4], [12, 69, 4]]
  ];
  var VOX_B = [
    [[0, 82, 6], [6, 80, 2], [8, 78, 8]],
    [[0, 77, 4], [4, 78, 4], [8, 80, 8]],
    [[0, 84, 6], [6, 82, 2], [8, 80, 8]],
    [[0, 81, 6], [6, 78, 2], [8, 77, 4], [12, 75, 4]]
  ];

  /* Forma (en compases), 48 en total y vuelve al 8:
     0–7 intro (pedal, pads y campanas) · 8–15 entra la batería y el 808
     16–23 tema A con la voz · 24–31 tema B, más arriba · 32–39 respiro sin batería
     40–47 final con todo y campanas una octava arriba */
  var LOOP_START = 8, LOOP_END = 48;

  var ctx = null, master, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow;
  var playing = false, timer = null, nextTime = 0, step = 0, lastVox = null;

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function makeImpulse(seconds, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * seconds);
    var buf = ctx.createBuffer(2, len, rate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  var noiseBuf = null;
  function noise() {
    if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }

  function panner(v) {
    if (!ctx.createStereoPanner) return ctx.createGain();
    var p = ctx.createStereoPanner(); p.pan.value = v; return p;
  }

  function build(c) {
    ctx = c || new (window.AudioContext || window.webkitAudioContext)();

    master = ctx.createGain();
    master.gain.value = c ? .9 : 0;
    warm = ctx.createBiquadFilter(); // quita el brillo digital, como una cinta
    warm.type = 'lowpass'; warm.frequency.value = 8500; warm.Q.value = .5;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = .015; comp.release.value = .25;
    master.connect(warm); warm.connect(comp); comp.connect(ctx.destination);

    // Bus que "bombea" con el bombo (sidechain): pads, bajo y arpegio pasan por aquí
    duck = ctx.createGain(); duck.gain.value = 1; duck.connect(master);

    reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(5, 2.4);
    revSend = ctx.createGain(); revSend.gain.value = .8;
    var revTone = ctx.createBiquadFilter(); revTone.type = 'highpass'; revTone.frequency.value = 220;
    revSend.connect(revTone); revTone.connect(reverb); reverb.connect(master);

    // Eco a corchea con puntillo, rebotando entre izquierda y derecha
    delaySend = ctx.createGain(); delaySend.gain.value = .5;
    var dl = ctx.createDelay(2), dr = ctx.createDelay(2);
    dl.delayTime.value = BEAT * .75; dr.delayTime.value = BEAT * .75;
    var fb = ctx.createGain(); fb.gain.value = .42;
    var tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
    var pl = panner(-.6), pr = panner(.6);
    delaySend.connect(dl); dl.connect(tone); tone.connect(pl); pl.connect(master);
    tone.connect(dr); dr.connect(fb); fb.connect(dl); dr.connect(pr); pr.connect(master);
    tone.connect(revSend);

    // Pads: chorus estéreo (dos retardos cortos modulados)
    padBus = ctx.createGain(); padBus.gain.value = 1;
    padBus.connect(duck); padBus.connect(revSend);
    [[.012, .31, -.8], [.017, .23, .8]].forEach(function (cfg) {
      var d = ctx.createDelay(.05); d.delayTime.value = cfg[0];
      var lfo = ctx.createOscillator(); lfo.frequency.value = cfg[1];
      var depth = ctx.createGain(); depth.gain.value = .003;
      lfo.connect(depth); depth.connect(d.delayTime); lfo.start();
      var g = ctx.createGain(); g.gain.value = .6;
      var p = panner(cfg[2]);
      padBus.connect(d); d.connect(g); g.connect(p); p.connect(duck);
    });

    // "Wow" de cinta: una ondulación lentísima de afinación para los sintes
    var w = ctx.createOscillator(); w.frequency.value = .21;
    wow = ctx.createGain(); wow.gain.value = 5; // centésimas
    w.connect(wow); w.start();
  }

  /* ---------- Instrumentos ---------- */

  // Pad oscuro: sierras desafinadas muy filtradas y un seno una octava abajo
  function pad(notes, t, dur, bright) {
    var out = ctx.createGain();
    out.gain.value = 0;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.045, t + .9);
    out.gain.setValueAtTime(.045, t + dur - .2);
    out.gain.linearRampToValueAtTime(0, t + dur + 1.6);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 1.5;
    lp.frequency.setValueAtTime(420 * bright, t);
    lp.frequency.linearRampToValueAtTime(1100 * bright, t + dur * .6);
    lp.frequency.linearRampToValueAtTime(500 * bright, t + dur + 1.6);
    lp.connect(out); out.connect(padBus);
    notes.forEach(function (n, i) {
      [-12, 0, 10].forEach(function (cents) {
        var o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(n);
        o.detune.value = cents + (Math.random() * 4 - 2);
        wow.connect(o.detune);
        var g = ctx.createGain(); g.gain.value = i === 0 ? .38 : .28;
        o.connect(g); g.connect(lp);
        o.start(t); o.stop(t + dur + 1.8);
      });
    });
    var s = ctx.createOscillator(); s.type = 'sine'; s.frequency.value = mtof(notes[0] - 12);
    var sg = ctx.createGain(); sg.gain.value = .2;
    s.connect(sg); sg.connect(lp); s.start(t); s.stop(t + dur + 1.8);
  }

  // Pedal grave: Sib sostenido con un leve latido, para la intro y el respiro
  function drone(n, t, dur, vel) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.value = mtof(n); o2.frequency.value = mtof(n) * 1.003;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.16 * vel, t + 1.2);
    g.gain.setValueAtTime(.16 * vel, t + dur - .4);
    g.gain.linearRampToValueAtTime(0, t + dur + .6);
    var o2g = ctx.createGain(); o2g.gain.value = .4;
    o.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(g); g.connect(duck);
    o.start(t); o2.start(t); o.stop(t + dur + .7); o2.stop(t + dur + .7);
  }

  // Campana FM (tipo piano eléctrico / caja de música), con eco y sala
  function bell(n, t, vel, bright) {
    var f = mtof(n);
    var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    car.type = 'sine'; mod.type = 'sine';
    car.frequency.value = f; mod.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 2.2 * bright, t);
    mg.gain.exponentialRampToValueAtTime(f * .05 + 1, t + .9);
    mod.connect(mg); mg.connect(car.frequency);
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.05 * vel, t + .004);
    g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
    var p = panner((Math.random() - .5) * .7);
    car.connect(g); g.connect(p); p.connect(duck); g.connect(delaySend); g.connect(revSend);
    car.start(t); mod.start(t); car.stop(t + 1.7); mod.stop(t + 1.7);
  }

  // "Voz" sintética: sierra + pulso por dos formantes ("aah"), ligada, con vibrato que entra tarde
  function vox(n, t, len, vel, low) {
    var dur = len * STEP, f = mtof(n);
    var out = ctx.createGain();
    out.gain.value = 0;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.11 * vel, t + .08);
    out.gain.setTargetAtTime(.085 * vel, t + .15, .4);
    out.gain.setTargetAtTime(0, t + dur - .02, .12);
    var f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), f3 = ctx.createBiquadFilter();
    f1.type = f2.type = f3.type = 'bandpass';
    f1.frequency.value = low ? 650 : 780; f1.Q.value = 5;
    f2.frequency.value = low ? 1050 : 1180; f2.Q.value = 7;
    f3.frequency.value = 2600; f3.Q.value = 9;
    var g2 = ctx.createGain(); g2.gain.value = .55;
    var g3 = ctx.createGain(); g3.gain.value = .25;
    var body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 900; // fundamental, para que no suene a lata
    var gb = ctx.createGain(); gb.gain.value = .35;
    var vib = ctx.createOscillator(); vib.frequency.value = 5;
    var va = ctx.createGain();
    va.gain.setValueAtTime(0, t);
    va.gain.setValueAtTime(0, t + Math.min(.4, dur * .4));
    va.gain.linearRampToValueAtTime(18, t + Math.min(1, dur * .9));
    vib.connect(va);
    var from = lastVox && t - lastVox.end < .05 ? lastVox.f : f;
    [['sawtooth', -5, .5], ['sawtooth', 5, .5], ['square', 0, .3]].forEach(function (v) {
      var o = ctx.createOscillator(); o.type = v[0];
      o.frequency.setValueAtTime(from, t);
      o.frequency.setTargetAtTime(f, t, .035);
      o.detune.value = v[1];
      va.connect(o.detune); wow.connect(o.detune);
      var g = ctx.createGain(); g.gain.value = v[2];
      o.connect(g); g.connect(f1); g.connect(f2); g.connect(f3); g.connect(body);
      o.start(t); o.stop(t + dur + .8);
    });
    vib.start(t); vib.stop(t + dur + .8);
    f1.connect(out); f2.connect(g2); g2.connect(out); f3.connect(g3); g3.connect(out); body.connect(gb); gb.connect(out);
    out.connect(master); out.connect(delaySend); out.connect(revSend);
    lastVox = { f: f, end: t + dur };
  }

  // Bombo corto y seco: el peso grave lo pone el 808
  function kick(t, vel) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(52, t + .07);
    g.gain.setValueAtTime(.5 * vel, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .25);
    var c = noise(), hp = ctx.createBiquadFilter(), cg = ctx.createGain(); // clic de ataque
    hp.type = 'highpass'; hp.frequency.value = 3000;
    cg.gain.setValueAtTime(.06 * vel, t); cg.gain.exponentialRampToValueAtTime(.001, t + .012);
    c.connect(hp); hp.connect(cg); cg.connect(master); c.start(t); c.stop(t + .02);
    // el resto de la mezcla se aparta un instante
    duck.gain.cancelScheduledValues(t);
    duck.gain.setValueAtTime(.5, t);
    duck.gain.setTargetAtTime(1, t + .03, .14);
  }

  var SAT = new Float32Array(257);
  for (var si = 0; si < 257; si++) { var sx = si / 128 - 1; SAT[si] = Math.tanh(sx * 2.2) / Math.tanh(2.2); }

  // 808: seno grave afinado a la nota del acorde, con caída de tono al golpear y cola larga
  function sub808(n, t, len, vel) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    var f = mtof(n);
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 2.2, t);
    o.frequency.exponentialRampToValueAtTime(f, t + .06);
    var sat = ctx.createWaveShaper(); // un poco de saturación para que se oiga en altavoces pequeños
    sat.curve = SAT; // curva impar: el silencio sigue siendo silencio (sin corriente continua)
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.27 * vel, t + .008);
    g.gain.setTargetAtTime(.17 * vel, t + .05, .35);
    g.gain.setTargetAtTime(0, t + len - .04, .05);
    o.connect(sat); sat.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + .3);
  }

  // Palmada con chasquido, seca y con algo de sala (nada de caja ochentera)
  function clap(t, vel) {
    [0, .009, .019, .03].forEach(function (d, i) {
      var c = noise(), f = ctx.createBiquadFilter(), cg = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.1;
      var last = i === 3;
      cg.gain.setValueAtTime(0, t + d);
      cg.gain.linearRampToValueAtTime((last ? .13 : .09) * vel, t + d + .001);
      cg.gain.exponentialRampToValueAtTime(.001, t + d + (last ? .19 : .01));
      c.connect(f); f.connect(cg); cg.connect(master);
      if (last) { var rs = ctx.createGain(); rs.gain.value = .55; cg.connect(rs); rs.connect(revSend); }
      c.start(t + d); c.stop(t + d + .22);
    });
    var s = noise(), hp = ctx.createBiquadFilter(), sg = ctx.createGain(); // chasquido de dedos
    hp.type = 'highpass'; hp.frequency.value = 3500;
    sg.gain.setValueAtTime(.05 * vel, t); sg.gain.exponentialRampToValueAtTime(.001, t + .05);
    s.connect(hp); hp.connect(sg); sg.connect(master); s.start(t); s.stop(t + .06);
  }

  function hat(t, vel, open) {
    var s = noise(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = open ? 6500 : 8000;
    var len = open ? .28 : .045;
    g.gain.setValueAtTime(.04 * vel, t);
    g.gain.exponentialRampToValueAtTime(.001, t + len);
    var p = panner(open ? -.2 : .25);
    s.connect(hp); hp.connect(g); g.connect(p); p.connect(master);
    if (open) g.connect(revSend);
    s.start(t); s.stop(t + len + .02);
  }

  // Subida de ruido filtrado que anuncia la siguiente parte
  function riser(t, dur) {
    var s = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.loop = true;
    bp.type = 'bandpass'; bp.Q.value = 2.5;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.06, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + .05);
    s.connect(bp); bp.connect(g); g.connect(master); g.connect(revSend);
    s.start(t); s.stop(t + dur + .1);
  }

  // Golpe de platillo suave al empezar una parte
  function swell(t) {
    var s = noise(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = 4000;
    g.gain.setValueAtTime(.07, t);
    g.gain.exponentialRampToValueAtTime(.001, t + 2.5);
    s.connect(hp); hp.connect(g); g.connect(master); g.connect(revSend);
    s.start(t); s.stop(t + 2.6);
  }

  /* ---------- Secuenciador ---------- */
  function schedule(t, s) {
    var stepInBar = s % 16;
    var bar = Math.floor(s / 16);
    var intro = bar < 8, groove = bar >= 8 && bar < 16, themeA = bar >= 16 && bar < 24,
        themeB = bar >= 24 && bar < 32, breath = bar >= 32 && bar < 40, finale = bar >= 40;
    var useB = themeB || finale;
    var ci = bar % 4;
    var chord = (useB ? PROG_B : PROG_A)[ci];
    var drums = groove || themeA || themeB || finale;

    if (stepInBar === 0) {
      var bright = intro ? .55 + bar * .06 : breath ? .7 : finale ? 1.25 : 1;
      pad(chord.pad, t, BAR, bright);
      if (bar === 8 || bar === 16 || bar === 40) swell(t);
      if (intro || breath) drone(chord.sub + 12, t, BAR, intro && bar < 2 ? .6 : 1);
    }

    // Campanas
    if (bar >= 4 && stepInBar % 2 === 0) {
      var k = stepInBar / 2;
      if (bar >= 6 || k % 2 === 0) {
        var up = finale ? 24 : 12;
        bell(chord.pad[BELL[k]] + up, t, k % 4 === 0 ? 1 : .65, breath ? .5 : intro ? .7 : 1);
      }
    }

    // Voz
    if (themeA || themeB || finale || breath) {
      var phrase = (useB ? VOX_B : VOX_A)[ci];
      for (var i = 0; i < phrase.length; i++) {
        if (phrase[i][0] !== stepInBar) continue;
        if (breath) { if (phrase[i][2] >= 8) vox(phrase[i][1] - 12, t, phrase[i][2], .6, true); }
        else vox(phrase[i][1], t, phrase[i][2], 1, false);
      }
    }

    // Batería a medio tiempo: bombo + 808 en un patrón de 2 compases, palmada en 2 y 4, hats en negras
    if (drums) {
      var second = bar % 2 === 1;
      var hits = second ? [0] : [0, 7, 10];
      var hi = hits.indexOf(stepInBar);
      if (hi !== -1) {
        var next = hi + 1 < hits.length ? hits[hi + 1] : 16;
        kick(t, stepInBar === 0 ? 1 : .75);
        sub808(chord.sub, t, (next - stepInBar) * STEP, stepInBar === 0 ? 1 : .85);
      }
      if (second && stepInBar === 14 && !groove) sub808(chord.sub + 12, t, STEP * 2, .6); // recogida
      if (stepInBar === 4 || stepInBar === 12) clap(t, 1);
      if (stepInBar % 4 === 0) hat(t, 1, false);
      else if (stepInBar % 2 === 0) hat(t, .45, false);
      else if (!groove) hat(t, .16, false);
      if (second && finale && stepInBar % 4 === 2) hat(t, .5, true);
      if (bar % 4 === 3 && stepInBar === 14) {
        for (var r = 0; r < 6; r++) hat(t + r * STEP / 3, .35 + r * .1, false);
      }
    } else if (breath && stepInBar % 4 === 0) {
      hat(t, .28, false);
    }

    if (stepInBar === 0 && (bar === 7 || bar === 15 || bar === 39)) riser(t, BAR);
  }

  function tick() {
    while (nextTime < ctx.currentTime + .15) {
      schedule(nextTime, step);
      nextTime += STEP;
      step++;
      if (step >= 16 * LOOP_END) step = 16 * LOOP_START;
    }
  }

  function play() {
    if (!ctx) build();
    if (ctx.state === 'suspended') ctx.resume();
    playing = true;
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(.9, now + 2.5);
    if (!timer) {
      nextTime = now + .1;
      timer = setInterval(tick, 25);
    }
  }

  function stop() {
    if (!ctx) return;
    playing = false;
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 1.2);
    setTimeout(function () {
      if (!playing) { clearInterval(timer); timer = null; step = 0; lastVox = null; ctx.suspend(); }
    }, 1400);
  }

  // Los navegadores no dejan sonar nada hasta que la persona interactúa con la página:
  // la música se pone en marcha al cargar y, si el navegador la retiene, suena con el primer toque o tecla.
  function audible() { return playing && ctx && ctx.state === 'running'; }

  // En iPhone el audio web se calla con el interruptor de silencio: un <audio> mudo en bucle y la
  // sesión de audio en modo "playback" hacen que suene como un vídeo, aunque el móvil esté en silencio.
  var touch = 'ontouchend' in window, silentEl = null;
  function silentWav() {
    var n = 4000, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    function w(o, str) { for (var i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    w(36, 'data'); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function wake() { // se llama dentro de un toque o clic
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (err) {}
    if (touch) {
      if (!silentEl) {
        silentEl = document.createElement('audio');
        silentEl.setAttribute('playsinline', ''); silentEl.loop = true; silentEl.src = silentWav();
      }
      var pr = silentEl.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    if (ctx && ctx.state !== 'running') {
      ctx.resume();
      var one = ctx.createBufferSource(); one.buffer = ctx.createBuffer(1, 1, 22050);
      one.connect(ctx.destination); one.start(0);
    }
  }

  // Los navegadores no dejan sonar nada hasta que la persona interactúa con la página:
  // la música se pone en marcha al cargar y, si el navegador la retiene, suena con el primer toque o tecla.
  function unlock(e) {
    if (e && e.target && e.target.closest && e.target.closest('[data-music-toggle]')) return; // el botón decide por sí mismo
    if (playing && !audible() && !document.hidden) wake();
  }
  ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  });

  window.JJMusic = {
    toggle: function () {
      if (playing && !audible()) { wake(); return true; } // estaba retenida: el toque la hace sonar
      if (playing) { stop(); if (silentEl) silentEl.pause(); }
      else { play(); wake(); }
      return playing;
    },
    start: function () { if (!playing) play(); return audible(); },
    isPlaying: function () { return playing; },
    isAudible: audible,
    onState: function (fn) { if (ctx) ctx.addEventListener('statechange', fn); },
    // Renderiza la pista sin sonar (para pruebas): devuelve una promesa con el AudioBuffer
    render: function (seconds, rate) {
      var saved = [ctx, master, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow, lastVox];
      var off = new OfflineAudioContext(2, Math.ceil((rate || 44100) * seconds), rate || 44100);
      build(off); lastVox = null;
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t, s);
      var p = off.startRendering();
      ctx = saved[0]; master = saved[1]; comp = saved[2]; warm = saved[3]; duck = saved[4]; padBus = saved[5];
      reverb = saved[6]; revSend = saved[7]; delay = saved[8]; delaySend = saved[9]; wow = saved[10]; lastVox = saved[11];
      return p;
    }
  };

  // Pausa si la pestaña se oculta; reanuda al volver si estaba sonando
  var wasPlaying = false;
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { wasPlaying = playing; if (playing) ctx.suspend(); }
    else if (wasPlaying) ctx.resume();
  });
})();
