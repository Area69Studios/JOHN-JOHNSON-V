/* La guardia de Tomás: cuatro cámaras en casa de los Krüger, de medianoche a las seis. Se abre desde su ficha en La banda.
   Cuando algo cambia en una cámara hay que tocar justo ahí. Si se te pasa, o señalas donde no hay nada, sube la sospecha; si se llena, los Krüger te ven.
   Las imágenes (img/vg) salen de una casa hecha en 3D: cada cámara es una imagen y cada rareza, el trozo que cambia (p: dónde se pinta, z: dónde se toca, en partes de la imagen).
   Dificultad: DURA (segundos de guardia), CUANTAS y, en aparece(), lo que aguanta cada rareza. Todo ocurre en el navegador: no se envía nada. */
(function () {
  var J = window.JJJuegos; if (!J || !J.abre) return;
  var movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, V = '?v=1', DURA = 96, CUANTAS = 12, SALAS = ['', 'Entrada', 'Salón', 'Pasillo', 'Sótano'];
  var MAPA = /*MAPA*/{'1-coche':{'p':[0.6777,0.5317,0.3116,0.3349],'z':[0.687,0.548,0.254,0.298]},'1-estatua':{'p':[0.2205,0.4603,0.2911,0.3873],'z':[0.229,0.476,0.228,0.354]},'1-grande':{'p':[0.467,0.4873,0.15,0.2921],'z':[0.476,0.505,0.105,0.259]},'1-mereventana':{'p':[0.5446,0.3778,0.2152,0.3063],'z':[0.609,0.457,0.046,0.162]},'1-puerta':{'p':[0.4232,0.3476,0.3982,0.4381],'z':[0.449,0.384,0.162,0.341]},'1-sombrero':{'p':[0.0973,0.5143,0.1625,0.3222],'z':[0.11,0.52,0.06,0.28]},'1-ventana':{'p':[0.3366,0.0794,0.1027,0.2254],'z':[0.35,0.105,0.072,0.183]},'2-butaca':{'p':[0.058,0.4746,0.2214,0.2968],'z':[0.07,0.5,0.2,0.26]},'2-jarron':{'p':[0.4571,0.5587,0.1018,0.2619],'z':[0.465,0.573,0.085,0.203]},'2-lampara':{'p':[0.0,0.0,1.0,1.0],'z':[0.334,0.0,0.666,1.0]},'2-libros':{'p':[0.2232,0.1968,0.7491,0.5429],'z':[0.21,0.19,0.24,0.55]},'2-mere':{'p':[0.5223,0.3794,0.0911,0.3016],'z':[0.535,0.395,0.07,0.271]},'2-mujer':{'p':[0.6179,0.2381,0.0911,0.4397],'z':[0.629,0.254,0.071,0.394]},'2-planta':{'p':[0.7964,0.4222,0.175,0.2698],'z':[0.82,0.52,0.14,0.24]},'2-retrato':{'p':[0.4804,0.0524,0.1339,0.2825],'z':[0.489,0.07,0.116,0.249]},'2-sombrero':{'p':[0.3446,0.181,0.1054,0.3651],'z':[0.363,0.197,0.077,0.322]},'2-tele':{'p':[0.0375,0.0,0.9625,1.0],'z':[0.54,0.657,0.46,0.343]},'3-bata':{'p':[0.508,0.2635,0.1554,0.5857],'z':[0.536,0.279,0.077,0.484]},'3-cuadros':{'p':[0.2911,0.2778,0.5152,0.4397],'z':[0.24,0.28,0.6,0.48]},'3-fondo':{'p':[0.1589,0.0683,0.6589,0.7921],'z':[0.432,0.222,0.175,0.406]},'3-grande':{'p':[0.3795,0.2413,0.2554,0.3873],'z':[0.465,0.263,0.097,0.327]},'3-jarron':{'p':[0.6,0.4476,0.058,0.1571],'z':[0.609,0.463,0.039,0.125]},'3-luces':{'p':[0.0839,0.0,0.7536,1.0],'z':[0.264,0.0,0.506,1.0]},'3-manchas':{'p':[0.4179,0.5635,0.1205,0.4365],'z':[0.4,0.48,0.18,0.5]},'3-mere':{'p':[0.2179,0.4476,0.1955,0.4302],'z':[0.293,0.483,0.089,0.378]},'3-puerta':{'p':[0.5009,0.2381,0.3125,0.7619],'z':[0.559,0.26,0.195,0.74]},'3-silla':{'p':[0.0,0.0,1.0,1.0],'z':[0.37,0.6,0.14,0.38]},'4-agujero':{'p':[0.5812,0.3365,0.1571,0.3048],'z':[0.59,0.352,0.138,0.271]},'4-bombilla':{'p':[0.0,0.0,1.0,1.0],'z':[0.18,0.0,0.737,0.843]},'4-caja':{'p':[0.108,0.1873,0.4884,0.581],'z':[0.371,0.203,0.215,0.379]},'4-flaco':{'p':[0.667,0.2333,0.1438,0.4175],'z':[0.677,0.251,0.091,0.33]},'4-grande':{'p':[0.1304,0.2508,0.2536,0.5111],'z':[0.235,0.271,0.138,0.471]},'4-mere':{'p':[0.2062,0.2746,0.1223,0.3032],'z':[0.251,0.292,0.069,0.259]},'4-planos':{'p':[0.3884,0.5778,0.2348,0.1952],'z':[0.397,0.611,0.216,0.129]},'4-sillas':{'p':[0.033,0.0,0.8598,1.0],'z':[0.194,0.0,0.529,0.829]}}/*FIN*/;
  // qué es cada rareza: nombre al pillarla · dificultad (1 fácil, 3 difícil) · k si es un Krüger, m si es Meregildo
  var RARO = {
    '1-puerta': ['La puerta está abierta', 1], '1-ventana': ['Hay alguien en la ventana', 1, 'k'], '1-mereventana': ['Meregildo, en la ventana', 2, 'm'], '1-coche': ['Se han llevado el coche', 1], '1-estatua': ['La estatua se ha movido', 2], '1-sombrero': ['Un Krüger junto al árbol', 2, 'k'], '1-grande': ['Un Krüger en el jardín', 2, 'k'],
    '2-retrato': ['El retrato está vacío', 2], '2-libros': ['Han tirado los libros', 2], '2-butaca': ['La butaca se ha girado', 3], '2-lampara': ['La lámpara se ha encendido', 1], '2-tele': ['La tele se ha encendido', 1], '2-mujer': ['Una Krüger junto al reloj', 2, 'k'], '2-sombrero': ['Un Krüger detrás del sofá', 1, 'k'], '2-mere': ['Meregildo, en el sofá', 1, 'm'], '2-jarron': ['Faltan las flores', 3], '2-planta': ['Falta la planta', 3],
    '3-fondo': ['La puerta del fondo está abierta', 1, 'k'], '3-puerta': ['Se ha abierto una puerta', 1], '3-mere': ['Meregildo, en el pasillo', 1, 'm'], '3-cuadros': ['Los cuadros están del revés', 3], '3-jarron': ['Falta el jarrón', 3], '3-silla': ['La silla está más cerca', 2], '3-luces': ['Se han apagado las luces', 1], '3-grande': ['Un Krüger al fondo del pasillo', 1, 'k'], '3-bata': ['Un Krüger junto a la pared', 2, 'k'], '3-manchas': ['Hay huellas en la alfombra', 3],
    '4-caja': ['La caja fuerte está abierta', 1], '4-sillas': ['Las sillas están encima de la mesa', 1], '4-bombilla': ['Se ha apagado la bombilla', 2], '4-agujero': ['Hay un agujero en la pared', 1], '4-mere': ['Meregildo, encima de las cajas', 1, 'm'], '4-flaco': ['Un Krüger junto a los estantes', 2, 'k'], '4-grande': ['Un Krüger mirando la caja fuerte', 1, 'k'], '4-planos': ['Faltan los planos', 3]
  };
  // récords: gana quien más rarezas pilla y, a igualdad, quien tarda menos de media. Marca: (rarezas perdidas) × 1000 + décimas de media; la más baja es la mejor. Solo cuentan las noches aguantadas
  function lee(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function pilla(t) { return CUANTAS - Math.floor(t / 1000); } function media(t) { return (t % 1000 / 10).toFixed(1).replace('.', ',') + ' s'; }
  var MARCA = { db: 'jj5_juegos_v1/guardia', lo: 3, hi: CUANTAS * 1000 - 1, env: 'jjguardiaenv', titulo: 'Los mejores <em>vigilantes</em>', tuya: 'Tu mejor guardia', falta: 'Aguanta una guardia hasta las seis y podrás apuntarte.', mio: function () { return +lee('jjguardiat') || 0; }, pon: function (t) { try { localStorage.setItem('jjguardiat', t); localStorage.setItem('jjguardia', pilla(t)); } catch (e) {} }, ve: function (t) { return pilla(t) + ' de ' + CUANTAS + ' · ' + media(t); } };
  var RETO = (function () { var m = /[?&]guardia=(\d{1,5})(?:&|$)/.exec(location.search), n = m ? +m[1] : 0; return n >= MARCA.lo && n <= MARCA.hi && n % 1000 <= 200 ? n : 0; })(); // enlace de reto: ?guardia=1034 (11 de 12, 3,4 s de media)
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function img(n) { return J.carga('img/vg/' + n + '.webp' + V); }
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mezcla(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function guardia() {
    var o = J.abre('vg', 'La guardia de Tomás'), d = o.d, crea = J.crea, fase = '', CAM = [], base = {}, tm = [], ruido = [], reloj = 0, ant = 0, plan = [], sale = 0, sus = 0, bien = [], mal = [], tarda = [], fallos = 0, falsas = 0, aviso = 0, lat = 0, listo = null;
    var mesa = crea('div', 'vg-m', '<div class="vg-h"><p class="vg-r" aria-label="Hora">00:00</p><div class="vg-s"><span>Sospecha</span><i><u></u></i></div></div><div class="vg-c">' + [1, 2, 3, 4].map(function (i) { return '<div class="vg-k" data-c="' + i + '"><canvas></canvas><span>' + i + ' · ' + SALAS[i] + '</span><b></b></div>'; }).join('') + '</div><p class="vg-a" aria-live="polite"></p>');
    var cine = crea('div', 'vg-f', '<canvas></canvas><span></span>'), hora = mesa.querySelector('.vg-r'), barra = mesa.querySelector('.vg-s u'), caja = mesa.querySelector('.vg-s'), voz = mesa.querySelector('.vg-a'), fc = cine.querySelector('canvas'), fx = fc.getContext('2d'), plano = null;
    d.insertBefore(mesa, o.tx); d.insertBefore(cine, o.tx); o.figura('tomas'); suena('sala');
    [].forEach.call(mesa.querySelectorAll('.vg-k'), function (e, i) { var c = e.querySelector('canvas'); CAM.push({ n: i + 1, e: e, c: c, x: c.getContext('2d'), b: e.querySelector('b'), est: 0, raro: null, off: false, s: Math.random() * 9 }); });
    function luego(f, ms) { tm.push(setTimeout(f, ms)); } function limpia() { tm.forEach(clearTimeout); tm = []; }
    o.alCerrar = limpia; function estado(c) { d.className = 'jg vg on ' + c; }
    for (var r = 0; r < 4; r++) { var q = document.createElement('canvas'), y = q.getContext('2d'), n = y.createImageData(256, 144), i; q.width = 256; q.height = 144; for (i = 0; i < n.data.length; i += 4) { var v = Math.pow(Math.random(), 1.7) * 255; n.data[i] = v * .72; n.data[i + 1] = v; n.data[i + 2] = v * .93; n.data[i + 3] = 255; } y.putImageData(n, 0, 0); ruido.push(q); }

    /* ---- pintar una cámara: imagen, rareza, balanceo de la lente, nieve ---- */
    function encaja(W, H, zo) { var k = Math.max(W / 1120, H / 630) * zo; return { k: k, x: (W - 1120 * k) / 2, y: (H - 630 * k) * .5 }; }
    function nieve(x, W, H, a, now) { if (a <= .003) return; x.globalAlpha = Math.min(1, a); var r = Math.floor(now / 70), z = Math.max(1, Math.round(Math.min(devicePixelRatio || 1, 2) * 1.2)), g = x['p' + r % 4] || (x['p' + r % 4] = x.createPattern(ruido[r % 4], 'repeat')); x.save(); x.imageSmoothingEnabled = false; x.scale(z, z); x.translate(-(r * 53) % 97, -(r * 31) % 61); x.fillStyle = g; x.fillRect(0, 0, W / z + 100, H / z + 64); x.restore(); x.globalAlpha = 1; }
    function pintaCam(c, now, dt) {
      var W = c.c.width, H = c.c.height, x = c.x, B = base[c.n]; if (!W || !B) return; c.est = Math.max(0, c.est - dt / 420); if (c.off) { x.fillStyle = '#010303'; x.fillRect(0, 0, W, H); nieve(x, W, H, .05 + c.est, now); return; }
      var t = encaja(W, H, 1.045), s = calmo ? 0 : now * .00022 + c.s; t.x += Math.sin(s) * W * .016; t.y += Math.sin(s * 1.37) * H * .012; c.t = t; x.globalAlpha = 1; x.drawImage(B, t.x, t.y, 1120 * t.k, 630 * t.k);
      if (c.raro && c.raro.ver && c.raro.im) { var p = c.raro.m.p; x.drawImage(c.raro.im, t.x + p[0] * 1120 * t.k, t.y + p[1] * 630 * t.k, p[2] * 1120 * t.k, p[3] * 630 * t.k); }
      if (c.est > .02 && !calmo) for (var i = 0; i < 5; i++) { var yy = Math.floor(((i * .23 + now * .0007 + c.s) % 1) * H), hh = H * .07; x.drawImage(c.c, 0, yy, W, hh, (Math.sin(i * 9 + now * .02)) * W * .10 * c.est, yy, W, hh); } // la señal se rompe en franjas
      nieve(x, W, H, .045 + c.est * .85, now);
    }
    function mide() {
      var q = Math.min(devicePixelRatio || 1, movil ? 2 : 1.5); CAM.forEach(function (c) { var w = Math.round(c.e.clientWidth * q), h = Math.round(c.e.clientHeight * q); if (w && (c.c.width !== w || c.c.height !== h)) { c.c.width = w; c.c.height = h; } });
      var w = Math.round(d.clientWidth * q), h = Math.round(d.clientHeight * q); if (fase === 'cine' && (fc.width !== w || fc.height !== h)) { fc.width = w; fc.height = h; }
    }
    var ultimo = 0; o.cuadro = function (now) {
      o.ax = Math.sin(now * .0006) * .06; o.lx = Math.sin(now * .0004) * .3; if (now - ultimo < 38) return; var dt = Math.min(100, now - ultimo); ultimo = now; if (!fase) return; mide();
      if (fase === 'cine') { pintaCine(now, dt); return; } if (fase === 'guardia') juega(dt); CAM.forEach(function (c) { pintaCam(c, now, dt); });
    };

    /* ---- la guardia ---- */
    function di(t, malo) { voz.textContent = t; voz.className = 'vg-a on' + (malo ? ' mal' : ''); aviso = reloj + 3400; }
    function sube(n) { sus = Math.max(0, Math.min(100, sus + n)); barra.style.width = sus + '%'; caja.classList.toggle('alta', sus >= 60); if (sus >= 100) pierde(); }
    function elige() { // de fácil a difícil, sin repetir, con Meregildo una vez seguro
      var T = Object.keys(RARO).filter(function (k) { return MAPA[k]; }), f = function (n) { return mezcla(T.filter(function (k) { return RARO[k][1] === n && RARO[k][2] !== 'm'; })); }, a = f(1), b = f(2), c = f(3), m = mezcla(T.filter(function (k) { return RARO[k][2] === 'm'; }));
      var L = a.splice(0, 3).concat(mezcla(a.splice(0, 2).concat(b.splice(0, 3), m.splice(0, 1))), mezcla(b.splice(0, 1).concat(c.splice(0, 2)))); while (L.length < CUANTAS) L.push(a.pop() || b.pop() || c.pop()); L.length = CUANTAS;
      for (var i = 1; i < L.length; i++) if (L[i][0] === L[i - 1][0]) for (var j = i + 1; j < L.length; j++) if (L[j][0] !== L[i][0]) { var t = L[i]; L[i] = L[j]; L[j] = t; break; } // que no salgan seguidas en la misma cámara
      return L;
    }
    function empieza() {
      limpia(); reloj = 0; sus = 0; bien = []; mal = []; tarda = []; falsas = 0; lat = 0; plano = null; CAM.forEach(function (c) { c.raro = null; c.off = false; c.est = 1; c.b.className = ''; }); sube(0); voz.className = 'vg-a'; o.tx.innerHTML = ''; if (document.activeElement) document.activeElement.blur();
      if (o.quita) o.quita(); if (o.fig) { o.fig.fin(); o.fig = null; } estado('guarda'); fase = 'espera'; suena('estatica'); var L = elige(); plan = L.map(function (k, i) { return { k: k, m: MAPA[k], t: (8 + (DURA - 19) * Math.pow(i / (CUANTAS - 1), .88)) * 1000, im: null }; }); [.17, .43, .69, .86].forEach(function (q) { plan.push({ falso: true, t: DURA * 1000 * (q + Math.random() * .06) }); }); plan.sort(function (a, b) { return a.t - b.t; });
      var quita = window.JJCarga ? JJCarga(mesa.querySelector('.vg-c'), '84px') : function () {};
      Promise.all([1, 2, 3, 4].map(function (n) { return base[n] ? null : img(n).then(function (i) { base[n] = i; }); }).concat(plan.slice(0, 5).map(trae))).then(function () { if (!o.vivo) return; quita(); fase = 'guardia'; ultimo = performance.now(); di('Fíjate bien en cómo está todo.'); plan.forEach(function (p) { if (!p.falso) trae(p); }); });
    }
    function trae(p) { return p.falso || p.im ? null : img(p.k).then(function (i) { p.im = i; }); }
    function juega(dt) {
      reloj += dt; var s = reloj / 1000, m = Math.min(360, Math.floor(s / DURA * 36) * 10), h = '0' + Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); if (hora.textContent !== h) hora.textContent = h; if (aviso && reloj > aviso) { voz.classList.remove('on'); aviso = 0; }
      while (plan.length && reloj >= plan[0].t) { var p = plan[0]; if (!aparece(p)) { p.t = reloj + 1200; plan.sort(function (a, b) { return a.t - b.t; }); break; } plan.shift(); }
      CAM.forEach(function (c) { if (c.raro && c.raro.ver && reloj > c.raro.fin) escapa(c); }); if (fase !== 'guardia') return;
      if (sus >= 60) { lat -= dt; if (lat <= 0) { suena('latido', .3 + sus / 250); lat = 1250 - sus * 5; } }
      if (s >= DURA && !CAM.some(function (c) { return c.raro; })) gana();
    }
    function corta(c) { c.est = 1; suena('estatica', c.n); }
    function aparece(p) {
      if (p.falso) { corta(azar(CAM)); return true; } var c = CAM[p.k[0] - 1]; if (c.raro || !p.im || CAM.filter(function (c) { return c.raro; }).length > 1) return false; corta(c); var f = RARO[p.k][1], av = Math.min(1, reloj / 1000 / DURA); p.ver = false; c.raro = p; p.ini = reloj + 90; p.fin = reloj + (13.5 - 4 * av + (f === 3 ? 2.5 : 0)) * 1000; luego(function () { p.ver = true; }, 90); return true; // con la señal rota no se ve el cambio
    }
    function fuera(c) { var p = c.raro; p.sale = true; corta(c); luego(function () { if (c.raro === p) c.raro = null; }, 90); }
    function escapa(c) { var p = c.raro, R = RARO[p.k]; if (p.sale) return; p.fin = 1e12; mal.push(p.k); fuera(c); suena(R[2] === 'k' ? 'cerca' : 'falla'); di('Se te ha pasado. ' + R[0] + '.', true); sube(R[2] === 'k' ? 34 : R[2] === 'm' ? 12 : 26); }
    function toca(c, px, py) {
      if (fase !== 'guardia') return; var p = c.raro, r = c.e.getBoundingClientRect(), dentro = false, X = 0, Y = 0, w = 0, h = 0;
      if (p && p.ver && !p.sale && c.t) { var q = c.c.width / r.width, k = c.t.k / q, m = p.m.z, mi = movil ? 58 : 46; w = m[2] * 1120 * k; h = m[3] * 630 * k; X = c.t.x / q + m[0] * 1120 * k + w / 2; Y = c.t.y / q + m[1] * 630 * k + h / 2; w = Math.max(mi, w + 18); h = Math.max(mi, h + 18); X = Math.max(w / 2 - 14, Math.min(r.width - w / 2 + 14, X)); Y = Math.max(h / 2 - 14, Math.min(r.height - h / 2 + 14, Y)); dentro = px === null || (Math.abs(px - X) <= w / 2 && Math.abs(py - Y) <= h / 2); }
      if (dentro) {
        var a = Math.max(3, X - w / 2), b = Math.max(3, Y - h / 2); c.b.style.cssText = 'left:' + a + 'px;top:' + b + 'px;width:' + (Math.min(r.width - 3, X + w / 2) - a) + 'px;height:' + (Math.min(r.height - 3, Y + h / 2) - b) + 'px'; marca(c, 'si'); bien.push(p.k); tarda.push(Math.max(0, reloj - p.ini)); p.fin = 1e12; p.sale = true; suena('foto'); di(RARO[p.k][0] + '. Apuntado.'); sube(-5); luego(function () { p.sale = false; fuera(c); }, 900);
      } else { if (p && p.sale) return; falsas++; c.b.style.cssText = 'left:' + ((px === null ? r.width / 2 : px) - 22) + 'px;top:' + ((py === null ? r.height / 2 : py) - 22) + 'px;width:44px;height:44px'; marca(c, 'no'); suena('falla'); di('Ahí no hay nada raro.', true); sube(11); }
    }
    function marca(c, k) { c.b.className = ''; void c.b.offsetWidth; c.b.className = k; }
    mesa.addEventListener('pointerdown', function (e) { var k = e.target.closest && e.target.closest('.vg-k'); if (!k || e.button) return; e.preventDefault(); var r = k.getBoundingClientRect(); toca(CAM[k.dataset.c - 1], e.clientX - r.left, e.clientY - r.top); });
    o.tecla = function (e) { if (fase === 'cine') { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return true; } } if (fase !== 'guardia' || !/^[1-4]$/.test(e.key) || e.repeat) return false; toca(CAM[e.key - 1], null, null); return true; }; // con teclado, cada número señala su cámara

    /* ---- finales ---- */
    function gana() {
      fase = 'fin'; hora.textContent = '06:00'; mesa.classList.add('dia'); suena('secreto'); di('Las seis. Ya puedes soltar el ratón.'.replace('soltar el ratón', movil ? 'respirar' : 'soltar el ratón')); luego(function () { mesa.classList.remove('dia'); final(true); }, 3400);
    }
    function pierde() { // se apagan una a una; los cinco Krüger te miran; y aparece una quinta cámara, que no estaba en la lista
      if (fase !== 'guardia') return; fase = 'cae'; limpia(); voz.className = 'vg-a'; var F = {}; ['1-todos', '5-base', '5-b', '5-c'].forEach(function (n) { img(n).then(function (i) { F[n] = i; }); });
      [3, 1, 2, 0].forEach(function (i, j) { luego(function () { CAM[i].off = true; CAM[i].raro = null; corta(CAM[i]); suena('apagado'); }, 500 + j * 620); });
      luego(function sigue() { if (!F['5-c'] || !F['1-todos'] || !F['5-b'] || !F['5-base']) { luego(sigue, 200); return; } fase = 'cine'; estado('cine'); escena(F['1-todos'], '1 · Entrada', 1, 1.16, 2900); suena('cerca');
        luego(function () { plano = null; suena('apagado'); }, 2900); luego(function () { escena(F['5-base'], '5 · Tu casa', 1, 1.05, 2600); suena('latido', .5); }, 3900); luego(function () { suena('latido', .7); }, 5100);
        luego(function () { escena(F['5-b'], '5 · Tu casa', 1.05, 1.09, 2200); plano.dx = .25; plano.cx = innerHeight > innerWidth ? .42 : .5; suena('estatica'); suena('latido', .9); }, 6400); luego(function () { escena(F['5-c'], '5 · Tu casa', 1.12, 1.9, 2100, .335, .42); suena('estatica'); suena('cerca'); suena('aliento'); }, 8500);
        luego(function () { plano = null; suena('disparoSeco'); }, 10600); luego(function () { final(false); }, 11700); }, 4100);
    }
    function escena(im, t, a, b, ms, cx, cy) { plano = { im: im, a: a, b: b, t: 0, ms: ms, cx: cx || .5, cy: cy || .5, e: 1 }; cine.querySelector('span').textContent = t; cine.classList.add('on'); }
    function pintaCine(now, dt) {
      var W = fc.width, H = fc.height; if (!W) return; fx.fillStyle = '#010303'; fx.fillRect(0, 0, W, H); if (!plano) { cine.classList.remove('on'); nieve(fx, W, H, .04, now); return; }
      plano.t += dt; plano.e = Math.max(0, plano.e - dt / 380); var q = Math.min(1, plano.t / plano.ms), z = plano.a + (plano.b - plano.a) * (calmo ? 0 : q * q), alto = H > W, k = Math.max(W / 1120, H / 630) * z, foco = H > W && plano.dx ? plano.cx + (plano.dx - plano.cx) * Math.min(1, q * 1.5) : plano.cx, w = 1120 * k, h = 630 * k, x = W / 2 - foco * w, y = H / 2 - plano.cy * h; if (alto && plano.im.src.indexOf('/1-todos') > 0) { k = W / 1120 * 1.75 * z; w = 1120 * k; h = 630 * k; x = (W - w) / 2; y = (H - h) * .5; }
      x = Math.min(0, Math.max(W - w, x)); if (h >= H) y = Math.min(0, Math.max(H - h, y)); fx.drawImage(plano.im, x, y, w, h); nieve(fx, W, H, .055 + plano.e * .85, now);
    }
    function final(vivo) {
      fase = ''; estado('fn' + (vivo ? ' vivo' : '')); var n = bien.length, antes = MARCA.mio(), t = vivo && n ? Math.max(MARCA.lo, (CUANTAS - n) * 1000 + Math.min(200, Math.round(tarda.reduce(function (a, b) { return a + b; }, 0) / n / 100))) : 0, nuevo = t && (!antes || t < antes); if (nuevo) MARCA.pon(t);
      var url = location.origin + location.pathname + (t ? '?guardia=' + t : ''), re = RETO && t ? (t < RETO ? 'Has superado el reto: ' + MARCA.ve(RETO) + '.' : t === RETO ? 'Has igualado el reto: ' + MARCA.ve(RETO) + '.' : 'El reto era ' + MARCA.ve(RETO) + '. Esta vez no.') : ''; o.figura('tomas');
      var h = vivo ? 'Has aguantado <em>la noche</em>' : 'Te han <em>visto</em>', s = !vivo ? 'La cámara 5 no estaba en la lista de Tomás.' : n === CUANTAS && !falsas ? 'No se te ha escapado nada. Tomás dice que lo va a revisar igualmente.' : n >= 9 ? 'Tomás ha leído tus notas y ha asentido una vez. Viniendo de él, es un aplauso.' : 'Tomás ha dormido fatal. Tenía razón.';
      var f = mal.filter(function (k) { return RARO[k][2] === 'm'; }).length ? 'A Meregildo no lo has visto. Él a ti sí.' : bien.some(function (k) { return RARO[k][2] === 'm'; }) ? 'Nadie sabe qué hacía allí Meregildo.' : '';
      var p = J.pon(o, '<p class="du-ms">' + n + '<i> de ' + CUANTAS + '</i></p><h2>' + h + '</h2><p>' + s + (f ? ' ' + f : '') + '</p>' + (mal.length ? '<p class="jg-da">Se te ha pasado: ' + mal.slice(0, 3).map(function (k) { return RARO[k][0].charAt(0).toLowerCase() + RARO[k][0].slice(1).replace(/^Eregildo/, 'eregildo'); }).join('; ').replace(/meregildo/g, 'Meregildo') + '.</p>' : '') + (t ? '<p class="jg-da">De media has tardado <b>' + media(t) + '</b>' + (nuevo && antes ? '. <b>Nuevo récord</b>' : '') + '</p>' : '') + (re ? '<p class="du-re">' + re + '</p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Otra guardia</button><button type="button" class="jg-c">Compartir</button>' + (t ? '<button type="button" class="vg-en">Copiar reto</button>' : '') + '<button type="button" class="vg-rc">Récords</button></div>');
      p.querySelector('.mg-1').addEventListener('click', empieza); J.conRecords(MARCA, p.querySelector('.vg-rc'), records); if (t) p.querySelector('.vg-en').addEventListener('click', function () { J.copia(this, url, d); });
      J.comparte(p.querySelector('.jg-c'), { id: 'tomas', sobre: 'Guardia en casa de los Krüger', titulo: [n + ' de ' + CUANTAS], frase: vivo ? 'He aguantado hasta las seis sin que me vean. ¿Y tú?' : 'Los Krüger me han visto. ¿Tú aguantas la noche?', filas: [['Pilladas', String(n)], ['Se me pasaron', String(mal.length)], ['De media', n ? media(Math.round(tarda.reduce(function (a, b) { return a + b; }, 0) / n / 100)) : '–']] }, 'guardia-kruger.jpg', (vivo ? 'He aguantado la noche vigilando a los Krüger: ' : 'Los Krüger me han visto. He pillado ') + n + ' de ' + CUANTAS + '. ¿Tú cuántas pillas? ' + url);
    }
    function records() { limpia(); fase = ''; estado('rec'); J.tabla(o, MARCA, empieza); }
    (function inicio() {
      var r = +lee('jjguardia') || 0, rt = MARCA.mio();
      var p = J.pon(o, '<h2>La guardia de <em>Tomás</em></h2>' + (RETO ? '<p class="du-re">Te han retado: <b>' + pilla(RETO) + ' de ' + CUANTAS + '</b>, en <b>' + media(RETO) + '</b> de media</p>' : '') + '<p>Lleva tres noches vigilando la casa de los Krüger y necesita dormir. Te deja las cuatro cámaras hasta las seis.</p><p>Cuando algo cambie, toca justo ahí. Si se te pasa o avisas por nada, sospecharán de ti.</p>' + (r ? '<p class="jg-da">Tu récord: <b>' + (rt ? MARCA.ve(rt) : r + ' de ' + CUANTAS) + '</b></p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Empezar la guardia</button><button type="button" class="vg-rc">Récords</button></div>'); J.conRecords(MARCA, p.querySelector('.vg-rc'), records);
      p.querySelector('.mg-1').addEventListener('click', empieza); [1, 2, 3, 4].forEach(function (n) { img(n).then(function (i) { base[n] = i; }); });
    })();
    o.prueba = { final: final, pon: function (b, t) { bien = b; tarda = t; }, cam: CAM, plan: function () { return plan; }, pierde: function () { sube(100); }, gana: gana, corre: function (ms) { reloj += ms; }, fase: function () { return fase; }, sus: function () { return sus; } }; J.guardiaAbierta = o;
  }
  J.boton(document.querySelector('#sf-tomas .sf-l'), 'jg-b', 'Hacer su guardia', guardia); J.guardia = guardia; if (RETO) J.llega(guardia);
})();
