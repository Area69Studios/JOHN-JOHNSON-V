/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Synth de atardecer a 76 BPM en Re menor / Fa mayor (Rem9 – Sib – Fa – Do): pads con chorus, bajo que bombea con el bombo,
   arpegio con eco, melodía principal con vibrato y una forma de canción completa (~2:30 en bucle).
   Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var BPM = 76;
  var BEAT = 60 / BPM;
  var BAR = BEAT * 4;
  var STEP = BEAT / 4; // semicorchea

  // Progresión de 4 acordes (vi–IV–I–V), 2 compases cada uno (notas MIDI)
  var CHORDS = [
    { root: 38, pad: [53, 57, 60, 62, 64] },      // Dm9
    { root: 34, pad: [50, 53, 57, 58, 62] },      // Bbmaj7(9)
    { root: 41, pad: [53, 57, 60, 64, 67] },      // Fmaj7(9)
    { root: 36, pad: [50, 52, 55, 57, 60] }       // C6/9
  ];
  // Arpegio: índices sobre las notas del pad (una octava arriba), 16 pasos por compás
  var ARP = [0, 2, 4, 3, 1, 3, 4, 2, 0, 2, 4, 3, 2, 4, 3, 1];

  // Melodía: [paso dentro de los 2 compases del acorde, nota, duración en pasos]
  // A: gancho sincopado que sube y cae · B: respuesta una octava más arriba que vuelve al Re
  var MEL_A = [
    [[0, 74, 3], [3, 77, 3], [6, 81, 4], [10, 79, 2], [12, 77, 4], [16, 76, 3], [19, 77, 3], [22, 76, 2], [24, 74, 8]],
    [[0, 74, 3], [3, 77, 3], [6, 82, 4], [10, 81, 2], [12, 77, 4], [16, 81, 8], [24, 79, 6]],
    [[0, 77, 3], [3, 81, 3], [6, 84, 4], [10, 81, 2], [12, 79, 4], [16, 77, 3], [19, 79, 3], [22, 77, 2], [24, 76, 8]],
    [[0, 76, 4], [4, 79, 4], [8, 81, 6], [14, 79, 2], [16, 76, 8], [24, 74, 6]]
  ];
  var MEL_B = [
    [[0, 86, 6], [6, 84, 2], [8, 81, 8], [16, 84, 3], [19, 86, 3], [22, 88, 2], [24, 86, 8]],
    [[0, 86, 4], [4, 84, 4], [8, 82, 4], [12, 81, 4], [16, 77, 8], [24, 81, 6]],
    [[0, 84, 6], [6, 81, 2], [8, 79, 4], [12, 77, 4], [16, 79, 3], [19, 81, 3], [22, 84, 2], [24, 81, 8]],
    [[0, 79, 6], [6, 81, 2], [8, 76, 8], [16, 74, 4], [20, 76, 4], [24, 74, 8]]
  ];

  /* Forma (en compases), 48 en total y vuelve al 8:
     0–7 intro (pads que se abren, luego bajo y arpegio) · 8–15 groove con batería
     16–31 estribillo con melodía (A y B) · 32–39 respiro (sin batería, eco de la melodía)
     40–47 estribillo final con melodía B doblada y arpegio arriba */
  var LOOP_START = 8, LOOP_END = 48;

  var ctx = null, master, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow;
  var playing = false, timer = null, nextTime = 0, step = 0, lastLead = null;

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
    warm.type = 'lowpass'; warm.frequency.value = 11000; warm.Q.value = .5;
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

  function pad(notes, t, dur, bright) {
    var out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.05, t + 1.8);
    out.gain.setValueAtTime(.05, t + dur - .3);
    out.gain.linearRampToValueAtTime(0, t + dur + 2.2);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(500 * bright, t);
    lp.frequency.linearRampToValueAtTime(1700 * bright, t + dur * .5);
    lp.frequency.linearRampToValueAtTime(700 * bright, t + dur + 2.2);
    lp.connect(out); out.connect(padBus);

    notes.forEach(function (n, i) {
      [-11, 0, 9].forEach(function (cents) {
        var o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(n);
        o.detune.value = cents + (Math.random() * 4 - 2);
        wow.connect(o.detune);
        var g = ctx.createGain(); g.gain.value = i === 0 ? .4 : .3;
        o.connect(g); g.connect(lp);
        o.start(t); o.stop(t + dur + 2.4);
      });
    });
    // Una octava baja de seno para dar cuerpo
    var s = ctx.createOscillator(); s.type = 'sine'; s.frequency.value = mtof(notes[0] - 12);
    var sg = ctx.createGain(); sg.gain.value = .15;
    s.connect(sg); sg.connect(lp); s.start(t); s.stop(t + dur + 2.4);
  }

  function bass(n, t, len, vel) {
    var sub = ctx.createOscillator(), saw = ctx.createOscillator();
    sub.type = 'sine'; saw.type = 'sawtooth';
    sub.frequency.value = mtof(n); saw.frequency.value = mtof(n);
    var sg = ctx.createGain(); sg.gain.value = 1;
    var wg = ctx.createGain(); wg.gain.value = .35;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 4;
    lp.frequency.setValueAtTime(180, t);
    lp.frequency.linearRampToValueAtTime(900 * vel, t + .02);
    lp.frequency.exponentialRampToValueAtTime(200, t + Math.min(len, .35));
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.2 * vel, t + .015);
    g.gain.setTargetAtTime(.13 * vel, t + .05, .15);
    g.gain.setTargetAtTime(0, t + len, .05);
    sub.connect(sg); saw.connect(wg); sg.connect(g); wg.connect(lp); lp.connect(g); g.connect(duck);
    sub.start(t); saw.start(t); sub.stop(t + len + .4); saw.stop(t + len + .4);
  }

  function pluck(n, t, vel, cutoff) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'square'; o2.type = 'triangle';
    o.frequency.value = mtof(n); o2.frequency.value = mtof(n + 12);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3;
    lp.frequency.setValueAtTime(cutoff, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + .22);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.03 * vel, t + .004);
    g.gain.exponentialRampToValueAtTime(.0006, t + .38);
    var g2 = ctx.createGain(); g2.gain.value = .35;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
    var p = panner((Math.random() - .5) * .5);
    g.connect(p); p.connect(duck); g.connect(delaySend); g.connect(revSend);
    o.start(t); o2.start(t); o.stop(t + .42); o2.stop(t + .42);
  }

  // Melodía principal: dos sierras + pulso, ligado entre notas, vibrato que entra tarde
  function lead(n, t, len, vel, octaveUp) {
    var dur = len * STEP;
    var f = mtof(n);
    var out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.08 * vel, t + .04);
    out.gain.setTargetAtTime(.062 * vel, t + .1, .3);
    out.gain.setTargetAtTime(0, t + dur - .02, .09);

    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.linearRampToValueAtTime(3200, t + .08);
    lp.frequency.setTargetAtTime(1800, t + .1, .4);

    var vib = ctx.createOscillator(); vib.frequency.value = 5.2;
    var vibAmt = ctx.createGain();
    vibAmt.gain.setValueAtTime(0, t);
    vibAmt.gain.setValueAtTime(0, t + Math.min(.35, dur * .4));
    vibAmt.gain.linearRampToValueAtTime(14, t + Math.min(.9, dur * .9));
    vib.connect(vibAmt);

    var voices = [['sawtooth', -6, .5], ['sawtooth', 6, .5], ['square', 0, .25]];
    if (octaveUp) voices.push(['triangle', 1200, .3]);
    voices.forEach(function (v) {
      var o = ctx.createOscillator(); o.type = v[0];
      // ligado: arranca desde la nota anterior y se desliza
      var from = lastLead && t - lastLead.end < .05 ? lastLead.f : f;
      o.frequency.setValueAtTime(from, t);
      o.frequency.setTargetAtTime(f, t, .025);
      o.detune.value = v[1];
      vibAmt.connect(o.detune); wow.connect(o.detune);
      var g = ctx.createGain(); g.gain.value = v[2];
      o.connect(g); g.connect(lp);
      o.start(t); o.stop(t + dur + .6);
    });
    vib.start(t); vib.stop(t + dur + .6);
    lp.connect(out);
    out.connect(master); out.connect(delaySend); out.connect(revSend);
    lastLead = { f: f, end: t + dur };
  }

  function kick(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(44, t + .12);
    g.gain.setValueAtTime(.55, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .55);
    var c = noise(), hp = ctx.createBiquadFilter(), cg = ctx.createGain(); // clic de ataque
    hp.type = 'highpass'; hp.frequency.value = 2500;
    cg.gain.setValueAtTime(.08, t); cg.gain.exponentialRampToValueAtTime(.001, t + .015);
    c.connect(hp); hp.connect(cg); cg.connect(master); c.start(t); c.stop(t + .02);
    // el resto de la mezcla se aparta un instante
    duck.gain.cancelScheduledValues(t);
    duck.gain.setValueAtTime(.45, t);
    duck.gain.setTargetAtTime(1, t + .03, .12);
  }

  function snare(t) { // caja ochentera con palmada y mucha reverb
    var s = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .7;
    g.gain.setValueAtTime(.17, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .3);
    s.connect(bp); bp.connect(g); g.connect(master);
    var rs = ctx.createGain(); rs.gain.value = 1.5; g.connect(rs); rs.connect(revSend);
    s.start(t); s.stop(t + .32);
    var o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(150, t + .1);
    og.gain.setValueAtTime(.11, t); og.gain.exponentialRampToValueAtTime(.001, t + .14);
    o.connect(og); og.connect(master); o.start(t); o.stop(t + .16);
    // palmada: tres golpes de ruido muy seguidos
    [0, .011, .023].forEach(function (d, i) {
      var c = noise(), f = ctx.createBiquadFilter(), cg = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 1.4;
      cg.gain.setValueAtTime(.1, t + d);
      cg.gain.exponentialRampToValueAtTime(.001, t + d + (i === 2 ? .16 : .012));
      c.connect(f); f.connect(cg); cg.connect(master); cg.connect(revSend);
      c.start(t + d); c.stop(t + d + .2);
    });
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

  function shaker(t, vel) {
    var s = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 9000; bp.Q.value = 1;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.014 * vel, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + .07);
    var p = panner(-.4);
    s.connect(bp); bp.connect(g); g.connect(p); p.connect(master);
    s.start(t); s.stop(t + .09);
  }

  function tom(t, n) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(mtof(n) * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(mtof(n), t + .08);
    g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
    o.connect(g); g.connect(master); g.connect(revSend);
    o.start(t); o.stop(t + .4);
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
    var ci = Math.floor(bar / 2) % CHORDS.length;
    var chord = CHORDS[ci];
    var stepInChord = (bar % 2) * 16 + stepInBar;

    var intro = bar < 8, groove = bar >= 8 && bar < 16, chorus = bar >= 16 && bar < 32,
        breath = bar >= 32 && bar < 40, finale = bar >= 40;
    var drums = groove || chorus || finale;

    if (stepInChord === 0) {
      var bright = bar < 4 ? .6 + bar * .1 : breath ? .75 : finale ? 1.2 : 1;
      pad(chord.pad, t, BAR * 2, bright);
    }
    if (stepInBar === 0 && (bar === 8 || bar === 16 || bar === 40)) swell(t);

    // Bajo
    if (bar >= 4) {
      if (breath) {
        if (stepInChord === 0) bass(chord.root, t, BAR * 2 - .1, .7);
      } else if ([0, 3, 8, 10, 14].indexOf(stepInBar) !== -1) {
        var oct = stepInBar === 14 ? 12 : 0;
        bass(chord.root + oct, t, STEP * (stepInBar === 0 || stepInBar === 8 ? 2.6 : 1.8), stepInBar === 0 ? 1 : .7);
      } else if (drums && stepInBar === 12 && bar % 2 === 1) {
        bass(chord.root + 7, t, STEP * 1.5, .55); // nota de paso antes del cambio de acorde
      }
    }

    // Arpegio
    if (bar >= 6 || (bar >= 4 && stepInBar % 4 === 0)) {
      if (stepInBar % 2 === 0) {
        var up = finale ? 24 : 12;
        var cut = intro ? 1400 + bar * 120 : breath ? 1200 : 2800;
        pluck(chord.pad[ARP[stepInBar]] + up, t, stepInBar % 4 === 0 ? 1 : .6, cut);
      }
    }

    // Melodía
    if (chorus || finale || breath) {
      var phraseB = finale || bar >= 24;
      var mel = (phraseB ? MEL_B : MEL_A)[ci];
      for (var i = 0; i < mel.length; i++) {
        if (mel[i][0] === stepInChord) {
          if (breath) {
            // en el respiro, solo un eco suave de las notas largas, una octava abajo
            if (mel[i][2] >= 8) lead(mel[i][1] - 12, t, mel[i][2], .55, false);
          } else lead(mel[i][1], t, mel[i][2], 1, finale);
        }
      }
    }

    // Batería
    if (drums) {
      if (stepInBar === 0 || stepInBar === 10) kick(t);
      if (stepInBar === 4 || stepInBar === 12) snare(t);
      if (stepInBar % 2 === 0) hat(t, stepInBar % 4 === 2 ? 1 : .5, false);
      if (stepInBar === 14 && (chorus || finale)) hat(t, .8, true);
      if (chorus || finale) shaker(t, stepInBar % 4 === 2 ? 1 : .6);
      // redoble de toms al final de cada 8 compases
      if (bar % 8 === 7 && stepInBar >= 12) tom(t, [52, 48, 45, 41][stepInBar - 12]);
    } else if (breath && stepInBar % 4 === 2) {
      hat(t, .35, false);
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
      if (!playing) { clearInterval(timer); timer = null; step = 0; lastLead = null; ctx.suspend(); }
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
      var saved = [ctx, master, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow, lastLead];
      var off = new OfflineAudioContext(2, Math.ceil((rate || 44100) * seconds), rate || 44100);
      build(off); lastLead = null;
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t, s);
      var p = off.startRendering();
      ctx = saved[0]; master = saved[1]; comp = saved[2]; warm = saved[3]; duck = saved[4]; padBus = saved[5];
      reverb = saved[6]; revSend = saved[7]; delay = saved[8]; delaySend = saved[9]; wow = saved[10]; lastLead = saved[11];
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
