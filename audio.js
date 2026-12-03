/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Synth chill y con energía a 75 BPM en Si bemol mayor: acordes de piano eléctrico con rebote,
   campanas, una melodía pegadiza, 808 a medio tiempo y hats en semicorcheas con swing.
   Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var BPM = 75;
  var BEAT = 60 / BPM;
  var BAR = BEAT * 4;
  var STEP = BEAT / 4; // semicorchea
  var SWING = STEP * .16; // las semicorcheas pares se retrasan un poco: groove relajado

  // Un acorde por compás, en ciclos de 4 (notas MIDI). sub = nota del 808 / bajo
  var PROG_A = [
    { sub: 39, pad: [55, 58, 62, 63, 65] },   // Mibmaj9
    { sub: 38, pad: [57, 60, 62, 65, 69] },   // Rem7
    { sub: 36, pad: [55, 58, 62, 63, 67] },   // Dom9
    { sub: 41, pad: [57, 60, 63, 65, 67] }    // Fa9
  ];
  var PROG_B = [
    { sub: 43, pad: [57, 58, 62, 65, 70] },   // Solm9
    { sub: 39, pad: [55, 58, 62, 63, 67] },   // Mibmaj7
    { sub: 38, pad: [57, 58, 62, 65, 69] },   // Sibmaj7/Re
    { sub: 41, pad: [57, 60, 62, 65, 69] }    // Fa6
  ];
  // Campanas: [paso, índice de nota del acorde] en un ritmo sincopado
  var BELL = [[0, 4], [3, 2], [6, 3], [8, 1], [10, 4], [11, 2], [14, 3]];
  // Piano eléctrico: golpes de acorde con rebote
  var KEYS = [[0, 1], [3, .6], [6, .8], [10, .7], [14, .5]];

  // Melodía: [paso dentro del compás, nota, duración en pasos], un compás por acorde
  var MEL_A = [
    [[0, 74, 2], [2, 77, 2], [4, 79, 3], [7, 77, 1], [8, 74, 2], [10, 72, 2], [12, 74, 4]],
    [[2, 72, 2], [4, 74, 2], [6, 77, 4], [10, 74, 2], [12, 69, 4]],
    [[0, 70, 2], [2, 72, 2], [4, 74, 3], [7, 75, 1], [8, 74, 2], [10, 72, 2], [12, 67, 4]],
    [[0, 69, 2], [2, 72, 2], [4, 77, 4], [8, 79, 2], [10, 77, 2], [12, 75, 2], [14, 74, 2]]
  ];
  var MEL_B = [
    [[0, 82, 3], [3, 81, 1], [4, 79, 2], [6, 77, 2], [8, 74, 4], [12, 77, 2], [14, 79, 2]],
    [[0, 79, 2], [2, 82, 2], [4, 84, 3], [7, 82, 1], [8, 79, 4], [12, 77, 4]],
    [[0, 77, 2], [2, 81, 2], [4, 82, 4], [8, 86, 3], [11, 84, 1], [12, 82, 4]],
    [[0, 81, 2], [2, 79, 2], [4, 77, 2], [6, 74, 2], [8, 77, 3], [11, 79, 1], [12, 81, 4]]
  ];

  /* Forma (en compases), 48 en total y vuelve al 8:
     0–7 intro (pads, piano y campanas) · 8–15 entra la batería y el 808
     16–23 tema A con la melodía · 24–31 tema B, más arriba · 32–39 respiro sin batería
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

  // Piano eléctrico (FM 1:1, como un Rhodes) para los golpes de acorde
  function keys(notes, t, vel) {
    notes.slice(1).forEach(function (n, i) {
      var f = mtof(n);
      var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      car.type = 'sine'; mod.type = 'sine';
      car.frequency.value = f; mod.frequency.value = f;
      mg.gain.setValueAtTime(f * 1.4, t);
      mg.gain.exponentialRampToValueAtTime(f * .08 + 1, t + .5);
      mod.connect(mg); mg.connect(car.frequency);
      g.gain.value = 0;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.028 * vel, t + .006);
      g.gain.setTargetAtTime(.012 * vel, t + .03, .15);
      g.gain.setTargetAtTime(0, t + STEP * 2.2, .06);
      var p = panner((i - 1.5) * .25);
      car.connect(g); g.connect(p); p.connect(duck); g.connect(revSend);
      car.start(t); mod.start(t); car.stop(t + STEP * 2.2 + .4); mod.stop(t + STEP * 2.2 + .4);
    });
  }

  // Melodía principal: dos sierras + pulso, ligado entre notas, vibrato que entra tarde
  function lead(n, t, len, vel, octaveUp) {
    var dur = len * STEP;
    var f = mtof(n);
    var out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.06 * vel, t + .02);
    out.gain.setTargetAtTime(.045 * vel, t + .08, .3);
    out.gain.setTargetAtTime(0, t + dur - .02, .09);

    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.linearRampToValueAtTime(3000, t + .03);
    lp.frequency.setTargetAtTime(2000, t + .05, .25);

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
      var from = lastVox && t - lastVox.end < .05 ? lastVox.f : f;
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
    lastVox = { f: f, end: t + dur };
  }

  // Bombo corto y seco: el peso grave lo pone el 808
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
    var i;

    if (stepInBar === 0) {
      var bright = intro ? .6 + bar * .06 : breath ? .75 : finale ? 1.3 : 1.1;
      pad(chord.pad, t, BAR, bright);
      if (bar === 8 || bar === 16 || bar === 40) swell(t);
      if (intro || breath) drone(chord.sub + 12, t, BAR, intro && bar < 2 ? .5 : .8);
    }

    // Piano eléctrico con rebote
    if (bar >= 2) {
      for (i = 0; i < KEYS.length; i++) {
        if (KEYS[i][0] !== stepInBar) continue;
        if ((intro || breath) && i > 1) continue; // en las partes tranquilas, solo los primeros golpes
        keys(chord.pad, t, KEYS[i][1]);
      }
    }

    // Campanas
    if (bar >= 4) {
      for (i = 0; i < BELL.length; i++) {
        if (BELL[i][0] !== stepInBar) continue;
        if (intro && bar < 6 && i % 2) continue;
        bell(chord.pad[BELL[i][1]] + (finale ? 24 : 12), t, i === 0 ? 1 : .6, breath ? .5 : intro ? .7 : 1);
      }
    }

    // Melodía
    if (themeA || themeB || finale || breath) {
      var phrase = (useB ? MEL_B : MEL_A)[ci];
      for (i = 0; i < phrase.length; i++) {
        if (phrase[i][0] !== stepInBar) continue;
        if (breath) { if (phrase[i][2] >= 4) vox(phrase[i][1] - 12, t, phrase[i][2], .55, true); }
        else lead(phrase[i][1], t, phrase[i][2], 1, finale);
      }
    }

    // Batería a medio tiempo con energía: bombo + 808 sincopados, palmada en 2 y 4,
    // hats en semicorcheas con swing y acentos, shaker y redobles rápidos
    if (drums) {
      var second = bar % 2 === 1;
      var hits = second ? [0, 14] : [0, 7, 10];
      if (groove && second) hits = [0];
      var hi = hits.indexOf(stepInBar);
      if (hi !== -1) {
        var next = hi + 1 < hits.length ? hits[hi + 1] : 16;
        kick(t, stepInBar === 0 ? 1 : .75);
        sub808(chord.sub, t, (next - stepInBar) * STEP, stepInBar === 0 ? 1 : .85);
      }
      if (stepInBar === 4 || stepInBar === 12) clap(t, 1);
      if (!second && stepInBar === 15 && !groove) clap(t, .35); // palmada fantasma
      if (stepInBar % 4 === 0) hat(t, 1, false);
      else if (stepInBar % 2 === 0) hat(t, .6, false);
      else hat(t, groove ? .22 : .32, false);
      if (stepInBar % 4 === 2 && !groove) shaker(t, 1);
      if (second && (themeB || finale) && stepInBar === 10) hat(t, .5, true);
      if (bar % 4 === 3 && stepInBar === 14) {
        for (var r = 0; r < 6; r++) hat(t + r * STEP / 3, .35 + r * .1, false);
      }
    } else if (breath && stepInBar % 2 === 0) {
      hat(t, stepInBar % 4 === 0 ? .3 : .15, false);
    }

    if (stepInBar === 0 && (bar === 7 || bar === 15 || bar === 39)) riser(t, BAR);
  }

  function shaker(t, vel) {
    var s = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 9000; bp.Q.value = 1;
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.016 * vel, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + .08);
    var p = panner(-.4);
    s.connect(bp); bp.connect(g); g.connect(p); p.connect(master);
    s.start(t); s.stop(t + .1);
  }

  function tick() {
    while (nextTime < ctx.currentTime + .15) {
      schedule(nextTime + (step % 2 ? SWING : 0), step);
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
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t + (s % 2 ? SWING : 0), s);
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
