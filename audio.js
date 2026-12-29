/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Ambiente de tensión, sin batería, sin ritmo y sin melodía: un grave sostenido que nunca se resuelve,
   cuerdas disonantes que crecen y se retiran, armónicos agudos de cristal, roces metálicos y aire.
   Composición propia de la web, sin samples ni archivos. */
(function () {
  'use strict';

  var STEP = .5;       // el secuenciador avanza de medio segundo en medio segundo; no hay compás
  var SONG_LEN = 160;  // segundos antes de repetir; las capas se solapan y la vuelta no se nota

  var ctx = null, master, fade, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow;
  var playing = false, timer = null, nextTime = 0, step = 0;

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
    warm.type = 'lowpass'; warm.frequency.value = 6500; warm.Q.value = .5;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = .015; comp.release.value = .25;
    fade = ctx.createGain(); fade.gain.value = 1; // fundido del final de la canción
    tapon = ctx.createBiquadFilter(); tapon.type = 'lowpass'; tapon.frequency.value = 18000; tapon.Q.value = .5; musica = ctx.createGain(); // la sala oscura tapona la música
    master.connect(tapon); tapon.connect(musica); debajo = ctx.createGain(); musica.connect(debajo); debajo.connect(fade); fade.connect(warm); warm.connect(comp); comp.connect(ctx.destination);

    // Bus común de los graves y las cuerdas
    duck = ctx.createGain(); duck.gain.value = 1; duck.connect(master);

    reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(7, 2);
    revSend = ctx.createGain(); revSend.gain.value = .8;
    var revTone = ctx.createBiquadFilter(); revTone.type = 'highpass'; revTone.frequency.value = 220;
    revSend.connect(revTone); revTone.connect(reverb); reverb.connect(master);

    // Eco largo que rebota entre izquierda y derecha
    delaySend = ctx.createGain(); delaySend.gain.value = .5;
    var dl = ctx.createDelay(2), dr = ctx.createDelay(2);
    dl.delayTime.value = .9; dr.delayTime.value = 1.3;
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

  /* ---------- Capas ---------- */

  // Envolvente lenta: sube en `a` segundos, se mantiene y baja en `r`, todo dentro de `dur`
  function env(t, dur, a, r, level) {
    var g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + a);
    g.gain.setValueAtTime(level, t + dur - r);
    g.gain.linearRampToValueAtTime(0, t + dur);
    return g;
  }

  // Grave sostenido: dos sierras casi iguales que baten entre sí, más un seno una octava abajo
  function drone(n, t, dur, level) {
    var g = env(t, dur, 7, 7, level), f = mtof(n);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(170, t);
    lp.frequency.linearRampToValueAtTime(430, t + dur * .55);
    lp.frequency.linearRampToValueAtTime(170, t + dur);
    [['sawtooth', f, .5], ['sawtooth', f + .37, .5], ['sawtooth', f * 2 + .6, .16], ['sine', f / 2, .55]].forEach(function (v) {
      var o = ctx.createOscillator(), vg = ctx.createGain();
      o.type = v[0]; o.frequency.value = v[1]; vg.gain.value = v[2];
      if (v[0] === 'sawtooth') { wow.connect(o.detune); o.connect(vg); vg.connect(lp); }
      else { o.connect(vg); vg.connect(g); }
      o.start(t); o.stop(t + dur + .1);
    });
    lp.connect(g); g.connect(duck);
    var rs = ctx.createGain(); rs.gain.value = .25; g.connect(rs); rs.connect(revSend);
  }

  // Cuerdas disonantes: crecen despacio y se cortan antes de resolver. bend = semitonos que se deslizan
  function strings(notes, t, dur, level, bend) {
    var g = env(t, dur, dur * .7, dur * .22, level);
    var bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.Q.value = 1;
    bp.frequency.setValueAtTime(500, t);
    bp.frequency.linearRampToValueAtTime(2600, t + dur * .72);
    bp.frequency.linearRampToValueAtTime(700, t + dur);
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160;
    // Temblor de arco, irregular y suave, que se acentúa al crecer
    var trem = ctx.createGain(); trem.gain.value = .8;
    [5.3, 7.1].forEach(function (hz) {
      var l = ctx.createOscillator(), d = ctx.createGain();
      l.frequency.value = hz; d.gain.setValueAtTime(.02, t); d.gain.linearRampToValueAtTime(.13, t + dur * .7);
      l.connect(d); d.connect(trem.gain); l.start(t); l.stop(t + dur + .1);
    });
    notes.forEach(function (n, i) {
      var p = panner(notes.length > 1 ? -.6 + 1.2 * i / (notes.length - 1) : 0);
      [-13, 2, 11].forEach(function (cents) {
        var o = ctx.createOscillator(), vg = ctx.createGain();
        o.type = 'sawtooth'; o.detune.value = cents; vg.gain.value = .3;
        o.frequency.setValueAtTime(mtof(n), t);
        o.frequency.exponentialRampToValueAtTime(mtof(n + (bend || 0) * (i % 2 ? 1 : .5)), t + dur);
        wow.connect(o.detune); o.connect(vg); vg.connect(p);
        o.start(t); o.stop(t + dur + .1);
      });
      p.connect(hp);
    });
    hp.connect(bp); bp.connect(trem); trem.connect(g);
    g.connect(padBus);
  }

  // Armónicos de cristal: dos senos agudos separados por muy poco, que baten en el aire
  function glass(n, t, dur, level, pan) {
    var g = env(t, dur, dur * .45, dur * .5, level), p = panner(pan), f = mtof(n);
    [[f, .5], [f + 2.3, .5], [mtof(n + 1), .22]].forEach(function (v) {
      var o = ctx.createOscillator(), vg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = v[0]; vg.gain.value = v[1];
      o.connect(vg); vg.connect(g); o.start(t); o.stop(t + dur + .1);
    });
    g.connect(p); p.connect(master); g.connect(revSend); g.connect(delaySend);
  }

  // Roce metálico: ruido por filtros muy estrechos e inarmónicos, como un metal frotado a lo lejos
  function scrape(f0, f1, t, dur, level, pan) {
    var g = env(t, dur, dur * .6, dur * .38, level), p = panner(pan), s = noise();
    s.loop = true;
    [1, 1.47, 2.09, 2.76].forEach(function (m, i) {
      var bp = ctx.createBiquadFilter(), vg = ctx.createGain();
      bp.type = 'bandpass'; bp.Q.value = 45; vg.gain.value = 1 / (i + 1);
      bp.frequency.setValueAtTime(f0 * m, t);
      bp.frequency.exponentialRampToValueAtTime(f1 * m, t + dur);
      s.connect(bp); bp.connect(vg); vg.connect(g);
    });
    g.connect(p); p.connect(master); g.connect(revSend);
    s.start(t); s.stop(t + dur + .1);
  }

  // Aire: viento grave que se mueve de lado a lado
  function air(t, dur, level) {
    var g = env(t, dur, 8, 8, level), s = noise(), bp = ctx.createBiquadFilter();
    s.loop = true; bp.type = 'bandpass'; bp.Q.value = .9;
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.linearRampToValueAtTime(720, t + dur * .5);
    bp.frequency.linearRampToValueAtTime(260, t + dur);
    var p = panner(0);
    if (p.pan) { p.pan.setValueAtTime(-.5, t); p.pan.linearRampToValueAtTime(.5, t + dur); }
    s.connect(bp); bp.connect(g); g.connect(p); p.connect(master);
    s.start(t); s.stop(t + dur + .1);
  }

  /* ---------- Partitura: [segundo, capa, argumentos…] ----------
     Re grave de base; a mitad se le pega un Mi bemol (segunda menor) y vuelve. Tres oleadas de cuerdas,
     cada una más tensa, con huecos casi vacíos entre ellas. Ninguna llega a resolver. */
  var SCORE = [
    [0, drone, 38, 34, .0935], [27, drone, 38, 34, .0935], [54, drone, 38, 34, .099],
    [81, drone, 39, 30, .088], [104, drone, 38, 36, .105], [133, drone, 38, 34, .0935],
    [84, drone, 33, 28, .0495],
    [0, air, 60, .12], [52, air, 60, .144], [104, air, 64, .12],

    [10, strings, [62, 63], 20, .115, 0],
    [36, strings, [57, 62, 63], 24, .138, 0],
    [66, strings, [57, 63, 68], 26, .149, 1],
    [94, strings, [56, 62, 63, 69], 32, .172, 1],
    [138, strings, [50, 57, 63], 22, .115, 0],

    [6, glass, 86, 14, .036, -.5], [24, glass, 93, 12, .0234, .5], [47, glass, 87, 16, .036, .4],
    [62, glass, 92, 12, .0234, -.6], [78, glass, 86, 16, .036, .2], [112, glass, 94, 14, .0252, -.3],
    [128, glass, 87, 18, .036, .5], [148, glass, 81, 14, .036, -.4],

    [18, scrape, 420, 610, 12, 1.1, .6], [58, scrape, 760, 500, 12, .99, -.6],
    [88, scrape, 380, 820, 16, 1.21, .3], [124, scrape, 640, 410, 14, 1.1, -.4]
  ];

  function schedule(t, s) {
    var now = s * STEP;
    SCORE.forEach(function (e) {
      if (e[0] !== now) return;
      var a = e.slice(2), fn = e[1];
      a.splice(fn === scrape ? 2 : fn === air ? 0 : 1, 0, t); // el instante va tras la nota (o tras las dos frecuencias)
      fn.apply(null, a);
    });
  }

  function tick() {
    while (nextTime < ctx.currentTime + .4) {
      schedule(nextTime, step);
      nextTime += STEP;
      step++;
      if (step >= SONG_LEN / STEP) step = 0;
    }
  }

  /* ---------- La sala oscura: silencio taponado ----------
     La música se ahoga como al taparse los oídos y queda un zumbido grave con presión de aire y, muy de vez en cuando, un golpe lejano. */
  var debajo = null; // baja un poco la música mientras alguien habla
  var tapon = null, musica = null, enSala = false, dron = null;
  function creaDron(c, dest) {
    var g = c.createGain(), t = c.currentTime, L = [], lp = c.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 210; lp.Q.value = .7; lp.connect(g); g.connect(dest);
    function lento(p, hz, d) { var l = c.createOscillator(), v = c.createGain(); l.frequency.value = hz; v.gain.value = d; l.connect(v); v.connect(p); l.start(t); L.push(l); }
    [['sine', 55, .34], ['sine', 55.37, .30], ['sine', 82.1, .13], ['triangle', 110.2, .15], ['triangle', 109.7, .13], ['sawtooth', 73.4, .035]].forEach(function (v, i) { var o = c.createOscillator(), a = c.createGain(); o.type = v[0]; o.frequency.value = v[1]; a.gain.value = v[2]; o.connect(a); a.connect(lp); lento(a.gain, .031 + i * .013, v[2] * .38); o.start(t); L.push(o); });
    lento(lp.frequency, .043, 60);
    // aire: ruido marrón muy cerrado, como la presión en los oídos
    var n = c.sampleRate * 7, b = c.createBuffer(2, n, c.sampleRate); for (var k = 0; k < 2; k++) { var x = b.getChannelData(k), y = 0, i; for (i = 0; i < n; i++) { y = (y + .02 * (Math.random() * 2 - 1)) / 1.02; x[i] = y * 3.2; } for (i = 0; i < 9000; i++) { var q = i / 9000; x[i] = x[i] * q + x[n - 9000 + i] * (1 - q); } }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 9000) / c.sampleRate; f.type = 'lowpass'; f.frequency.value = 260; a.gain.value = .62; s.connect(f); f.connect(a); a.connect(g); lento(a.gain, .09, .20); lento(f.frequency, .057, 90); s.start(t); L.push(s);
    // golpe lejano, con cola
    function golpe(w) { var o = c.createOscillator(), v = c.createGain(), z = c.createBiquadFilter(); o.frequency.setValueAtTime(78, w); o.frequency.exponentialRampToValueAtTime(41, w + .5); v.gain.setValueAtTime(.0001, w); v.gain.linearRampToValueAtTime(.42, w + .03); v.gain.exponentialRampToValueAtTime(.0001, w + 3.6); z.type = 'lowpass'; z.frequency.value = 170; o.connect(z); z.connect(v); v.connect(g); o.start(w); o.stop(w + 3.7); }
    return { g: g, golpe: golpe, fin: function () { L.forEach(function (o) { try { o.stop(); } catch (e) {} }); g.disconnect(); } };
  }
  function sala(on) {
    enSala = on; dispatchEvent(new CustomEvent('jjsala', { detail: on })); if (!ctx) return; var t = ctx.currentTime, sola = !playing && window.JJLista && JJLista.dron(); // sola: suena la playlist, así que solo se pone el zumbido encima
    if (on && sola) ctx.resume();
    [[tapon.frequency, on ? 130 : 18000, on ? 1.1 : 1.6], [musica.gain, on ? .0001 : 1, on ? 1.9 : 1.4]].forEach(function (p) { p[0].cancelScheduledValues(t); p[0].setValueAtTime(Math.max(.0001, p[0].value), t); p[0].exponentialRampToValueAtTime(p[1], t + p[2]); });
    if (on) {
      if (!playing && !sola) return; if (dron) { clearInterval(dron.tm); dron.fin(); } var d = dron = creaDron(ctx, comp); d.g.gain.setValueAtTime(0, t); d.g.gain.linearRampToValueAtTime(.2, t + 2.6);
      var sig = t + 6; d.tm = setInterval(function () { if (ctx.currentTime > sig - .5) { d.golpe(sig); sig += 11 + Math.random() * 9; } }, 200);
    } else if (dron) { var e = dron; dron = null; clearInterval(e.tm); e.g.gain.cancelScheduledValues(t); e.g.gain.setValueAtTime(e.g.gain.value, t); e.g.gain.linearRampToValueAtTime(0, t + 1.1); setTimeout(function () { e.fin(); if (!playing && !dron) ctx.suspend(); }, 1300); }
  }

  function baja(on) { // alguien habla: la música se queda debajo y, al acabar, sube otra vez
    dispatchEvent(new CustomEvent('jjbaja', { detail: on })); if (!ctx) return; var t = ctx.currentTime, p = debajo.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(on ? .3 : 1, t + (on ? .2 : .9));
  }

  function calla(on) { // el susto de Meregildo: silencio total de golpe y, al acabar, vuelve poco a poco
    dispatchEvent(new CustomEvent('jjcalla', { detail: on })); if (!ctx || enSala) return; var t = ctx.currentTime, p = musica.gain;
    p.cancelScheduledValues(t); p.setValueAtTime(Math.max(.0001, p.value), t); p.exponentialRampToValueAtTime(on ? .0001 : 1, t + (on ? .1 : 2.5));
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
      if (nextTime < now) nextTime = now + .1; // al volver sigue donde estaba: las notas largas quedaron congeladas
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
      if (!playing) { clearInterval(timer); timer = null; if (!dron) ctx.suspend(); }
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
    calla: calla,
    baja: baja,
    sala: sala, // entra o sale el silencio taponado de la sala oscura (si la música está quitada, no suena nada)
    renderSala: function (seg) { var o = new OfflineAudioContext(2, 44100 * seg, 44100), cp = o.createDynamicsCompressor(); cp.threshold.value = -16; cp.knee.value = 8; cp.ratio.value = 3; cp.connect(o.destination); var d = creaDron(o, cp); d.g.gain.setValueAtTime(0, 0); d.g.gain.linearRampToValueAtTime(.2, 2.6); for (var w = 6; w < seg; w += 13) d.golpe(w); return o.startRendering(); },
    onState: function (fn) { if (ctx) ctx.addEventListener('statechange', fn); },
    // Renderiza la pista sin sonar (para pruebas): devuelve una promesa con el AudioBuffer
    render: function (seconds, rate) {
      var saved = [ctx, master, fade, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow], st = [tapon, musica];
      var off = new OfflineAudioContext(2, Math.ceil((rate || 44100) * seconds), rate || 44100);
      build(off);
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t, s % (SONG_LEN / STEP));
      var p = off.startRendering();
      ctx = saved[0]; master = saved[1]; fade = saved[2]; comp = saved[3]; warm = saved[4]; duck = saved[5]; padBus = saved[6];
      reverb = saved[7]; revSend = saved[8]; delay = saved[9]; delaySend = saved[10]; wow = saved[11]; tapon = st[0]; musica = st[1];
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
