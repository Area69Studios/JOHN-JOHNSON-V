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
    // el susto de Meregildo (sala.js) y la guardia de Tomás (vigilia.js)
    falla: function (c, d, t) { nota(c, d, t, 110, 58, .16, .26, .003, 800); aire(c, d, t, 1500, 300, .06, .20); aire(c, d, t + .10, 1100, 300, .04, .12); },
    cerca: function (c, d, t) { nota(c, d, t, 61, 40, 1.4, .6, .006, 360); nota(c, d, t, 65, 43, 1.4, .4, .006, 360); [0, .09, .16, .29].forEach(function (x, i) { aire(c, d, t + .22 + x, 1300 - i * 160, 420, .035, .20); nota(c, d, t + .22 + x, 300 - i * 30, 170, .05, .12, .002, 1100); }); },
    senal: function (c, d, t) { nota(c, d, t, 392, 380, .5, .34, .002, 1800); nota(c, d, t, 587, 575, .35, .14, .002, 2000); aire(c, d, t, 2200, 700, .06, .35); }, // el duelo: ¡ahora!
    disparo: function (c, d, t) { nota(c, d, t, 175, 38, .42, .80, .002, 1200); aire(c, d, t, 3000, 240, .28, .62); [.17, .34, .55].forEach(function (x, i) { aire(c, d, t + x, 900 - i * 200, 200, .5, .11 / (i + 1), .03); }); },
    estatica: function (c, d, t) { aire(c, d, t, 2100, 900, .30, .16, .01); aire(c, d, t + .05, 1200, 500, .22, .10); nota(c, d, t, 98, 92, .3, .10, .01, 500); }, // la guardia de Tomás: la señal se rompe
    apagado: function (c, d, t) { aire(c, d, t, 1800, 200, .10, .40); nota(c, d, t, 160, 44, .5, .55, .002, 600); aire(c, d, t + .08, 300, 120, .6, .10, .05); },
    disparoSeco: function (c, d, t) { nota(c, d, t, 82, 30, 1.4, .8, .002, 380); aire(c, d, t, 1400, 100, .5, .5); }, // corte a negro
    viento: function (c, d, t, seg) { // sopla mientras dura la espera (seg) y se corta con la señal
      if (!ruido) aire(c, d, t, 300, 200, .1, .001); seg = seg || 4; var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), m = c.createGain(); s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = 2.4; b.frequency.value = 330; l.frequency.value = .27; m.gain.value = 130; l.connect(m); m.connect(b.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.95, t + 1.1); g.gain.setValueAtTime(.95, t + Math.max(1.2, seg - .05)); g.gain.linearRampToValueAtTime(.0001, t + Math.max(1.25, seg) + .12); s.connect(b); b.connect(g); g.connect(d); s.start(t); l.start(t); s.stop(t + seg + .5); l.stop(t + seg + .5);
    },
    campana: function (c, d, t) { nota(c, d, t, 146.8, 146.4, 2.6, .42, .004, 1100); nota(c, d, t, 174.6, 174, 1.9, .20, .004, 1200); nota(c, d, t, 311, 310, 1.1, .09, .003, 1500); aire(c, d, t, 1200, 300, .05, .10); }, // empieza un asalto
    amago: function (c, d, t) { aire(c, d, t, 1900, 600, .035, .42); nota(c, d, t, 260, 150, .06, .30, .002, 1300); aire(c, d, t + .11, 1500, 500, .04, .30); nota(c, d, t + .11, 190, 110, .08, .26, .002, 1100); }, // John monta el arma, pero no es la señal
    cristal: function (c, d, t) { aire(c, d, t, 3200, 900, .22, .50); for (var i = 0; i < 11; i++) { var x = .03 + i * .07 + Math.random() * .06, f = 520 + Math.random() * 420; nota(c, d, t + x, f, f * .97, .16, .10 * (1 - i * .07), .002, 1900); aire(c, d, t + x, 2400, 1100, .04, .16 * (1 - i * .07)); } },
    caida: function (c, d, t) { aire(c, d, t + .1, 300, 900, .6, .16, .4); nota(c, d, t + .78, 92, 34, .5, .75, .003, 420); aire(c, d, t + .78, 900, 120, .45, .42); aire(c, d, t + .95, 420, 140, .7, .12, .08); }, // John al suelo
    tecla: function (c, d, t) { nota(c, d, t, 260 + Math.random() * 60, 180, .04, .10, .002, 1100); }, // Yen escribiendo
    risa: function (c, d, t, n) { // la risa de Yen cuando se cuela en la web: «ja» por formantes de «A», con la voz un poco rota, como si llegara por un altavoz. Los tiempos son los de SIL en yen.js
      var sh = c.createWaveShaper(), k = new Float32Array(257), i, lp = c.createBiquadFilter(), g = c.createGain(), voz = c.createGain(); for (i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 2.2); sh.curve = k; lp.type = 'lowpass'; lp.frequency.value = 3000; g.gain.value = .5; sh.connect(lp); lp.connect(g); g.connect(d);
      [[880, 6, 1], [1320, 8, .62], [2700, 9, .26]].forEach(function (f) { var b = c.createBiquadFilter(), v = c.createGain(); b.type = 'bandpass'; b.frequency.value = f[0]; b.Q.value = f[1]; v.gain.value = f[2] * 3; voz.connect(b); b.connect(v); v.connect(sh); });
      if (!ruido) aire(c, d, t, 300, 200, .1, .001);
      [0, .21, .41, .60, .79, 1.0, 1.25, 1.55].forEach(function (x, i) {
        var a = t + x, du = .13 + i * .011, f = [262, 294, 277, 262, 247, 233, 208, 185][i] * (n === 2 ? .94 : 1), vo = 1 - i * .06, s = c.createBufferSource(), h = c.createGain(); s.buffer = ruido; h.gain.setValueAtTime(.0001, a); h.gain.linearRampToValueAtTime(.5 * vo, a + .02); h.gain.exponentialRampToValueAtTime(.0001, a + .075); s.connect(h); h.connect(voz); s.start(a, Math.random() * .8); s.stop(a + .09); // la jota
        [[1, .5, 'sawtooth'], [1.007, .3, 'sawtooth'], [.5, .42, 'square']].forEach(function (o) { var y = c.createOscillator(), v = c.createGain(); y.type = o[2]; y.frequency.setValueAtTime(f * o[0] * .92, a + .03); y.frequency.linearRampToValueAtTime(f * o[0] * 1.06, a + .07); y.frequency.exponentialRampToValueAtTime(f * o[0] * .8, a + .04 + du); v.gain.setValueAtTime(.0001, a + .03); v.gain.linearRampToValueAtTime(o[1] * vo, a + .055); v.gain.exponentialRampToValueAtTime(.0001, a + .05 + du); y.connect(v); v.connect(voz); y.start(a + .03); y.stop(a + .07 + du); });
      });
      nota(c, d, t, 73.4, 55, 2.2, .34, .05, 360);
    },
    latido: function (c, d, t, k) { k = k || .3; [0, .24].forEach(function (x, i) { nota(c, d, t + x, 74 - i * 10, 36, .26, (.30 + .55 * k) * (i ? .7 : 1), .008, 300); nota(c, d, t + x, 150 - i * 18, 70, .16, .16 * (.4 + k), .006, 520); }); },
    aliento: function (c, d, t) { // aire que entra, muy cerca, y se corta en seco justo antes del salto
      [0, .012].forEach(function (x, i) { var e = d; if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = i ? .7 : -.7; e.connect(d); } aire(c, e, t + x, 420, 1500, 1.05, .30, .9); }); nota(c, d, t, 49, 58, 1.1, .35, .9, 260);
    },
    susto: function (c, d, t) { // golpe grave y un alarido: garganta (sierra rota) por formantes de «A», cuerdas desafinadas y aire. Uno solo, que sube y se abre hasta cortarse en seco
      var g = c.createGain(), sh = c.createWaveShaper(), k = new Float32Array(257), i, fin = 1.27; for (i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 3.2); sh.curve = k;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.72, t + .012); g.gain.linearRampToValueAtTime(.62, t + .3); g.gain.linearRampToValueAtTime(.92, t + fin - .04); g.gain.linearRampToValueAtTime(.0001, t + fin);
      var voz = c.createGain(); voz.gain.value = .55; [[760, 5, 1], [1180, 7, .8], [2500, 7, .42]].forEach(function (f) { var b = c.createBiquadFilter(), v = c.createGain(); b.type = 'bandpass'; b.Q.value = f[1]; b.frequency.setValueAtTime(f[0] * .7, t); b.frequency.linearRampToValueAtTime(f[0], t + .1); b.frequency.linearRampToValueAtTime(f[0] * 1.3, t + fin); v.gain.value = f[2] * 2.4; voz.connect(b); b.connect(v); v.connect(sh); });
      function osc(f, vol, vib, hz, a) { var o = c.createOscillator(), v = c.createGain(), l = c.createOscillator(), m = c.createGain(); o.type = 'sawtooth'; v.gain.value = vol; o.frequency.setValueAtTime(f * .5, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); o.frequency.linearRampToValueAtTime(f * 1.08, t + .35); o.frequency.exponentialRampToValueAtTime(f * 1.55, t + fin); l.type = 'square'; l.frequency.value = hz; m.gain.value = f * vib; l.connect(m); m.connect(o.frequency); o.connect(v); v.connect(a); o.start(t); l.start(t); o.stop(t + fin + .05); l.stop(t + fin + .05); }
      osc(392, .5, .06, 31, voz); osc(405, .5, .08, 43, voz); osc(196, .4, .05, 27, voz); [207.6, 220, 311.1, 329.6, 466.2, 493.9].forEach(function (f, i) { osc(f, .055, .03, 13 + i * 2.7, sh); });
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; sh.connect(lp); lp.connect(g); g.connect(d);
      nota(c, d, t, 120, 24, 2.6, 1, .002, 480); aire(c, d, t, 3600, 1200, .9, .7, .003); aire(c, d, t + .1, 700, 3200, 1.17, .5, 1.1);
    },
    // la bomba de Emilio (bomba.js)
    tic: function (c, d, t) { nota(c, d, t, 262, 220, .05, .20, .002, 1300); aire(c, d, t, 1400, 500, .018, .07); },
    corta: function (c, d, t) { aire(c, d, t, 2600, 700, .05, .42); nota(c, d, t, 196, 92, .12, .46, .002, 1300); nota(c, d, t + .05, 330, 300, .16, .10, .002, 1500); aire(c, d, t + .06, 1900, 500, .16, .12); },
    tecla: function (c, d, t, i) { var f = [196, 220, 233, 262, 294, 311, 330, 349, 370, 392, 415, 440, 440][i || 0]; nota(c, d, t, f, f, .09, .30, .003, 1200); aire(c, d, t, 1200, 400, .02, .10); },
    rueda: function (c, d, t, i) { nota(c, d, t, 175 + (i || 0) * 18, 160 + (i || 0) * 18, .07, .30, .002, 1100); aire(c, d, t, 1700, 600, .02, .16); },
    luz: function (c, d, t, i) { var f = [220, 262, 330, 392][i || 0]; nota(c, d, t, f, f, .42, .34, .012, 1300); nota(c, d, t, f * 1.5, f * 1.5, .3, .07, .02, 1300); },
    bien: function (c, d, t) { [220, 277, 330, 440].forEach(function (f, i) { nota(c, d, t + i * .075, f, f, .5, .28, .008, 1400); }); nota(c, d, t, 110, 110, .6, .3, .01, 500); },
    mal: function (c, d, t) { [0, .17].forEach(function (x) { nota(c, d, t + x, 104, 88, .22, .60, .004, 700); nota(c, d, t + x, 110, 93, .22, .40, .004, 700); }); },
    tapa: function (c, d, t) { aire(c, d, t, 500, 1300, .34, .16, .2); nota(c, d, t + .32, 150, 82, .18, .5, .002, 900); aire(c, d, t + .32, 1700, 400, .06, .22); },
    mecha: function (c, d, t) { nota(c, d, t, 165, 70, .16, .5, .002, 1000); aire(c, d, t + .1, 900, 3000, .85, .30, .8); },
    estalla: function (c, d, t) { nota(c, d, t, 110, 22, 2.4, 1, .002, 420); nota(c, d, t, 64, 26, 1.8, .8, .004, 260); aire(c, d, t, 4200, 180, 1.0, .95, .002); aire(c, d, t + .12, 800, 90, .95, .6, .05); for (var i = 0; i < 9; i++) aire(c, d, t + .7 + i * .16 + Math.random() * .1, 1500 - i * 90, 400, .05, .16 * (1 - i * .09)); },
    salvada: function (c, d, t) { nota(c, d, t, 220, 60, .5, .4, .004, 700); [220, 277, 330, 440, 554].forEach(function (f, i) { nota(c, d, t + .5 + i * .11, f, f, 1.3, .20, .02, 1300); }); nota(c, d, t + .5, 110, 110, 1.9, .34, .02, 400); },
    // la red de los Krüger, el juego de Yen (red.js)
    cruce: function (c, d, t) { nota(c, d, t, 330, 392, .07, .17, .004, 1500); aire(c, d, t, 1300, 600, .04, .08); },
    archivo: function (c, d, t, n) { var f = [293.7, 349.2, 440, 523.3][((n || 1) - 1) % 4]; nota(c, d, t, f, f, .22, .30, .003, 1800); nota(c, d, t + .08, f * 1.5, f * 1.5, .34, .20, .004, 1900); aire(c, d, t, 2000, 800, .05, .14); },
    senuelo: function (c, d, t) { nota(c, d, t, 196, 392, .2, .26, .01, 1300); nota(c, d, t + .13, 392, 294, .22, .16, .006, 1400); aire(c, d, t, 500, 1500, .2, .14, .09); },
    rastrea: function (c, d, t) { [0, .13].forEach(function (x) { nota(c, d, t + x, 233, 220, .1, .24, .003, 1200); }); nota(c, d, t, 58, 52, .5, .3, .02, 260); },
    pillado: function (c, d, t) { nota(c, d, t, 185, 48, .55, .7, .002, 900); aire(c, d, t, 2600, 300, .3, .45); [.1, .19, .3].forEach(function (x) { aire(c, d, t + x, 1700, 500, .04, .24); }); },
    nucleo: function (c, d, t) { nota(c, d, t, 73, 147, .7, .5, .02, 500); [293.7, 440, 587].forEach(function (f, i) { nota(c, d, t + .1 + i * .09, f, f, .7 - i * .1, .22 - i * .04, .006, 1700); }); aire(c, d, t, 300, 1600, .5, .22, .3); },
    // la casa de Meregildo (espalda.js)
    cruje: function (c, d, t, k) { // nudillos y falanges: unos cuantos chasquidos secos, a destiempo
      k = k || .6; for (var i = 0, n = 4 + Math.round(3 * k), x = t; i < n; i++) { var f = 300 + Math.random() * 380, v = k * (.55 + Math.random() * .45); nota(c, d, x, f, f * .62, .028, .34 * v, .001, 1500); aire(c, d, x, 1500 + Math.random() * 700, 700, .016, .30 * v); if (i % 3 === 0) nota(c, d, x, 130, 80, .05, .26 * v, .002, 320); x += .022 + Math.random() * .05; }
    },
    huesos: function (c, d, t, k) { k = k || .4; var f = 210 + Math.random() * 60; nota(c, d, t, f, f * .7, .06, .5 * k, .002, 700 + 900 * k); aire(c, d, t, 900 + 1300 * k, 420, .03, .34 * k); nota(c, d, t + .085, f * .8, f * .55, .07, .36 * k, .002, 600 + 700 * k); nota(c, d, t + .01, 72, 44, .14, .36 * k, .004, 240); }, // un paso suyo; k, lo cerca que está
    gira: function (c, d, t) { aire(c, d, t, 260, 620, .22, .20, .09); nota(c, d, t + .12, 92, 66, .14, .16, .006, 360); },
    hierro: function (c, d, t) { aire(c, d, t, 1300, 500, .03, .22); nota(c, d, t, 240, 170, .08, .26, .002, 1200); },
    chirria: function (c, d, t) { var f = 230 + Math.random() * 90; nota(c, d, t, f, f * 1.16, .09, .13, .02, 1300); aire(c, d, t, 1200, 700, .07, .13, .02); },
    tope: function (c, d, t) { nota(c, d, t, 170, 78, .18, .55, .002, 900); aire(c, d, t, 1700, 400, .05, .36); },
    cede: function (c, d, t) { nota(c, d, t, 150, 62, .26, .6, .002, 800); aire(c, d, t, 1600, 300, .08, .4); nota(c, d, t + .09, 293.7, 291, .5, .20, .004, 1500); nota(c, d, t + .17, 440, 437, .55, .15, .004, 1600); },
    coge: function (c, d, t) { nota(c, d, t, 587, 583, .3, .16, .002, 1900); nota(c, d, t + .06, 698, 694, .4, .12, .002, 1900); aire(c, d, t, 2200, 1000, .05, .16); },
    puerta: function (c, d, t) { nota(c, d, t, 130, 54, .3, .65, .002, 700); aire(c, d, t, 1500, 300, .09, .4); for (var i = 0; i < 7; i++) nota(c, d, t + .22 + i * .13, 150 + i * 9 + Math.random() * 14, 172 + i * 8, .15, .13, .04, 900); aire(c, d, t + .4, 240, 700, 1.3, .16, .6); },
    // la casa de tiro de Kaia (casa.js)
    rifle: function (c, d, t) { nota(c, d, t, 210, 46, .16, .58, .001, 1500); aire(c, d, t, 3000, 420, .11, .52); aire(c, d, t + .05, 900, 200, .30, .09, .02); },
    tabla: function (c, d, t) { nota(c, d, t + .02, 240, 130, .09, .30, .002, 1100); aire(c, d, t + .02, 1500, 400, .05, .20); },
    plato: function (c, d, t) { var f = 392 + Math.random() * 40; nota(c, d, t + .02, f, f * .985, .7, .22, .002, 1800); nota(c, d, t + .02, f * 1.51, f * 1.49, .4, .09, .002, 1900); aire(c, d, t + .02, 2300, 800, .04, .18); },
    rebota: function (c, d, t) { nota(c, d, t + .01, 520, 260, .22, .18, .002, 1700); nota(c, d, t + .01, 247, 240, .3, .14, .002, 1300); aire(c, d, t, 2400, 900, .06, .22); },
    seco: function (c, d, t) { aire(c, d, t, 1700, 600, .025, .34); nota(c, d, t, 280, 190, .05, .26, .002, 1300); },
    recarga: function (c, d, t) { aire(c, d, t, 1400, 500, .04, .30); nota(c, d, t, 200, 130, .07, .30, .002, 1100); aire(c, d, t + .15, 1900, 600, .05, .40); nota(c, d, t + .15, 260, 120, .09, .40, .002, 1200); },
    cubre: function (c, d, t) { aire(c, d, t, 420, 200, .20, .22, .04); nota(c, d, t + .08, 96, 60, .14, .24, .004, 420); },
    muelle: function (c, d, t) { nota(c, d, t + .12, 150, 230, .10, .26, .003, 1000); aire(c, d, t + .12, 900, 1700, .08, .16, .02); nota(c, d, t + .24, 190, 150, .12, .22, .002, 900); },
    patada: function (c, d, t) { nota(c, d, t, 105, 36, .42, .85, .002, 520); aire(c, d, t, 1700, 200, .22, .62); nota(c, d, t + .16, 180, 90, .25, .30, .003, 800); aire(c, d, t + .18, 900, 300, .25, .16); },
    pitido: function (c, d, t) { nota(c, d, t, 440, 440, .38, .30, .006, 1500); nota(c, d, t, 660, 660, .3, .08, .006, 1600); },
    // el corte de Shima (corte.js)
    filo: function (c, d, t) { aire(c, d, t, 500, 2700, .11, .46, .035); aire(c, d, t + .07, 1500, 260, .26, .20); nota(c, d, t + .04, 150, 62, .24, .44, .002, 800); nota(c, d, t + .05, 440, 436, 1.1, .08, .004, 1600); nota(c, d, t + .05, 659, 652, .8, .035, .004, 1700); },
    jugo: function (c, d, t) { aire(c, d, t + .03, 1100, 240, .20, .34); nota(c, d, t + .04, 210, 80, .16, .30, .003, 700); aire(c, d, t + .18, 700, 300, .16, .10, .02); },
    choque: function (c, d, t) { nota(c, d, t, 330, 326, .9, .20, .002, 1700); nota(c, d, t, 494, 488, .7, .11, .002, 1900); nota(c, d, t, 196, 120, .16, .36, .002, 1000); aire(c, d, t, 2500, 800, .07, .30); },
    gota: function (c, d, t) { var f = 190 + Math.random() * 70; nota(c, d, t, f, f * .55, .22, .26, .004, 700); aire(c, d, t, 900, 240, .30, .20, .01); aire(c, d, t + .12, 600, 200, .35, .07, .05); },
    sube: function (c, d, t) { aire(c, d, t, 260, 900, .42, .13, .24); nota(c, d, t, 98, 131, .4, .18, .12, 420); },
    linea: function (c, d, t) { nota(c, d, t, 392, 392, .34, .13, .012, 1400); nota(c, d, t + .05, 587, 587, .3, .05, .015, 1500); aire(c, d, t, 700, 1700, .12, .05, .05); },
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
  // voces grabadas: voz(archivo) la deja cargada y voz(archivo, volumen) la hace sonar; devuelve cómo pararla
  var voces = {};
  suena.voz = function (url, vol, baja) { // baja: la música baja un poco mientras habla
    var p = voces[url] = voces[url] || fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }), s = null, fuera = false, bajada = false; function musica(on) { if (!baja || bajada === on || !window.JJMusic || !JJMusic.baja) return; bajada = on; JJMusic.baja(on); }
    p.catch(function () { delete voces[url]; }); if (!vol || !ctx || ctx.state !== 'running') return function () {};
    p.then(function (b) { return b instanceof ArrayBuffer ? new Promise(function (si, no) { ctx.decodeAudioData(b, si, no); }) : b; }).then(function (b) {
      voces[url] = Promise.resolve(b); if (fuera) return; var g = ctx.createGain(); g.gain.value = vol; s = ctx.createBufferSource(); s.buffer = b; s.connect(g); g.connect(out); s.onended = function () { musica(false); }; musica(true); s.start(ctx.currentTime + (baja ? .06 : 0));
    }).catch(function () { delete voces[url]; });
    return function () { fuera = true; if (s) try { s.stop(); } catch (e) {} musica(false); };
  };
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
