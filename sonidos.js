/* Sonidos de la interfaz: cortos, suaves y de medios graves (nada por encima de unos 700 Hz con fuerza), hechos con Web Audio en Re menor para que casen con la música.
   Siguen al botón «Música»: si está apagado, no suena nada. Para subirlos o bajarlos todos a la vez: VOL. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var VOL = .6, ctx = null, out = null, last = {}, ruido = null;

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
    pasar: function (c, d, t) { nota(c, d, t, 370, 330, .10, .09, .008, 1000); aire(c, d, t, 700, 300, .03, .018); },
    clic: function (c, d, t) { nota(c, d, t, 349, 196, .16, .30, .003, 1500); aire(c, d, t, 1300, 400, .022, .07); },
    ir: function (c, d, t) { S.clic(c, d, t); aire(c, d, t + .02, 260, 720, .42, .07, .16); }, // saltar a otra sección
    abrir: function (c, d, t) { nota(c, d, t, 293.7, 293.7, .20, .20, .005, 1400); nota(c, d, t + .075, 440, 440, .32, .18, .008, 1400); },
    cerrar: function (c, d, t) { nota(c, d, t, 440, 440, .16, .16, .005, 1200); nota(c, d, t + .07, 293.7, 293.7, .30, .20, .008, 1100); },
    personaje: function (c, d, t, i) { var f = ESCALA[(i || 0) % ESCALA.length]; nota(c, d, t, 130, 62, .26, .34, .003, 700); nota(c, d, t + .01, f, f, .55, .17, .012, 1500); nota(c, d, t + .03, f * 1.5, f * 1.5, .5, .055, .02, 1300); }
  };

  function listo() {
    if (!ctx) {
      ctx = new AC({ latencyHint: 'interactive' }); out = ctx.createGain(); out.gain.value = VOL;
      var cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; out.connect(cp); cp.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
  }
  function suena(n, i) {
    if (window.JJMusic && !JJMusic.isPlaying()) return;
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
    if (b.matches('[data-music-toggle]')) { suena('cerrar'); setTimeout(function () { if (!last.cerrar || performance.now() - last.cerrar > 200) suena('abrir'); }, 60); return; }
    if (b.tagName === 'SUMMARY') return suena(b.parentNode.open ? 'cerrar' : 'abrir');
    if (b.matches('.lista-b')) return suena(b.getAttribute('aria-expanded') === 'true' ? 'cerrar' : 'abrir');
    if (b.matches('.lista-x')) return suena('cerrar');
    suena((b.getAttribute('href') || '').charAt(0) === '#' ? 'ir' : 'clic');
  }, true); // en captura: suena antes de que el botón cambie nada
})();
