/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Synth lento de atardecer: pads cálidos, bajo, arpegio con eco y caja de ritmos suave.
   76 BPM, en Fa mayor / Re menor. Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var BPM = 76;
  var BEAT = 60 / BPM;
  var BAR = BEAT * 4;
  var STEP = BEAT / 4; // semicorchea

  // Progresión de 4 acordes, 2 compases cada uno (notas MIDI)
  var CHORDS = [
    { root: 41, pad: [53, 57, 60, 64, 69] },      // Fmaj7(add 9 arriba)
    { root: 38, pad: [50, 53, 57, 60, 64] },      // Dm9
    { root: 46, pad: [50, 53, 57, 58, 62] },      // Bbmaj7
    { root: 36, pad: [48, 52, 55, 57, 62] }       // C6/9
  ];
  // Arpegio: índices sobre las notas del pad (una octava arriba), 16 pasos por compás
  var ARP = [0, 2, 4, 2, 1, 3, 4, 3, 0, 2, 4, 2, 1, 3, 2, 4];

  var ctx = null, master, comp, reverb, revSend, delay, delayFb, delaySend;
  var playing = false, timer = null, nextTime = 0, step = 0;
  var padVoices = [];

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
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();

    master = ctx.createGain();
    master.gain.value = 0;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = .02; comp.release.value = .3;
    master.connect(comp); comp.connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(4.5, 2.6);
    revSend = ctx.createGain(); revSend.gain.value = .9;
    revSend.connect(reverb); reverb.connect(master);

    delay = ctx.createDelay(2);
    delay.delayTime.value = BEAT * .75; // corchea con puntillo
    delayFb = ctx.createGain(); delayFb.gain.value = .38;
    var delayTone = ctx.createBiquadFilter(); delayTone.type = 'lowpass'; delayTone.frequency.value = 2200;
    delaySend = ctx.createGain(); delaySend.gain.value = .5;
    delaySend.connect(delay); delay.connect(delayTone); delayTone.connect(delayFb); delayFb.connect(delay);
    delayTone.connect(master); delayTone.connect(revSend);
  }

  /* ---------- Instrumentos ---------- */

  // Pad: varias sierras desafinadas por nota, filtro que respira
  function pad(notes, t, dur) {
    var out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.055, t + 2.2);
    out.gain.setValueAtTime(.055, t + dur - .4);
    out.gain.linearRampToValueAtTime(0, t + dur + 2.5);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = .7;
    lp.frequency.setValueAtTime(700, t);
    lp.frequency.linearRampToValueAtTime(1500, t + dur * .55);
    lp.frequency.linearRampToValueAtTime(800, t + dur + 2.5);
    lp.connect(out); out.connect(master); out.connect(revSend);

    notes.forEach(function (n) {
      [-9, 0, 8].forEach(function (cents) {
        var o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(n);
        o.detune.value = cents + (Math.random() * 4 - 2);
        var g = ctx.createGain(); g.gain.value = .33;
        var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (pan) { pan.pan.value = cents / 14; o.connect(g); g.connect(pan); pan.connect(lp); }
        else { o.connect(g); g.connect(lp); }
        o.start(t); o.stop(t + dur + 3);
      });
    });
  }

  function bass(n, t, len, vel) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.value = mtof(n); o2.frequency.value = mtof(n);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.22 * vel, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
    o.start(t); o2.start(t); o.stop(t + len + .05); o2.stop(t + len + .05);
  }

  function pluck(n, t, vel) {
    var o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = mtof(n);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + .25);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.035 * vel, t + .005);
    g.gain.exponentialRampToValueAtTime(.0008, t + .35);
    o.connect(lp); lp.connect(g);
    g.connect(master); g.connect(delaySend); g.connect(revSend);
    o.start(t); o.stop(t + .4);
  }

  function kick(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(.55, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .45);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .5);
  }

  function snare(t) { // caja ochentera: ruido + cuerpo, mucha reverb
    var s = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .8;
    g.gain.setValueAtTime(.2, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .28);
    s.connect(bp); bp.connect(g); g.connect(master);
    var rs = ctx.createGain(); rs.gain.value = 1.6; g.connect(rs); rs.connect(revSend);
    s.start(t); s.stop(t + .3);
    var o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(140, t + .1);
    og.gain.setValueAtTime(.12, t); og.gain.exponentialRampToValueAtTime(.001, t + .14);
    o.connect(og); og.connect(master); o.start(t); o.stop(t + .16);
  }

  function hat(t, vel) {
    var s = noise(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = 7500;
    g.gain.setValueAtTime(.045 * vel, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .05);
    s.connect(hp); hp.connect(g); g.connect(master);
    s.start(t); s.stop(t + .06);
  }

  /* ---------- Secuenciador ---------- */
  // Forma (en compases): 0–3 solo pad · 4–7 + bajo y arpegio · 8+ entra la batería
  function schedule(t, s) {
    var stepInBar = s % 16;
    var bar = Math.floor(s / 16);
    var chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    var section = bar < 4 ? 0 : bar < 8 ? 1 : 2;

    if (stepInBar === 0 && bar % 2 === 0) pad(chord.pad, t, BAR * 2);

    if (section >= 1) {
      if ([0, 6, 8, 14].indexOf(stepInBar) !== -1) {
        var oct = stepInBar === 14 ? 12 : 0;
        bass(chord.root + oct, t, STEP * (stepInBar === 0 ? 5 : 2), stepInBar === 0 ? 1 : .7);
      }
      if (stepInBar % 2 === 0) {
        var idx = ARP[stepInBar];
        pluck(chord.pad[idx] + 12, t, stepInBar % 4 === 0 ? 1 : .6);
      }
    }

    if (section >= 2) {
      if (stepInBar === 0 || stepInBar === 10) kick(t);
      if (stepInBar === 4 || stepInBar === 12) snare(t);
      if (stepInBar % 2 === 0) hat(t, stepInBar % 4 === 2 ? 1 : .55);
    }
  }

  function tick() {
    while (nextTime < ctx.currentTime + .15) {
      schedule(nextTime, step);
      nextTime += STEP;
      step++;
      if (step >= 16 * 32) step = 16 * 8; // tras 32 compases, vuelve a la parte con batería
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
      if (!playing) { clearInterval(timer); timer = null; step = 0; ctx.suspend(); }
    }, 1400);
  }

  window.JJMusic = {
    toggle: function () { playing ? stop() : play(); return playing; },
    isPlaying: function () { return playing; }
  };

  // Pausa si la pestaña se oculta; reanuda al volver si estaba sonando
  var wasPlaying = false;
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { wasPlaying = playing; if (playing) ctx.suspend(); }
    else if (wasPlaying) ctx.resume();
  });
})();
