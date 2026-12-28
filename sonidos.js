/* Sonidos de la interfaz: cortos, suaves y de medios graves (nada por encima de unos 700 Hz con fuerza), hechos con Web Audio en Re menor para que casen con la música.
   Son independientes del botón «Música»: suenan aunque esté apagada. Para subirlos o bajarlos todos a la vez: VOL. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var VOL = .85, ctx = null, out = null, last = {}, ruido = null;

  // una nota: seno con un poco de cuerpo, filtrada para que no pinche; f0 cae hasta f1
  function nota(c, d, t, f0, f1, dur, vol, ataque, brillo) {
    var g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4;
    lp.frequency.setValueAtTime(brillo || 900, t); lp.frequency.exponentialRampToValueAtTime(420, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (ataque || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    [['sine', 1, 1], ['triangle', 2.003, .26]].forEach(function (o) {
      var s = c.createOscillator(), v = c.createGain(); s.type = o[0]; v.gain.value = o[2];
      s.frequency.setValueAtTime(f0 * o[1], t); s.frequency.exponentialRampToValueAtTime(f1 * o[1], t + dur * .6);
      s.connect(v); v.connect(lp); s.start(t); s.stop(t + dur + .02);
    });
    lp.connect(g); g.connect(d);
  }
  // un soplo de aire filtrado: el roce de los toques y el paso entre secciones
  function aire(c, d, t, f0, f1, dur, vol, ataque) {
    if (!ruido || ruido.sampleRate !== c.sampleRate) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); var x = ruido.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; lp.type = 'lowpass'; lp.Q.value = .5;
    lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (ataque || .002)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(lp); lp.connect(g); g.connect(d); s.start(t, Math.random() * .4); s.stop(t + dur + .02);
  }
  var ESCALA = [293.7, 349.2, 392, 440, 329.6, 261.6, 466.2]; // una nota por personaje
  var S = {
    pasar: function (c, d, t) { nota(c, d, t, 370, 330, .10, .16, .008, 1100); aire(c, d, t, 700, 300, .03, .018); },
    clic: function (c, d, t) { nota(c, d, t, 349, 196, .20, .52, .003, 1700); aire(c, d, t, 1500, 400, .03, .14); },
    ir: function (c, d, t) { S.clic(c, d, t); aire(c, d, t + .02, 260, 720, .42, .07, .16); }, // saltar a otra sección
    abrir: function (c, d, t) { nota(c, d, t, 293.7, 293.7, .20, .32, .005, 1400); nota(c, d, t + .075, 440, 440, .32, .29, .008, 1400); },
    cerrar: function (c, d, t) { nota(c, d, t, 440, 440, .16, .27, .005, 1200); nota(c, d, t + .07, 293.7, 293.7, .30, .33, .008, 1100); },
    // golpes de efecto de La banda (efectos.js)
    tiros: function (c, d, t) { [0, .19, .36].forEach(function (x) { nota(c, d, t + x, 170, 42, .30, .55, .002, 1200); aire(c, d, t + x, 2600, 260, .22, .42); aire(c, d, t + x + .04, 1500, 700, .30, .07); }); aire(c, d, t + 1.18, 1700, 500, .5, .07, .05); },
    foto: function (c, d, t) { aire(c, d, t, 1700, 500, .035, .62); nota(c, d, t, 210, 120, .06, .40, .002, 1200); aire(c, d, t + .11, 1500, 400, .05, .55); aire(c, d, t + .16, 700, 1300, .55, .035, .1); aire(c, d, t + 1.2, 500, 220, .35, .09, .1); },
    explosion: function (c, d, t) { nota(c, d, t, 120, 30, 1.5, .52, .003, 500); nota(c, d, t, 68, 34, 1.7, .36, .01, 300); aire(c, d, t, 2200, 90, 1.6, .75, .004); aire(c, d, t + .25, 420, 120, 1.5, .28, .2); },
    tajo: function (c, d, t) { aire(c, d, t, 700, 2600, .13, .26, .06); nota(c, d, t + .09, 587, 580, 1.0, .10, .002, 1800); nota(c, d, t + .09, 880, 872, .7, .045, .002, 1900); nota(c, d, t + .10, 130, 70, .22, .30, .003, 700); nota(c, d, t + 1.0, 293.7, 293.7, .35, .20, .004, 1300); },
    rafaga: function (c, d, t) { for (var i = 0; i < 6; i++) { nota(c, d, t + i * .105, 150, 48, .13, .46, .002, 900); aire(c, d, t + i * .105, 2100, 300, .11, .36); } aire(c, d, t + .62, 700, 160, .6, .12, .02); },
    apagon: function (c, d, t) { nota(c, d, t, 98, 40, .5, .40, .004, 500); aire(c, d, t + .15, 180, 130, .5, .12, .2); nota(c, d, t + .72, 73.4, 69, .9, .5, .004, 420); nota(c, d, t + .72, 77.8, 73.4, .9, .35, .004, 420); aire(c, d, t + .72, 900, 120, .5, .22); nota(c, d, t + 1.5, 110, 104, .18, .22, .004, 600); },
    hackeo: function (c, d, t) { for (var i = 0; i < 13; i++) { var f = [220, 261.6, 329.6, 392, 293.7][(i * 7) % 5]; nota(c, d, t + i * .088, f, f, .07, .22 * (1 - i * .03), .002, 1300); } aire(c, d, t, 300, 1300, .5, .06, .3); nota(c, d, t + 1.28, 293.7, 293.7, .22, .22, .005, 1400); nota(c, d, t + 1.38, 440, 440, .45, .22, .006, 1400); },
    // Meregildo escondido
    hallazgo: function (c, d, t, i) { nota(c, d, t, 73.4, 69, .7, .5, .004, 420); var f = [293.7, 329.6, 349.2, 392, 440][(i || 1) - 1] || 440; nota(c, d, t + .16, f, f, .5, .2, .006, 1400); nota(c, d, t + .28, f * 1.5, f * 1.5, .7, .09, .01, 1500); },
    secreto: function (c, d, t) { nota(c, d, t, 73.4, 73.4, 3.2, .5, .02, 420); [146.8, 220, 293.7, 349.2, 440].forEach(function (f, i) { nota(c, d, t + .25 + i * .17, f, f, 2.4, .16, .02, 1300); }); aire(c, d, t, 200, 1100, 1.4, .10, .9); },
    sala: function (c, d, t) { aire(c, d, t, 1100, 90, 1.5, .26, .12); nota(c, d, t + .05, 92, 41, 1.7, .5, .05, 380); }, // se apaga todo
    foco: function (c, d, t) { nota(c, d, t, 240, 90, .07, .34, .002, 1300); aire(c, d, t, 1700, 500, .04, .26); nota(c, d, t + .16, 200, 90, .05, .16, .002, 1100); nota(c, d, t + .33, 98, 98, 1.3, .15, .05, 420); }, // la linterna se enciende
    // el susto de Meregildo (sala.js)
    falla: function (c, d, t) { nota(c, d, t, 110, 58, .16, .26, .003, 800); aire(c, d, t, 1500, 300, .06, .20); aire(c, d, t + .10, 1100, 300, .04, .12); },
    cerca: function (c, d, t) { nota(c, d, t, 61, 40, 1.4, .6, .006, 360); nota(c, d, t, 65, 43, 1.4, .4, .006, 360); [0, .09, .16, .29].forEach(function (x, i) { aire(c, d, t + .22 + x, 1300 - i * 160, 420, .035, .20); nota(c, d, t + .22 + x, 300 - i * 30, 170, .05, .12, .002, 1100); }); },
    susto: function (c, d, t) { // golpe grave y un grito de cuerdas desafinadas que se rompe
      var g = c.createGain(), lp = c.createBiquadFilter(), sh = c.createWaveShaper(), k = new Float32Array(257), i; for (i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 2.6); sh.curve = k; lp.type = 'lowpass'; lp.Q.value = 1.2;
      lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(3000, t + .09); lp.frequency.setValueAtTime(3000, t + .62); lp.frequency.exponentialRampToValueAtTime(300, t + 1.05);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.62, t + .025); g.gain.setValueAtTime(.62, t + .70); g.gain.exponentialRampToValueAtTime(.0001, t + 1.15);
      [196, 207.6, 293.7, 311.1, 440, 466.2, 659].forEach(function (f, i) { var o = c.createOscillator(), v = c.createGain(), l = c.createOscillator(), m = c.createGain(); o.type = 'sawtooth'; v.gain.value = .13; o.frequency.setValueAtTime(f * .55, t); o.frequency.exponentialRampToValueAtTime(f, t + .08); o.frequency.exponentialRampToValueAtTime(f * (i % 2 ? 1.12 : .9), t + 1.1); l.frequency.value = 17 + i * 3.1; m.gain.value = f * .035; l.connect(m); m.connect(o.frequency); o.connect(v); v.connect(sh); o.start(t); l.start(t); o.stop(t + 1.2); l.stop(t + 1.2); });
      sh.connect(lp); lp.connect(g); g.connect(d); nota(c, d, t, 95, 30, 1.6, .85, .003, 420); aire(c, d, t, 3000, 350, .8, .6, .004); aire(c, d, t + .7, 400, 90, 1.5, .3, .1);
    },
    metal: function (c, d, t) { nota(c, d, t, 220, 218, .9, .16, .004, 1500); nota(c, d, t + .01, 329.6, 328, .7, .08, .006, 1700); aire(c, d, t, 1300, 300, .06, .05); }, // tocar la V
    personaje: function (c, d, t, i) { var f = ESCALA[(i || 0) % ESCALA.length]; nota(c, d, t, 130, 62, .26, .34, .003, 700); nota(c, d, t + .01, f, f, .55, .17, .012, 1500); nota(c, d, t + .03, f * 1.5, f * 1.5, .5, .055, .02, 1300); }
  };

  function listo() {
    if (!ctx) {
      ctx = new AC({ latencyHint: 'interactive' }); out = ctx.createGain(); out.gain.value = VOL;
      var cp = ctx.createDynamicsCompressor(); cp.threshold.value = -8; cp.ratio.value = 4; out.connect(cp); cp.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
  }
  function suena(n, i) {
    if (!ctx || ctx.state !== 'running' || document.hidden) return; // el navegador no deja sonar nada antes del primer toque
    var ya = performance.now(); if (ya - (last[n] || -1e3) < (n === 'pasar' ? 70 : 40)) return; last[n] = ya;
    S[n](ctx, out, ctx.currentTime + .004, i);
  }
  window.JJSonido = suena;
  suena.render = function (n, i) { var c = new OfflineAudioContext(1, 44100, 44100), g = c.createGain(); g.gain.value = VOL; g.connect(c.destination); S[n](c, g, .02, i); return c.startRendering(); }; // para medirlos

  ['pointerdown', 'pointerup', 'keydown'].forEach(function (e) { document.addEventListener(e, listo, { capture: true, passive: true }); });

  var Q = 'a[href], button, summary', dentro = null;
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = e.target.closest && e.target.closest(Q); if (b === dentro) return; dentro = b;
    if (b && !b.classList.contains('st')) suena('pasar'); // los personajes tienen su propio sonido al elegirse
  }, { passive: true });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(Q); if (!b || b.matches('.st, .sel-arrow')) return;
    if (b.matches('[data-music-toggle]')) return suena(b.getAttribute('aria-pressed') === 'true' ? 'cerrar' : 'abrir');
    if (b.tagName === 'SUMMARY') return suena(b.parentNode.open ? 'cerrar' : 'abrir');
    if (b.matches('.lista-b')) return suena(b.getAttribute('aria-expanded') === 'true' ? 'cerrar' : 'abrir');
    if (b.matches('.lista-x')) return suena('cerrar');
    suena((b.getAttribute('href') || '').charAt(0) === '#' ? 'ir' : 'clic');
  }, true); // en captura: suena antes de que el botón cambie nada
})();
