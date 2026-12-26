/* JOHN JOHNSON V · Música de fondo original, generada en el navegador (Web Audio).
   Ambiente de tensión, sin batería ni ritmo: un grave sostenido que nunca se resuelve, cuerdas disonantes
   que crecen y se retiran, armónicos agudos de cristal, roces metálicos, aire y unas teclas sueltas que dibujan una melodía mínima.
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
    master.connect(fade); fade.connect(warm); warm.connect(comp); comp.connect(ctx.destination);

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

  // Teclas: un piano de fieltro, blando y lejano. Ataque sin brillo, caída larga y mucha sala
  function keys(n, t, level, pan) {
    t += Math.random() * .05; level *= .88 + Math.random() * .24; // nunca dos notas iguales
    var f = mtof(n), dur = n < 55 ? 6.5 : 5, g = ctx.createGain(), lp = ctx.createBiquadFilter(), p = panner(pan || 0);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + .018); g.gain.exponentialRampToValueAtTime(level * .42, t + .7); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.setValueAtTime(1700, t); lp.frequency.exponentialRampToValueAtTime(620, t + 1.6);
    [[1, .8, dur, -3], [1, .5, dur, 4], [2.001, .26, 2.2, 0], [3.004, .09, .9, 0]].forEach(function (v) { // dos cuerdas casi iguales y dos armónicos que se apagan antes
      var o = ctx.createOscillator(), vg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * v[0]; o.detune.value = v[3];
      vg.gain.setValueAtTime(v[1], t); vg.gain.exponentialRampToValueAtTime(v[1] * .05, t + v[2]);
      wow.connect(o.detune); o.connect(vg); vg.connect(lp); o.start(t); o.stop(t + dur + .1);
    });
    var m = noise(), mf = ctx.createBiquadFilter(), mg = ctx.createGain(); // el roce del macillo
    mf.type = 'lowpass'; mf.frequency.value = 520; mg.gain.setValueAtTime(level * .5, t); mg.gain.exponentialRampToValueAtTime(.0001, t + .06);
    m.connect(mf); mf.connect(mg); mg.connect(lp); m.start(t); m.stop(t + .08);
    var rs = ctx.createGain(), ds = ctx.createGain(); rs.gain.value = .55; ds.gain.value = .3;
    lp.connect(g); g.connect(p); p.connect(master); g.connect(rs); rs.connect(revSend); g.connect(ds); ds.connect(delaySend);
  }

  /* ---------- Partitura: [segundo, capa, argumentos…] ----------
     Re grave de base; a mitad se le pega un Mi bemol (segunda menor) y vuelve. Tres oleadas de cuerdas,
     cada una más tensa, con huecos casi vacíos entre ellas. Ninguna llega a resolver.
     Las teclas van en Sol menor, graves y cálidas (Re, Si bemol, Sol… Do, Si bemol): así el Mi bemol de las cuerdas
     las colorea en vez de chocar. Silencios largos entre frases; TECLAS sube o baja su volumen. */
  var TECLAS = .10;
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
    [88, scrape, 380, 820, 16, 1.21, .3], [124, scrape, 640, 410, 14, 1.1, -.4],

    [4, keys, 43, TECLAS * .75, -0.25], [4, keys, 62, TECLAS, 0.12], [5.5, keys, 58, TECLAS, -0.04], [7, keys, 55, TECLAS, -0.16],
    [9, keys, 60, TECLAS, 0.04], [10.5, keys, 58, TECLAS, -0.04], [20, keys, 43, TECLAS * .75, -0.25], [20, keys, 62, TECLAS, 0.12],
    [21.5, keys, 58, TECLAS, -0.04], [23, keys, 55, TECLAS, -0.16], [25, keys, 53, TECLAS, -0.24], [26.5, keys, 55, TECLAS, -0.16],
    [34, keys, 51, TECLAS * .75, -0.25], [34, keys, 67, TECLAS, 0.32], [36, keys, 65, TECLAS, 0.24], [37.5, keys, 62, TECLAS, 0.12],
    [40, keys, 58, TECLAS, -0.04], [50, keys, 43, TECLAS * .75, -0.25], [50, keys, 62, TECLAS, 0.12], [51.5, keys, 58, TECLAS, -0.04],
    [53, keys, 55, TECLAS, -0.16], [55, keys, 60, TECLAS, 0.04], [56.5, keys, 58, TECLAS, -0.04], [66, keys, 51, TECLAS * .75, -0.25],
    [66, keys, 58, TECLAS, -0.04], [67.5, keys, 60, TECLAS, 0.04], [69, keys, 62, TECLAS, 0.12], [72, keys, 55, TECLAS, -0.16],
    [84, keys, 51, TECLAS * .75, -0.25], [84, keys, 67, TECLAS, 0.32], [85.5, keys, 62, TECLAS, 0.12], [87, keys, 58, TECLAS, -0.04],
    [89, keys, 65, TECLAS, 0.24], [90.5, keys, 62, TECLAS, 0.12], [100, keys, 51, TECLAS * .75, -0.25], [100, keys, 62, TECLAS, 0.12],
    [101.5, keys, 58, TECLAS, -0.04], [104, keys, 55, TECLAS, -0.16], [114, keys, 43, TECLAS * .75, -0.25], [114, keys, 62, TECLAS, 0.12],
    [115.5, keys, 58, TECLAS, -0.04], [117, keys, 55, TECLAS, -0.16], [119, keys, 60, TECLAS, 0.04], [120.5, keys, 58, TECLAS, -0.04],
    [130, keys, 51, TECLAS * .75, -0.25], [130, keys, 67, TECLAS, 0.32], [132, keys, 65, TECLAS, 0.24], [133.5, keys, 62, TECLAS, 0.12],
    [136, keys, 58, TECLAS, -0.04], [146, keys, 43, TECLAS * .75, -0.25], [146, keys, 62, TECLAS, 0.12], [147.5, keys, 58, TECLAS, -0.04],
    [149, keys, 55, TECLAS, -0.16], [152, keys, 50, TECLAS, -0.36]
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
      if (!playing) { clearInterval(timer); timer = null; ctx.suspend(); }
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
      var saved = [ctx, master, fade, comp, warm, duck, padBus, reverb, revSend, delay, delaySend, wow];
      var off = new OfflineAudioContext(2, Math.ceil((rate || 44100) * seconds), rate || 44100);
      build(off);
      for (var s = 0, t = .05; t < seconds; s++, t += STEP) schedule(t, s % (SONG_LEN / STEP));
      var p = off.startRendering();
      ctx = saved[0]; master = saved[1]; fade = saved[2]; comp = saved[3]; warm = saved[4]; duck = saved[5]; padBus = saved[6];
      reverb = saved[7]; revSend = saved[8]; delay = saved[9]; delaySend = saved[10]; wow = saved[11];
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
