/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Ambiente de menú nocturno a 77 BPM en Do menor: secuencias de sintetizador en semicorcheas que se
   abren poco a poco, bajo que late en corcheas, pads cálidos, melodía lenta y batería muy discreta.
   Al final, un cierre más triste que se desvanece y la canción vuelve a empezar.
   Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var BPM = 77;
  var BEAT = 60 / BPM;
  var BAR = BEAT * 4;
  var STEP = BEAT / 4; // semicorchea

  // Progresión de 4 acordes, 2 compases cada uno (notas MIDI). root = bajo
  var CHORDS = [
    { root: 36, pad: [51, 55, 58, 62, 67] },      // Dom9
    { root: 32, pad: [51, 55, 60, 63, 67] },      // Labmaj7
    { root: 34, pad: [53, 58, 60, 62, 65] },      // Sib(add9)
    { root: 41, pad: [51, 56, 60, 63, 67] }       // Fam9
  ];
  // Secuencias: índices sobre las notas del pad (una octava arriba), 16 semicorcheas por compás
  var SEQ1 = [0, 1, 2, 4, 3, 2, 1, 2, 0, 1, 2, 4, 3, 4, 2, 1];
  var SEQ2 = [4, 2, 3, 1, 4, 2, 3, 0, 4, 2, 3, 1, 2, 3, 4, 3];

  // Melodía lenta: [paso dentro de los 2 compases del acorde, nota, duración en pasos]
  var MEL_A = [
    [[0, 79, 12], [12, 75, 4], [16, 74, 8], [24, 72, 8]],
    [[0, 72, 8], [8, 75, 8], [16, 79, 12], [28, 77, 4]],
    [[0, 77, 12], [12, 74, 4], [16, 72, 8], [24, 70, 8]],
    [[0, 72, 8], [8, 68, 8], [16, 67, 16]]
  ];
  var MEL_B = [
    [[0, 84, 8], [8, 82, 4], [12, 79, 4], [16, 82, 8], [24, 79, 8]],
    [[0, 80, 8], [8, 79, 8], [16, 75, 12], [28, 77, 4]],
    [[0, 77, 8], [8, 79, 4], [12, 82, 4], [16, 81, 8], [24, 77, 8]],
    [[0, 79, 12], [12, 75, 4], [16, 74, 16]]
  ];

  /* Final triste (compases 48–73, unos 80 s): la misma progresión da tres vueltas cada vez más desnuda
     y acaba en un Do menor largo que se desvanece.
     1.ª vuelta: la secuencia se apaga y entran campanas lentas que bajan
     2.ª vuelta: vuelve el sinte de la melodía, bajito y en registro grave, con una frase triste
     3.ª vuelta: solo pads y campanas una octava abajo, y el Do menor final se apaga */
  var SAD_CHORDS = [ // [compás dentro de la vuelta, compases, bajo, pad]
    [0, 2, 44, [51, 55, 58, 60, 63]],   // Labmaj9
    [2, 2, 41, [51, 56, 60, 63, 67]],   // Fam9
    [4, 1, 38, [50, 53, 56, 60, 65]],   // Rem7b5
    [5, 1, 43, [50, 55, 60, 62, 65]],   // Sol7sus4
    [6, 2, 36, [51, 55, 60, 62, 67]]    // Dom(add9)
  ];
  var OUTRO = []; // [compás de inicio, compases, bajo, pad]
  [48, 56, 64].forEach(function (start, v) {
    SAD_CHORDS.forEach(function (c, i) {
      var last = v === 2 && i === SAD_CHORDS.length - 1; // el último Do menor se queda sonando mientras se apaga
      OUTRO.push([start + c[0], last ? 4 : c[1], c[2], c[3]]);
    });
  });
  // Motivo de campanas de una vuelta: [compás, paso, nota, duración en pasos]
  var BELL_MOTIF = [
    [0, 0, 79, 6], [0, 6, 77, 2], [0, 8, 75, 8], [1, 0, 72, 8], [1, 8, 75, 4], [1, 12, 74, 4],
    [2, 0, 72, 6], [2, 6, 68, 2], [2, 8, 67, 8], [3, 0, 68, 4], [3, 4, 72, 4], [3, 8, 75, 8],
    [4, 0, 74, 8], [4, 8, 72, 4], [4, 12, 68, 4], [5, 0, 67, 8], [5, 8, 65, 4], [5, 12, 62, 4],
    [6, 0, 67, 8], [6, 8, 63, 8], [7, 0, 60, 16]
  ];
  var BELLS = []; // [compás, paso, nota, duración, intensidad]
  BELL_MOTIF.forEach(function (b) { BELLS.push([48 + b[0], b[1], b[2], b[3], b[0] >= 6 ? .8 : 1]); });
  // 2.ª vuelta: solo un eco de campana al cambiar de acorde, para dejar sitio a la melodía
  [[56, 0, 79], [58, 0, 75], [60, 0, 74], [61, 0, 74], [62, 0, 79]].forEach(function (b) { BELLS.push([b[0], b[1], b[2], 12, .45]); });
  // 3.ª vuelta: el motivo entero una octava abajo, más suave, y una última nota larga
  BELL_MOTIF.forEach(function (b) { BELLS.push([64 + b[0], b[1], b[2] - 12, b[3], .75]); });
  BELLS.push([70, 0, 60, 24, .6], [71, 8, 63, 16, .4]);
  // Frase triste del sinte en la 2.ª vuelta: [compás, paso, nota, duración en pasos]
  var SAD_MEL = [
    [56, 0, 75, 8], [56, 8, 72, 8], [57, 0, 70, 6], [57, 6, 72, 2], [57, 8, 67, 8],
    [58, 0, 68, 12], [58, 12, 67, 4], [59, 0, 65, 8], [59, 8, 63, 8],
    [60, 0, 65, 8], [60, 8, 68, 8], [61, 0, 67, 12], [61, 12, 65, 4],
    [62, 0, 62, 4], [62, 4, 63, 28]
  ];

  /* Forma (en compases), 74 en total y vuelve a empezar desde el principio:
     0–7 pads y el bajo latiendo · 8–15 entra la secuencia y se va abriendo
     16–23 batería discreta y segunda secuencia · 24–31 melodía · 32–39 respiro sin bajo ni batería
     40–47 todo junto, melodía arriba · 48–73 final triste que se desvanece · vuelve al 0 */
  var OUTRO_START = 48, FADE_BAR = 70, SONG_END = 74;

  var ctx = null, master, fade, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow;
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
    warm.type = 'lowpass'; warm.frequency.value = 5000; warm.Q.value = .5;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = .015; comp.release.value = .25;
    fade = ctx.createGain(); fade.gain.value = 1; // fundido del final de la canción
    master.connect(fade); fade.connect(warm); warm.connect(comp); comp.connect(ctx.destination);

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
    out.gain.linearRampToValueAtTime(.095 * vel, t + .18);
    out.gain.setTargetAtTime(.075 * vel, t + .25, .5);
    out.gain.setTargetAtTime(0, t + dur - .02, .09);

    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.linearRampToValueAtTime(2200, t + .2);
    lp.frequency.setTargetAtTime(1300, t + .25, .6);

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

  // Bombo corto y seco: el peso grave lo pone el 808
  // Bajo que late: sierra filtrada en corcheas, alternando octava
  function pulse(n, t, vel, cut) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'sawtooth'; o2.type = 'square';
    o.frequency.value = mtof(n); o2.frequency.value = mtof(n) * .5;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(cut * 2.2, t);
    lp.frequency.exponentialRampToValueAtTime(cut * .6, t + STEP * 1.6);
    var g = ctx.createGain(), g2 = ctx.createGain(); g2.gain.value = .5;
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.075 * vel, t + .006);
    g.gain.exponentialRampToValueAtTime(.002, t + STEP * 1.9);
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(duck);
    o.start(t); o2.start(t); o.stop(t + STEP * 2); o2.stop(t + STEP * 2);
  }

  // Secuencia: semicorcheas con filtro resonante; cut marca cuánto se abre la secuencia
  function seq(n, t, vel, cut, pan) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'sawtooth'; o2.type = 'square';
    o.frequency.value = mtof(n); o2.frequency.value = mtof(n);
    o2.detune.value = 7; wow.connect(o.detune);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 9;
    lp.frequency.setValueAtTime(cut, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, cut * .3), t + .16);
    var g = ctx.createGain(), g2 = ctx.createGain(); g2.gain.value = .4;
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.05 * vel, t + .004);
    g.gain.exponentialRampToValueAtTime(.0008, t + .26);
    var p = panner(pan);
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(p);
    p.connect(duck); g.connect(delaySend); g.connect(revSend);
    o.start(t); o2.start(t); o.stop(t + .3); o2.stop(t + .3);
  }

  // Campana suave (FM): ataque limpio y cola larga, para el final triste
  function bell(n, t, len, vel) {
    var f = mtof(n), dur = Math.max(1.6, len * STEP * 2.2);
    var car = ctx.createOscillator(), mod = ctx.createOscillator(), idx = ctx.createGain();
    car.type = 'sine'; mod.type = 'sine';
    car.frequency.value = f; mod.frequency.value = f * 2;
    idx.gain.setValueAtTime(f * 1.4, t);
    idx.gain.exponentialRampToValueAtTime(f * .08, t + .9);
    mod.connect(idx); idx.connect(car.frequency);
    var oct = ctx.createOscillator(); oct.type = 'sine'; oct.frequency.value = f * 2; // brillo de octava
    var og = ctx.createGain();
    og.gain.setValueAtTime(.0001, t);
    og.gain.linearRampToValueAtTime(.012 * vel, t + .005);
    og.gain.exponentialRampToValueAtTime(.0001, t + .7);
    var g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(.06 * vel, t + .006);
    g.gain.exponentialRampToValueAtTime(.022 * vel, t + .5);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    car.connect(g); oct.connect(og);
    var p = panner(n % 2 ? .18 : -.18);
    g.connect(p); og.connect(p); p.connect(master);
    g.connect(delaySend); g.connect(revSend); og.connect(revSend);
    car.start(t); mod.start(t); oct.start(t);
    car.stop(t + dur + .05); mod.stop(t + dur + .05); oct.stop(t + dur + .05);
  }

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
    var chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    var stepInChord = (bar % 2) * 16 + stepInBar;
    var i;

    if (s === 0) { // vuelve a empezar: deshace el fundido y el filtro del final
      fade.gain.cancelScheduledValues(t); fade.gain.setValueAtTime(1, t);
      warm.frequency.cancelScheduledValues(t); warm.frequency.setValueAtTime(5000, t);
    }
    if (bar >= OUTRO_START) { outro(t, bar, stepInBar); return; }

    var intro = bar < 8, build1 = bar >= 8 && bar < 16, drumsIn = bar >= 16 && bar < 32,
        melody = bar >= 24 && bar < 32, breath = bar >= 32 && bar < 40, finale = bar >= 40;

    if (stepInChord === 0) {
      var bright = intro ? .55 + bar * .05 : breath ? .7 : finale ? 1.15 : .95;
      pad(chord.pad.map(function (n) { return n + 12; }), t, BAR * 2, bright); // pads en el registro medio, como la referencia
    }
    if (stepInBar === 0 && (bar === 8 || bar === 16 || bar === 40)) swell(t);

    // Bajo latiendo en corcheas (se abre poco a poco)
    if (bar >= 4 && !breath && stepInBar % 2 === 0) {
      var bcut = intro ? 260 + (bar - 4) * 40 : 420 + (bar % 8) * 25;
      pulse(chord.root + (stepInBar % 4 === 2 ? 12 : 0), t, stepInBar % 4 === 0 ? 1 : .75, bcut);
    }
    if (breath && stepInChord === 0) bass(chord.root + 12, t, BAR * 2 - .1, .4);

    // Secuencia principal en semicorcheas: el filtro se abre durante cada tramo de 8 compases
    if (bar >= 8) {
      var phase = (bar % 8 + stepInBar / 16) / 8;      // 0 → 1 dentro de cada 8 compases
      var open = breath ? 500 + phase * 500 : build1 ? 600 + phase * 2200 : 1400 + Math.sin(phase * Math.PI) * 1800;
      var acc = stepInBar % 4 === 0 ? 1 : stepInBar % 2 === 0 ? .7 : .5;
      seq(chord.pad[SEQ1[stepInBar]] + 12, t, acc, open, stepInBar % 2 ? .35 : -.35);
      // segunda secuencia, más aguda y en corcheas
      if ((drumsIn || finale) && stepInBar % 2 === 0) {
        seq(chord.pad[SEQ2[stepInBar]] + 24, t + STEP * .5, .45, open * .8, stepInBar % 4 ? -.6 : .6);
      }
    }

    // Melodía lenta
    if (melody || finale) {
      var mel = (finale ? MEL_B : MEL_A)[Math.floor(bar / 2) % 4];
      for (i = 0; i < mel.length; i++) {
        if (mel[i][0] === stepInChord) lead(mel[i][1], t, mel[i][2], .8, finale);
      }
    }

    // Batería muy discreta: bombo en 1 y "y del 2", aro en 3, hats suaves
    if (drumsIn || finale) {
      if (stepInBar === 0 || stepInBar === 6) kick(t, stepInBar === 0 ? .8 : .5);
      if (stepInBar === 8) clap(t, .45);
      if (stepInBar % 2 === 0) hat(t, stepInBar % 4 === 2 ? .55 : .3, false);
      if (stepInBar === 14 && bar % 2 === 1) hat(t, .4, true);
    }

    if (stepInBar === 0 && (bar === 7 || bar === 15 || bar === 39)) riser(t, BAR);
  }

  function outro(t, bar, stepInBar) {
    var i, o, cur = OUTRO[0];
    for (i = 0; i < OUTRO.length; i++) if (bar >= OUTRO[i][0]) cur = OUTRO[i];
    if (stepInBar === 0) {
      if (bar === OUTRO_START) {
        swell(t);
        warm.frequency.setTargetAtTime(2600, t, BAR * 1.5); // todo se vuelve más apagado
      }
      if (bar === 64) { // última vuelta: aún más lejano
        warm.frequency.setTargetAtTime(1900, t, BAR * 2);
      }
      if (bar === FADE_BAR) { // fundido de 4 compases hasta el silencio
        fade.gain.cancelScheduledValues(t);
        fade.gain.setValueAtTime(1, t);
        fade.gain.linearRampToValueAtTime(.0001, t + BAR * 3.6);
      }
      for (i = 0; i < OUTRO.length; i++) {
        o = OUTRO[i];
        if (o[0] === bar) {
          pad(o[3].map(function (n) { return n + 12; }), t, BAR * o[1], .6);
          bass(o[2], t, BAR * o[1] - .1, .38);
        }
      }
    }
    // La secuencia sigue un poco, cada vez más cerrada y más baja, y se apaga
    if (bar < 52) {
      var k = 1 - ((bar - OUTRO_START) + stepInBar / 16) / 4; // 1 → 0
      var acc = stepInBar % 4 === 0 ? 1 : stepInBar % 2 === 0 ? .7 : .5;
      seq(cur[3][SEQ1[stepInBar]] + 12, t, acc * (.25 + .6 * k), 420 + 600 * k, stepInBar % 2 ? .35 : -.35);
    }
    for (i = 0; i < BELLS.length; i++) {
      if (BELLS[i][0] === bar && BELLS[i][1] === stepInBar) bell(BELLS[i][2], t, BELLS[i][3], BELLS[i][4]);
    }
    for (i = 0; i < SAD_MEL.length; i++) {
      if (SAD_MEL[i][0] === bar && SAD_MEL[i][1] === stepInBar) lead(SAD_MEL[i][2], t, SAD_MEL[i][3], .5, false);
    }
  }

  function tick() {
    while (nextTime < ctx.currentTime + .15) {
      schedule(nextTime, step);
      nextTime += STEP;
      step++;
      if (step >= 16 * SONG_END) step = 0;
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
      var saved = [ctx, master, fade, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow, lastLead];
      var off = new OfflineAudioContext(2, Math.ceil((rate || 44100) * seconds), rate || 44100);
      build(off); lastLead = null;
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t, s % (16 * SONG_END));
      var p = off.startRendering();
      ctx = saved[0]; master = saved[1]; fade = saved[2]; comp = saved[3]; warm = saved[4]; duck = saved[5]; padBus = saved[6];
      reverb = saved[7]; revSend = saved[8]; delay = saved[9]; delaySend = saved[10]; wow = saved[11]; lastLead = saved[12];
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
