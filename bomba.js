/* La bomba de Emilio: hay que desactivarla siguiendo sus notas. Se abre desde su ficha en La banda.
   Es un objeto 3D de verdad (three.js, lib/three-jj.js, que solo se descarga al abrir el juego): se gira, y al tocar una parte la cámara se acerca.
   Cada partida es distinta: cables y sus reglas, clave (sale de lo que lleva la bomba por los lados y por detrás), onda, luces y lo que diga Emilio al final.
   Dificultad: NORMAL y PRISA (segundos y fallos). Los textos de las notas están en NOTAS y en las funciones que crean cada parte. Todo ocurre en el navegador: no se envía nada. */
(function () {
  var J = window.JJJuegos; if (!J || !J.abre) return;
  var movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NORMAL = { s: 240, f: 3 }, PRISA = { s: 150, f: 2 }, ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'último'], PARTES = ['cables', 'clave', 'onda', 'luces', 'final'];
  var NOMBRE = { bomba: 'Bomba', cables: 'Cables', clave: 'Clave', onda: 'Onda', luces: 'Luces', final: 'Final' };
  var COL = { blanco: '#e4f3ef', negro: '#0d1212', verde: '#36b8a4', gris: '#66777a', rayas: '#ffffff' }, DE = { blanco: 'blanco', negro: 'negro', verde: 'verde', gris: 'gris', rayas: 'a rayas' }, VARIOS = { blanco: 'blancos', negro: 'negros', verde: 'verdes', gris: 'grises', rayas: 'a rayas' }, TONOS = Object.keys(COL);
  var FORMA = ['el triángulo', 'el círculo', 'el cuadrado', 'la cruz'];
  // récords: solo las de cuatro minutos. En la base se guarda el tiempo gastado (la marca más baja es la mejor) y en pantalla se enseña el que sobraba
  var MARCA = { db: 'jj5_bomba_v1', lo: 20, hi: 240, env: 'jjbombaenv', titulo: 'Los más <em>tranquilos</em>', tuya: 'Lo que más te ha sobrado', falta: 'Desactiva la bomba de cuatro minutos y podrás apuntarte.', mio: function () { var n = +lee('jjbomba') || 0; return n ? Math.max(20, NORMAL.s - n) : 0; }, pon: function (t) { try { localStorage.setItem('jjbomba', NORMAL.s - t); } catch (e) {} }, ve: function (t) { return mm(NORMAL.s - t); } };
  var RETO = (function () { var m = /[?&]bomba=(\d{1,3})(?:&|$)/.exec(location.search), n = m ? +m[1] : 0; return n >= 1 && n <= NORMAL.s - MARCA.lo ? n : 0; })(), hay = null; // enlace de reto: ?bomba=144 (segundos que sobraron)
  function lee(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function conRecords(b) { // el botón solo sale si la tabla responde
    b.hidden = true; hay = hay || J.lista(MARCA).then(function () { return true; }, function () { hay = null; return false; }); hay.then(function (si) { b.hidden = !si; });
  }
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function rnd(a, b) { return a + (b - a) * Math.random(); } function ent(a, b) { return Math.floor(rnd(a, b + 1)); } function azar(a) { return a[ent(0, a.length - 1)]; }
  function mezcla(a) { for (var i = a.length - 1; i > 0; i--) { var j = ent(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mm(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function suave(q) { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }
  var lib = null; function trae3D() { return lib = lib || new Promise(function (si, no) { if (window.T3) { si(); return; } var s = document.createElement('script'); s.src = 'lib/three-jj.js?v=1'; s.onload = function () { si(); }; s.onerror = function () { lib = null; s.remove(); no(); }; document.head.appendChild(s); }); }

  /* ---------- una partida: todo lo que cambia de una bomba a otra ---------- */
  function sortea() {
    var B = { serie: [ent(1, 9), ent(0, 9), ent(0, 9), ent(0, 9)], pilas: ent(2, 5), cart: ent(3, 5) };
    // cables: vale la primera regla que se cumpla. Se sortea hasta que mande la que toca, para que no gane siempre la misma
    var toca = ent(0, 3), n = 0, R, C, k;
    function cuenta(t) { return C.filter(function (c) { return c === t; }).length; }
    do {
      C = [0, 0, 0, 0, 0].map(function () { return azar(TONOS); }); var T = mezcla(TONOS.slice());
      R = mezcla([
        { t: 'Si hay más de un cable ' + DE[T[0]] + ', corta el último de los ' + VARIOS[T[0]] + '.', si: cuenta(T[0]) > 1, c: C.lastIndexOf(T[0]) },
        { t: 'Si no hay ningún cable ' + DE[T[1]] + ', corta el segundo.', si: !cuenta(T[1]), c: 1 },
        { t: 'Si el último es ' + DE[T[2]] + ', corta el primero.', si: C[4] === T[2], c: 0 },
        { t: 'Si solo hay un cable ' + DE[T[3]] + ', corta justo ese.', si: cuenta(T[3]) === 1, c: C.indexOf(T[3]) },
        { t: 'Si la serie acaba en impar, corta el cuarto.', si: B.serie[3] % 2 === 1, c: 3 },
        { t: 'Si la bomba lleva más de tres pilas, corta el de en medio.', si: B.pilas > 3, c: 2 },
        { t: 'Si el primero y el último son iguales, corta el segundo.', si: C[0] === C[4], c: 1 }
      ]).slice(0, 3); R.push({ t: 'Si nada de eso se cumple, corta el último.', si: true, c: 4 });
      for (k = 0; !R[k].si; k++);
    } while ((k !== toca || new Set(C).size < 3) && ++n < 400);
    B.cables = C; B.reglas = R; B.corte = R[k].c;
    // clave: cuatro cifras. Siempre hay que mirar los dos lados y la parte de atrás
    var P = B.pilas, D = B.cart, S = B.serie, i = ent(0, 3);
    var X = [['cuántas pilas lleva.', P], ['cuántos cartuchos hay detrás.', D], ['el ' + ['primer', 'segundo', 'tercer', 'último'][i] + ' número de la serie.', S[i]], azar([['pilas y cartuchos, sumados. Si pasa de nueve, solo la última cifra.', (P + D) % 10], ['cuántos cables tenía la parte de los cables.', 5], ['las letras de «bum».', 3], ['cuántos fallos aguanta esta cosa.', 'f'], ['el número más alto de la serie.', Math.max.apply(0, S)]])];
    B.pistas = mezcla(X); B.onda = { a: ent(0, 4), f: ent(0, 5) }; do B.mia = { a: ent(0, 4), f: ent(0, 5) }; while (B.mia.a === B.onda.a || B.mia.f === B.onda.f);
    B.cruz = mezcla([0, 1, 2, 3]).slice(0, 2).sort(); B.sec = []; while (B.sec.length < 4) { var z = ent(0, 3); if (z !== B.sec[B.sec.length - 1]) B.sec.push(z); } if (B.sec.indexOf(B.cruz[0]) < 0 && B.sec.indexOf(B.cruz[1]) < 0) B.sec[1] = B.cruz[0] !== B.sec[0] && B.cruz[0] !== B.sec[2] ? B.cruz[0] : B.cruz[1];
    // final: Emilio cambia de idea. Vale lo último que diga; si dice «seguro», es el otro
    var L = [], v = ent(0, 1), veces = ent(3, 5), BN = ['blanco', 'negro'], OTRA = ['No, espera. El %.', 'El %. Lo estoy viendo clarísimo.', 'Perdona, el %.', 'Me he liado. El %.', 'El %. O eso pone aquí.', 'Olvida lo anterior. El %.']; mezcla(OTRA); L.push('Vale, ya casi está. Corta el ' + BN[v] + '.');
    for (i = 1; i < veces; i++) { v = 1 - v; L.push(OTRA[i].replace('%', BN[v])); } B.seguro = Math.random() < .5; if (B.seguro) { L.push('El ' + BN[v] + '. Seguro.'); v = 1 - v; } else L.push('Eso. El ' + BN[v] + '. Venga.'); B.dice = L; B.fin = v;
    return B;
  }

  /* ---------- las notas ---------- */
  function notas(B, modo) {
    var li = function (t) { return '<li>' + t + '</li>'; };
    return {
      bomba: '<h3>Antes de tocar nada</h3><p>Tiene cuatro partes. Da igual el orden, pero hay que apagarlas todas para que se abra la tapa del final.</p><p>Si te equivocas, el reloj corre más. Al ' + (modo.f === 3 ? 'tercer' : 'segundo') + ' fallo ya no hay reloj.</p><p>Gírala. Lleva cosas en los lados y por detrás, y algunas hacen falta.</p><p class="bm-pd">Si huele a tostada, es normal.</p>',
      cables: '<h3>Los cables</h3><p>Corta solo uno. Se cuentan de arriba abajo y vale la primera frase que se cumpla.</p><ol>' + B.reglas.map(function (r) { return li(r.t); }).join('') + '</ol><p class="bm-pd">Los elegí por bonitos, no por seguros.</p>',
      clave: '<h3>La clave</h3><p>Cuatro cifras. No la apunté por seguridad, pero sé de dónde salen.</p><ol>' + B.pistas.map(function (p) { return li(p[0].charAt(0).toUpperCase() + p[0].slice(1)); }).join('') + '</ol><p class="bm-pd">La serie está en un lado y las pilas en el otro.</p>',
      onda: '<h3>La onda</h3><p>Tu onda es la brillante. Gira las dos ruedas hasta que tape la de puntos y aguanta un segundo.</p><p>Puse las etiquetas al revés: la rueda «Alto» cambia el ancho y la rueda «Ancho» cambia el alto. Ya no se despegan.</p><p class="bm-pd">Esta parte no cuenta fallos. Fue un día bueno.</p>',
      luces: '<h3>Las luces</h3><p>Repite lo que se encienda. Son tres rondas y en cada una se añade una luz.</p><p>Crucé dos cables sin querer: cuando se encienda <b>' + FORMA[B.cruz[0]] + '</b>, pulsa <b>' + FORMA[B.cruz[1]] + '</b>, y al revés.</p><p class="bm-pd">Las otras dos van bien. Creo.</p>',
      final: '<h3>El último cable</h3><p>Quedan dos y solo uno la apaga. Yo te digo cuál.</p><p>Hazme caso en lo <b>último</b> que diga. Salvo si digo «seguro»: entonces es el otro.</p><p class="bm-pd">Aquí no hay segundo intento. Ni manos.</p>'
    };
  }

  /* ---------- texturas dibujadas ---------- */
  function lienzo(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function textura(T, c, color) { var t = new T.CanvasTexture(c); if (color !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  function redondo(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  var DISP = '"Big Shoulders Display", Impact, sans-serif', TXT = '"Inter Tight", system-ui, sans-serif';
  function cifra(x, n, X, Y, w, h, on, off) { // siete segmentos, con los apagados insinuados
    var g = h * .105, s = [[X + g, Y, w - 2 * g, 0], [X + w, Y + g, 0, h / 2 - 1.5 * g], [X + w, Y + h / 2 + g / 2, 0, h / 2 - 1.5 * g], [X + g, Y + h, w - 2 * g, 0], [X, Y + h / 2 + g / 2, 0, h / 2 - 1.5 * g], [X, Y + g, 0, h / 2 - 1.5 * g], [X + g, Y + h / 2, w - 2 * g, 0]], M = { 0: 63, 1: 6, 2: 91, 3: 79, 4: 102, 5: 109, 6: 125, 7: 7, 8: 127, 9: 111, '-': 64, ' ': 0 }[n];
    x.lineWidth = g; x.lineCap = 'round'; [0, 1].forEach(function (p) { s.forEach(function (q, i) { if ((M >> i & 1) !== p) return; x.strokeStyle = p ? on : off; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + q[2], q[1] + q[3]); x.stroke(); }); });
  }

  /* ---------- la bomba en 3D ---------- */
  function monta(T, cv, B, modo) {
    var R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40), G = new T.Group(), M = {}, V = T.Vector3, basura = [];
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.2; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; S.add(G);
    // el estudio: dos ventanales de luz y un filo verde agua, que es lo que se refleja en el metal
    (function () {
      var E = new T.Scene(), p = new T.PMREMGenerator(R); E.background = new T.Color('#04100e');
      [[-4, 3, 4, 3, 4, '#eafffa', 9], [4.5, 1.5, 2.5, 1.4, 5, '#7fe8d6', 7], [0, 6, 0, 6, 2, '#cff7ef', 5], [-5, -1, -3, 2, 4, '#1f8f80', 5], [3, -4, 4, 5, 1, '#0f5a50', 3], [0, .6, 7, 9, 3.4, '#28564e', 1.5]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), new T.MeshBasicMaterial({ color: new T.Color(q[5]).multiplyScalar(q[6]), side: T.DoubleSide })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); E.add(m); });
      S.environment = p.fromScene(E, .03).texture; p.dispose();
    })();
    var sol = new T.DirectionalLight('#f2fffc', 2.1); sol.position.set(-2.2, 3.4, 5); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); var sc = sol.shadow.camera; sc.left = -2.6; sc.right = 2.6; sc.top = 2.2; sc.bottom = -2.2; sc.near = 1; sc.far = 12; sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 4; S.add(sol);
    // metal usado: manchas y arañazos en el brillo
    var uso = lienzo(512, 512, function (x) { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 900; i++) { x.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,255,255' : '0,0,0') + ',' + rnd(.01, .05) + ')'; x.beginPath(); x.arc(rnd(0, 512), rnd(0, 512), rnd(2, 34), 0, 7); x.fill(); } for (i = 0; i < 170; i++) { x.strokeStyle = 'rgba(255,255,255,' + rnd(.04, .3) + ')'; x.lineWidth = rnd(.4, 1.3); var a = rnd(0, 512), b = rnd(0, 512), g = rnd(-.5, .5), l = rnd(8, 110); x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(g) * l, b + Math.sin(g) * l); x.stroke(); } });
    var rug = textura(T, uso, false); rug.wrapS = rug.wrapT = T.RepeatWrapping;
    function std(c, me, ro, mas) { var q = { color: c, metalness: me, roughness: ro }; for (var k in mas) q[k] = mas[k]; return new T.MeshStandardMaterial(q); }
    var caja = std('#2b3a38', .8, .62, { roughnessMap: rug, bumpMap: rug, bumpScale: .5 }), placa = std('#435651', .85, .55, { roughnessMap: rug, bumpMap: rug, bumpScale: .4 }), hondo = '#131d1b', cromo = std('#c3d4d0', 1, .22), goma = std('#0b0f0f', .1, .7), cobre = std('#bfe9df', 1, .3);
    function malla(g, m, x, y, z, P, sombra) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sombra !== false) o.castShadow = o.receiveShadow = true; (P || G).add(o); return o; }
    function caj(w, h, d, r) { return new T.RoundedBoxGeometry(w, h, d, 3, r); }
    function cil(r, h, n) { return new T.CylinderGeometry(r, r, h, n || 28); }
    function tornillo(x, y, z, P, r) { var g = new T.Group(); g.position.set(x, y, z); (P || G).add(g); var a = malla(cil(r || .035, .025, 20), cromo, 0, 0, 0, g); a.rotation.x = Math.PI / 2; malla(new T.BoxGeometry((r || .035) * 1.5, .008, .006), goma, 0, 0, .012, g, false); g.rotation.z = rnd(0, 3); return g; }
    function tubo(P, r, mat, padre, n) { return malla(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(function (p) { return new V(p[0], p[1], p[2]); })), n || 28, r, 10), mat, 0, 0, 0, padre); }
    function pega(w, h, c, x, y, z, P, q) { var m = std('#ffffff', 0, .75, { map: textura(T, c), transparent: true }); if (q) for (var k in q) m[k] = q[k]; var o = malla(new T.PlaneGeometry(w, h), m, x, y, z, P, false); o.receiveShadow = true; return o; }
    function cinta(w, h, t, x, y, z, P, giro) { var c = lienzo(512, Math.round(512 * h / w), function (a, W, H) { a.fillStyle = '#c4dcd6'; a.beginPath(); a.moveTo(3, 4); for (var i = 0; i <= 10; i++) a.lineTo(W - 4 - (i % 2) * 7, H * i / 10); for (i = 10; i >= 0; i--) a.lineTo(2 + (i % 2) * 7, H * i / 10); a.fill(); a.fillStyle = 'rgba(10,50,44,.10)'; for (i = 0; i < 9; i++) a.fillRect(0, H * i / 9, W, 1.5); a.fillStyle = '#0a2320'; a.textAlign = 'center'; a.textBaseline = 'middle'; var s = H * .66; do a.font = '900 ' + s + 'px ' + DISP; while (a.measureText(t).width > W - 50 && (s -= 2) > 8); a.fillText(t, W / 2, H * .54); }); var o = pega(w, h, c, x, y, z, P); o.rotation.z = giro || 0; return o; }

    malla(caj(3.36, 2.4, .8, .11), caja); malla(caj(3.2, 2.24, .06, .03), placa, 0, 0, .395); malla(caj(3.0, 2.04, .06, .03), placa, 0, 0, -.395);
    [[-1.54, 1.06], [1.54, 1.06], [-1.54, -1.06], [1.54, -1.06]].forEach(function (p) { tornillo(p[0], p[1], .43); var t = tornillo(p[0] * .93, p[1] * .92, -.43); t.rotation.y = Math.PI; });
    // asa, antena y un cable que sale por arriba y no se sabe adónde va
    malla(cil(.055, .1), cromo, -.62, 1.23, 0); malla(cil(.055, .1), cromo, .62, 1.23, 0); tubo([[-.62, 1.22, 0], [-.6, 1.4, 0], [-.4, 1.5, 0], [.4, 1.5, 0], [.6, 1.4, 0], [.62, 1.22, 0]], .05, goma, G, 50);
    malla(cil(.012, .85, 10), cromo, 1.42, 1.6, -.15).rotation.z = -.12; malla(new T.SphereGeometry(.035, 16, 12), cromo, 1.471, 2.02, -.15); malla(cil(.05, .08), goma, 1.37, 1.2, -.15);
    tubo([[-1.2, 1.18, .1], [-1.22, 1.42, .12], [-1.5, 1.45, .1], [-1.78, 1.1, 0], [-1.82, .75, -.05], [-1.66, .66, -.05]], .032, std(COL.verde, .1, .45), G, 40);
    // lado izquierdo: la placa con la serie. Lado derecho: las pilas. Detrás: los cartuchos
    var iz = new T.Group(); iz.position.set(-1.68, 0, 0); iz.rotation.y = -Math.PI / 2; G.add(iz);
    malla(caj(.68, .42, .03, .012), cromo, 0, .1, .01, iz); pega(.64, .38, lienzo(640, 380, function (x, W, H) { x.fillStyle = '#b9ccc8'; x.fillRect(0, 0, W, H); x.fillStyle = '#0b2622'; x.font = '500 58px ' + TXT; x.textAlign = 'center'; x.fillText('Número de serie', W / 2, 98); x.font = '900 236px ' + DISP; x.fillText(B.serie.join(' '), W / 2, 312); }), 0, .1, .0265, iz, { metalness: .5, roughness: .45 });
    [[-.31, .28], [.31, .28], [-.31, -.08], [.31, -.08]].forEach(function (p) { tornillo(p[0], p[1], .03, iz, .018); }); cinta(.62, .15, 'Este lado arriba', 0, -.38, .004, iz, Math.PI + .06); cinta(.6, .14, 'Muy frágil', .02, -.74, .004, iz, -.05);
    var de = new T.Group(); de.position.set(1.68, 0, 0); de.rotation.y = Math.PI / 2; G.add(de); var hp = B.pilas * .335 + .08; malla(caj(.72, hp, .05, .02), goma, 0, 0, .01, de);
    var piel = textura(T, lienzo(512, 128, function (x) { x.fillStyle = '#0d1f1c'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#4dc9b6'; x.fillRect(372, 0, 140, 128); })); piel.rotation = Math.PI / 2; piel.center.set(.5, .5);
    for (var i = 0; i < B.pilas; i++) { var py = (i - (B.pilas - 1) / 2) * .335, sg = i % 2 ? -1 : 1, pg = new T.Group(); pg.position.set(0, py, .14); pg.rotation.z = Math.PI / 2 * sg; de.add(pg); malla(cil(.125, .56, 36), std('#ffffff', .35, .38, { map: piel }), 0, 0, 0, pg); malla(cil(.118, .585, 36), cromo, 0, 0, 0, pg); malla(cil(.04, .05, 20), cromo, 0, .305, 0, pg); [-.34, .34].forEach(function (x) { malla(caj(.03, .17, .16, .01), goma, x, py, .1, de); }); }
    cinta(.6, .13, 'Medio gastadas', 0, -hp / 2 - .14, .006, de, .04);
    var at = new T.Group(); at.position.set(0, 0, -.43); at.rotation.y = Math.PI; G.add(at); var papel = textura(T, lienzo(256, 512, function (x) { x.fillStyle = '#8fb5ad'; x.fillRect(0, 0, 256, 512); for (var i = 0; i < 60; i++) { x.fillStyle = 'rgba(8,40,35,' + rnd(.03, .12) + ')'; x.fillRect(rnd(0, 256), 0, rnd(1, 5), 512); } x.fillStyle = '#0c2a26'; x.fillRect(0, 60, 256, 14); x.fillRect(0, 438, 256, 14); x.font = '900 72px ' + DISP; x.textAlign = 'center'; x.fillText('Bum', 128, 282); }));
    for (i = 0; i < B.cart; i++) { var cx = (i - (B.cart - 1) / 2) * .43, q = malla(cil(.19, 1.36, 40), std('#ffffff', 0, .72, { map: papel }), cx, -.04, .2, at); q.rotation.y = Math.PI + rnd(-.22, .22); malla(cil(.192, .03, 40), goma, cx, .64, .2, at); malla(cil(.03, .1, 14), cromo, cx, .68, .2, at); tubo([[cx, .7, .2], [cx * .8, .86, .24], [cx * .35, .9, .16], [0, .95, .02]], .016, i % 2 ? std(COL.blanco, .1, .5) : goma, at, 24); }
    [.28, -.36].forEach(function (y) { malla(caj(B.cart * .43 + .06, .13, .42, .02), std('#aac7c0', 0, .6), 0, y, .2, at); }); tornillo(0, .95, .04, at, .05);

    /* las seis casillas del frente */
    function casilla(n, x, y, rotulos) {
      var m = new T.Group(); m.position.set(x, y, .425); G.add(m); M[n] = { g: m, x: x, y: y };
      var c = lienzo(512, 544, function (a, W, H) { a.fillStyle = hondo; a.fillRect(0, 0, W, H); var g = a.createRadialGradient(W / 2, H * .4, 20, W / 2, H / 2, 360); g.addColorStop(0, 'rgba(60,110,102,.42)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); a.fillStyle = g; a.fillRect(0, 0, W, H); a.fillStyle = '#a5c6bf'; a.textAlign = 'center'; a.textBaseline = 'middle'; if (rotulos) rotulos(a, function (u, v) { return [(u / .94 + .5) * W, (.5 - v / 1) * H]; }); });
      var s = pega(.94, 1, c, 0, 0, .003, m, { transparent: false, metalness: .3, roughness: .6 }); s.receiveShadow = true;
      [[0, .5, 1, .045], [0, -.5, 1, .045]].forEach(function (p) { malla(caj(p[2], p[3], .1, .014), placa, p[0], p[1], .04, m); }); [-.48, .48].forEach(function (u) { malla(caj(.045, 1.04, .1, .014), placa, u, 0, .04, m); });
      return m;
    }
    function piloto(m, x, y, r) { var mt = std('#0c1a18', .1, .25, { emissive: new T.Color('#4dc9b6'), emissiveIntensity: 0 }), a = malla(new T.TorusGeometry((r || .03) * 1.25, .009, 10, 24), cromo, x, y, .012, m); a.castShadow = false; malla(new T.SphereGeometry(r || .03, 18, 12), mt, x, y, .012, m, false); return mt; }
    var X = 1.045, Y = .545, m;
    // reloj
    m = casilla('reloj', 0, Y); malla(caj(.86, .44, .05, .02), goma, 0, .1, .02, m); var rc = lienzo(640, 300, function () {}), rt = textura(T, rc), pant = new T.Mesh(new T.PlaneGeometry(.8, .375), new T.MeshBasicMaterial({ map: rt })); pant.position.set(0, .1, .047); m.add(pant); M.reloj.fallos = []; for (i = 0; i < modo.f; i++) M.reloj.fallos.push(piloto(m, (i - (modo.f - 1) / 2) * .16, -.23, .04)); cinta(.5, .1, 'No tocar', 0, -.38, .008, m, -.03);
    function hora(s, apaga) { var x = rc.getContext('2d'), t = mm(s), c = s <= 30 ? '#f2fffc' : '#5fe0cb'; x.fillStyle = '#020807'; x.fillRect(0, 0, 640, 300); if (!apaga) { x.shadowColor = c; x.shadowBlur = 22; cifra(x, t[0], 96, 58, 108, 184, c, 'rgba(77,201,182,.07)'); cifra(x, t[2], 296, 58, 108, 184, c, 'rgba(77,201,182,.07)'); cifra(x, t[3], 456, 58, 108, 184, c, 'rgba(77,201,182,.07)'); x.fillStyle = c; x.beginPath(); x.arc(250, 112, 12, 0, 7); x.arc(250, 190, 12, 0, 7); x.fill(); x.shadowBlur = 0; } rt.needsUpdate = true; }
    // cables
    var CY = [.27, .125, -.02, -.165, -.31]; m = casilla('cables', -X, Y, function (a, p) { a.font = '900 40px ' + DISP; CY.forEach(function (y, i) { var q = p(-.425, y); a.fillText(i + 1, q[0] + 6, q[1]); }); }); M.cables.luz = piloto(m, .4, .42);
    var ray = textura(T, lienzo(64, 16, function (x) { x.fillStyle = '#e4f3ef'; x.fillRect(0, 0, 64, 16); x.fillStyle = '#0d1212'; x.fillRect(0, 0, 32, 16); })); ray.wrapS = ray.wrapT = T.RepeatWrapping; ray.repeat.set(9, 1); var PL = {}; TONOS.forEach(function (t) { PL[t] = std(COL[t], .02, .36, t === 'rayas' ? { map: ray } : null); });
    [-.345, .345].forEach(function (x) { malla(caj(.09, .74, .08, .015), goma, x, -.02, .03, m); CY.forEach(function (y) { tornillo(x, y, .075, m, .024); }); });
    M.cables.h = CY.map(function (y, i) { var b = rnd(.10, .15), d = rnd(-.025, .025); return tubo([[-.32, y, .07], [-.2, y + d, b], [0, y - .015 - d, b + .02], [.2, y + d, b], [.32, y, .07]], .03, PL[B.cables[i]], m); });
    function corta(M0, k, vert) { // dos trozos que caen, con la punta pelada
      var v = M0.h[k], mat = v.material; v.parent.remove(v); v.geometry.dispose(); [-1, 1].forEach(function (s) { var f = function (a, b, z) { return vert ? [M0.vx[k] + b * .5, s * a, z] : [s * a, CY[k] + b, z]; }, P = [f(vert ? .27 : .32, 0, .07), f(.2, .005, .13), f(.11, -.02, .19), f(.065, -.07, .23)]; tubo(P, .03, mat, M0.g, 18); var e = malla(new T.SphereGeometry(.022, 12, 8), cobre, P[3][0], P[3][1], P[3][2], M0.g); e.scale.set(1, 1.3, 1); });
      chispas(M0, vert ? M0.vx[k] : 0, vert ? 0 : CY[k]);
    }
    // clave
    var KX = [-.25, 0, .25], KY = [.075, -.065, -.205, -.345], KT = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK']; m = casilla('clave', X, Y); M.clave.luz = piloto(m, .4, .42); malla(caj(.74, .23, .05, .015), goma, -.04, .29, .02, m); var kc = lienzo(512, 144, function () {}), kt = textura(T, kc), kp = new T.Mesh(new T.PlaneGeometry(.69, .18), new T.MeshBasicMaterial({ map: kt })); kp.position.set(-.04, .29, .047); m.add(kp);
    M.clave.h = KT.map(function (t, i) { var g = new T.Group(); g.position.set(KX[i % 3], KY[Math.floor(i / 3)], .03); m.add(g); malla(caj(.225, .12, .06, .018), std(t === 'OK' ? '#2a7f72' : '#27312f', .1, .5), 0, 0, 0, g); pega(.2, .1, lienzo(200, 100, function (x) { x.fillStyle = '#e6f7f3'; x.font = '900 82px ' + DISP; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t === 'C' ? 'C' : t, 100, 55); }), 0, 0, .0315, g); return g; });
    function escribe(t, estado) { var x = kc.getContext('2d'); x.fillStyle = '#020807'; x.fillRect(0, 0, 512, 144); x.shadowColor = '#5fe0cb'; x.shadowBlur = 14; for (var i = 0; i < 4; i++) cifra(x, t[i] || (estado === 'bien' ? ' ' : '-'), 66 + i * 104, 26, 62, 92, t[i] ? estado === 'mal' ? '#6f8f89' : '#5fe0cb' : 'rgba(95,224,203,.35)', 'rgba(77,201,182,.06)'); x.shadowBlur = 0; kt.needsUpdate = true; }
    // onda
    m = casilla('onda', -X, -Y, function (a, p) { a.font = '900 36px ' + DISP; [[-.21, 'Alto'], [.21, 'Ancho']].forEach(function (q) { var r = p(q[0], -.448); a.fillText(q[1], r[0], r[1]); }); }); M.onda.luz = piloto(m, .4, .42); malla(caj(.84, .54, .05, .03), goma, 0, .1, .02, m); var oc = lienzo(640, 400, function () {}), ot = textura(T, oc), op = new T.Mesh(new T.PlaneGeometry(.78, .4875), new T.MeshBasicMaterial({ map: ot })); op.position.set(0, .1, .047); m.add(op);
    M.onda.kx = [-.21, .21]; M.onda.h = M.onda.kx.map(function (x) { var g = new T.Group(); g.position.set(x, -.285, .03); m.add(g); var c = malla(cil(.1, .09, 40), std('#3d504c', .5, .4), 0, 0, .03, g); c.rotation.x = Math.PI / 2; for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283, e = malla(new T.BoxGeometry(.012, .012, .085), goma, Math.cos(a) * .1, Math.sin(a) * .1, .03, g); e.rotation.z = a; } malla(cil(.075, .012, 40), cromo, 0, 0, .078, g).rotation.x = Math.PI / 2; malla(new T.BoxGeometry(.014, .05, .008), std('#0a2320', 0, .5, { emissive: new T.Color('#dcfaf4'), emissiveIntensity: .85 }), 0, .04, .086, g, false); return g; });
    function onda(mia, t, ok) { // la suya de puntos, la tuya encima
      var x = oc.getContext('2d'); x.fillStyle = '#03100e'; x.fillRect(0, 0, 640, 400); x.strokeStyle = 'rgba(77,201,182,.13)'; x.lineWidth = 1.5; for (var i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 80, 0); x.lineTo(i * 80, 400); x.stroke(); } for (i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 80); x.lineTo(640, i * 80); x.stroke(); }
      function linea(q, f) { var A = 34 + q.a * 34, F = 1 + q.f * .6; x.beginPath(); for (var i = 0; i <= 640; i += 4) { var y = 200 - A * Math.sin(i / 640 * 6.283 * F + f); if (i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke(); }
      var f = calmo ? 0 : t * 1.1; x.lineCap = 'round'; x.setLineDash([1, 17]); x.lineWidth = 9; x.strokeStyle = 'rgba(222,240,236,.8)'; linea(B.onda, f); x.setLineDash([]); x.lineWidth = 6; x.strokeStyle = ok ? '#eafffa' : '#4dc9b6'; x.shadowColor = '#4dc9b6'; x.shadowBlur = 16; linea(mia, f); x.shadowBlur = 0; ot.needsUpdate = true;
    }
    // luces
    m = casilla('luces', X, -Y); M.luces.luz = piloto(m, .4, .42); M.luces.p = [[-.2, .17], [.2, .17], [-.2, -.24], [.2, -.24]];
    M.luces.h = M.luces.p.map(function (p, i) {
      var c = function (fondo, trazo) { return lienzo(256, 256, function (x) { x.fillStyle = fondo; x.fillRect(0, 0, 256, 256); x.strokeStyle = trazo; x.lineWidth = 22; x.lineJoin = x.lineCap = 'round'; x.beginPath(); if (i === 0) { x.moveTo(128, 66); x.lineTo(194, 182); x.lineTo(62, 182); x.closePath(); } else if (i === 1) x.arc(128, 128, 62, 0, 7); else if (i === 2) x.rect(70, 70, 116, 116); else { x.moveTo(76, 76); x.lineTo(180, 180); x.moveTo(180, 76); x.lineTo(76, 180); } x.stroke(); }); };
      var g = new T.Group(); g.position.set(p[0], p[1], .03); m.add(g); malla(caj(.37, .37, .05, .03), goma, 0, 0, -.012, g); var mt = std('#1d3532', .05, .3, { emissive: new T.Color('#ffffff'), emissiveMap: textura(T, c('#0f6d5f', '#eafffa')), emissiveIntensity: .16 }); malla(caj(.32, .32, .07, .035), std('#17302c', .05, .35), 0, 0, .02, g); var f = malla(new T.PlaneGeometry(.29, .29), mt, 0, 0, .0565, g, false); f.receiveShadow = true; return { g: g, m: mt };
    });
    // final: dos cables bajo una tapa de cristal que se levanta sola
    m = casilla('final', 0, -Y); M.final.luz = piloto(m, .4, .42); M.final.vx = [-.17, .17]; [.32, -.32].forEach(function (y) { malla(caj(.6, .09, .08, .015), goma, 0, y, .03, m); M.final.vx.forEach(function (x) { tornillo(x, y, .075, m, .026); }); });
    M.final.h = ['blanco', 'negro'].map(function (t, i) { var x = M.final.vx[i], s = i ? 1 : -1; return tubo([[x, .3, .07], [x + s * .02, .2, .13], [x - s * .02, 0, .15], [x + s * .02, -.2, .13], [x, -.3, .07]], .034, t === 'negro' ? std('#1c2524', .05, .3) : PL.blanco, m); });
    var tapa = new T.Group(); tapa.position.set(0, .47, .13); m.add(tapa); malla(new T.PlaneGeometry(.88, .92), new T.MeshStandardMaterial({ color: '#9fe8da', metalness: .1, roughness: .06, transparent: true, opacity: .2, side: T.DoubleSide }), 0, -.47, .1, tapa, false); [[0, -.02, .92, .05], [0, -.92, .92, .05]].forEach(function (p) { malla(caj(p[2], p[3], .05, .012), cromo, p[0], p[1], .1, tapa); }); [-.44, .44].forEach(function (x) { malla(caj(.05, .92, .05, .012), cromo, x, -.47, .1, tapa); }); cinta(.62, .13, 'Esto, al final', 0, -.47, .108, tapa, .09);

    // sombra en el suelo
    var suelo = new T.Mesh(new T.PlaneGeometry(6, 2.2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: textura(T, lienzo(256, 128, function (x) { var g = x.createRadialGradient(128, 64, 4, 128, 64, 126); g.addColorStop(0, 'rgba(0,3,3,.85)'); g.addColorStop(1, 'rgba(0,3,3,0)'); x.setTransform(1, 0, 0, .5, 0, 32); x.fillStyle = g; x.fillRect(0, -64, 256, 256); })) })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -1.5; S.add(suelo);

    /* chispas, y la explosión: trozos, onda y humo */
    var bola = textura(T, lienzo(64, 64, function (x) { var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(160,245,228,.8)'); g.addColorStop(1, 'rgba(20,110,96,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); })), P = [], ex = null;
    function chispas(M0, x, y) { if (calmo) return; for (var i = 0; i < 14; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: bola, blending: T.AdditiveBlending, transparent: true, depthWrite: false })), z = rnd(.02, .05); s.scale.set(z, z, 1); s.position.set(M0.x + x, M0.y + y, .62); G.add(s); P.push({ s: s, v: [rnd(-1, 1), rnd(-.4, 1.4), rnd(.2, 1.2)], t: 0, d: rnd(.3, .7), p: G }); } }
    function estalla() {
      G.visible = suelo.visible = false; var n = movil ? 70 : 130, g = new T.BoxGeometry(1, 1, 1), I = new T.InstancedMesh(g, caja, n), L = [], o = new T.Object3D(); I.frustumCulled = false; S.add(I);
      for (var i = 0; i < n; i++) { var a = [rnd(-1.6, 1.6), rnd(-1.1, 1.1), rnd(-.4, .4)], l = rnd(1.6, 4.6) / Math.max(.6, Math.hypot(a[0], a[1], a[2])); L.push({ p: a, v: [a[0] * l + rnd(-.6, .6), a[1] * l + rnd(.2, 1.4), rnd(-1, 5.4)], r: [rnd(0, 6), rnd(0, 6), rnd(-5, 5), rnd(-5, 5)], e: [rnd(.05, .36), rnd(.04, .26), rnd(.02, .07)] }); }
      var hu = [], hm = textura(T, lienzo(128, 128, function (x) { for (var i = 0; i < 26; i++) { var X = rnd(34, 94), Y = rnd(34, 94), r = rnd(12, 34), g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(190,232,222,.16)'); g.addColorStop(1, 'rgba(120,190,176,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } }));
      for (i = 0; i < 26; i++) { var fuego = i < 12, s = new T.Sprite(new T.SpriteMaterial({ map: fuego ? bola : hm, transparent: true, depthWrite: false, rotation: rnd(0, 6), blending: fuego ? T.AdditiveBlending : 1, color: fuego ? '#c9fff3' : '#4f7c73' })); S.add(s); hu.push({ s: s, f: fuego, v: [rnd(-1, 1), rnd(-.5, 1), rnd(-.3, .8)], e: rnd(.8, 1.7), g: rnd(-.5, .5) }); }
      var an = new T.Mesh(new T.RingGeometry(.86, 1, 72), new T.MeshBasicMaterial({ color: '#bff2e8', transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); an.rotation.set(-1.15, .25, 0); S.add(an);
      ex = function (t) { // al principio todo sale disparado; enseguida el tiempo se frena
        var q = .55 * (1 - Math.exp(-t * 5)) + t * .26; L.forEach(function (l, i) { o.position.set(l.p[0] + l.v[0] * q, l.p[1] + l.v[1] * q - 1.3 * q * q, l.p[2] + l.v[2] * q); o.rotation.set(l.r[0] + l.r[2] * q, l.r[1] + l.r[3] * q, 0); o.scale.set(l.e[0], l.e[1], l.e[2]); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true;
        hu.forEach(function (h) { var z = h.e * (h.f ? .8 + q * 3.2 : 1 + q * 3); h.s.scale.set(z, z, 1); h.s.position.set(h.v[0] * q * 2, h.v[1] * q * 2, h.v[2] * q); h.s.material.rotation += h.g * .004; h.s.material.opacity = h.f ? Math.max(0, 1 - t * 1.5) : Math.min(1, t * 4) * Math.max(0, 1 - t / 3.4); }); an.scale.setScalar(.4 + q * 6.5); an.material.opacity = Math.max(0, .9 - t * 1.1);
      };
    }

    /* cámara */
    var W = 0, H = 0, pr = 0, antes = '', tope = Math.min(devicePixelRatio || 1, 2), lentos = 0, c = { x: 0, y: 0, d: 14, rx: .1, ry: -.7 }, o = { x: 0, y: 0, rx: .12, ry: -.32, foco: null }, tiembla = 0, tapaQ = 0, tapaO = 0, t0 = 0;
    function lejos(w, h) { var t = Math.tan(cam.fov * Math.PI / 360); return Math.max(h / 2 / t, w / 2 / t / cam.aspect); }
    return {
      M: M, o: o, hora: hora, escribe: escribe, onda: onda, corta: corta, estalla: estalla, tiembla: function (n) { if (!calmo) tiembla = n; }, abre: function () { tapaO = 1; }, abierta: function () { return tapaQ > .8; }, tecla: function (i) { M.clave.h[i].position.z = .012; }, rueda: function (i, g) { M.onda.h[i].rotation.z += (g - M.onda.h[i].rotation.z) * .3; }, chispas: chispas,
      pinta: function (now, dt, hueco) { // el lienzo ocupa toda la ventana; la bomba se centra en el hueco que dejan el reloj, los botones y las notas
        var w = cv.clientWidth, h = cv.clientHeight, a = hueco || [0, 0, w, h], clave = a.join(); if (!w || !h) return; if (dt > .045) lentos++; else lentos = Math.max(0, lentos - .5); if (lentos > 24 && tope > .8) { tope *= .75; lentos = 0; } if (w !== W || h !== H || pr !== tope || clave !== antes) { W = w; H = h; pr = tope; antes = clave; R.setPixelRatio(pr); R.setSize(W, H, false); cam.aspect = a[2] / a[3]; cam.setViewOffset(a[2], a[3], -a[0], -a[1], W, H); }
        var f = o.foco && M[o.foco], k = 1 - Math.exp(-dt * (f ? 7 : 6)), d = f ? lejos(1.1, 1.12) + .5 : lejos(3.75, 3) + .5, bal = calmo || f ? 0 : Math.sin(now * .0006) * .035;
        c.x += ((f ? f.x : 0) - c.x) * k; c.y += ((f ? f.y : .1) - c.y) * k; c.d += (d - c.d) * k; c.rx += (o.rx - c.rx) * k * 1.4; c.ry += (o.ry + bal - c.ry) * k * 1.4; tiembla *= Math.exp(-dt * 6); G.rotation.set(c.rx, c.ry, 0); G.position.set((Math.random() - .5) * tiembla * .12, (Math.random() - .5) * tiembla * .12, 0); cam.position.set(c.x, c.y, c.d); suelo.rotation.z = c.ry;
        tapaQ += (tapaO - tapaQ) * (1 - Math.exp(-dt * 3.4)); tapa.rotation.x = -2.35 * tapaQ; M.clave.h.forEach(function (t) { t.position.z += (.03 - t.position.z) * Math.min(1, dt * 12); }); M.luces.h.forEach(function (l) { l.g.position.z += (.03 - l.g.position.z) * Math.min(1, dt * 12); });
        for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.t += dt; if (p.t > p.d) { p.p.remove(p.s); p.s.material.dispose(); P.splice(i, 1); continue; } p.v[1] -= 3.4 * dt; p.s.position.x += p.v[0] * dt; p.s.position.y += p.v[1] * dt; p.s.position.z += p.v[2] * dt; p.s.material.opacity = 1 - p.t / p.d; }
        if (ex) { t0 += dt; ex(t0); } R.render(S, cam);
      },
      // dónde se ha tocado: la casilla y el punto dentro de ella
      punto: function (px, py) { var r = new T.Raycaster(), v = new T.Vector2(px / W * 2 - 1, 1 - py / H * 2), mejor = null; G.updateMatrixWorld(true); cam.updateMatrixWorld(); r.setFromCamera(v, cam); var q = G.worldToLocal(r.ray.origin.clone()), e = G.worldToLocal(r.ray.origin.clone().add(r.ray.direction)).sub(q); if (e.z >= -.05) return null; var t = (.5 - q.z) / e.z, x = q.x + e.x * t, y = q.y + e.y * t; for (var k in M) if (Math.abs(x - M[k].x) < .52 && Math.abs(y - M[k].y) < .54) mejor = { n: k, x: x - M[k].x, y: y - M[k].y }; return mejor; },
      pantalla: function (n, x, y) { G.updateMatrixWorld(true); var v = new V(M[n].x + x, M[n].y + y, .5).applyMatrix4(G.matrixWorld).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
      fin: function () { S.traverse(function (e) { if (e.geometry) e.geometry.dispose(); [].concat(e.material || []).forEach(function (m) { ['map', 'emissiveMap', 'roughnessMap'].forEach(function (k) { if (m[k]) m[k].dispose(); }); m.dispose(); }); }); if (S.environment) S.environment.dispose(); R.dispose(); R.forceContextLoss(); }
    };
  }

  /* ---------- el juego ---------- */
  function bomba() {
    var o = J.abre('vg bm', 'La bomba de Emilio'), d = o.d, crea = J.crea, fase = '', B = null, N = null, Q = null, modo = NORMAL, tm = [], resta = 0, fallos = 0, hechas = {}, foco = 'bomba', tic = 0, reloj = 0, clave = '', mia = null, casa = 0, ronda = 0, va = 0, toca = false, luzT = 0, ya = 0, motivo = '', dicho = 0;
    var mesa = crea('div', 'bm-m', '<canvas aria-label="La bomba. Arrastra para girarla"></canvas><div class="bm-e"><div class="bm-h"><p class="bm-t" aria-label="Tiempo">4:00</p><p class="bm-f"></p></div><p class="bm-v" aria-live="polite"></p><div class="bm-g"><button type="button" data-g="1" aria-label="Girar a la izquierda"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><button type="button" data-g="-1" aria-label="Girar a la derecha"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M16 5l4 4-4 4M20 9H10a6 6 0 0 0 0 12h3" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div></div><div class="bm-n"><div class="bm-ta" role="tablist" aria-label="Notas de Emilio">' + ['bomba'].concat(PARTES).map(function (k) { return '<button type="button" role="tab" data-k="' + k + '">' + NOMBRE[k] + '</button>'; }).join('') + '</div><div class="bm-p" role="tabpanel"></div></div><i class="bm-fl" aria-hidden="true"></i>');
    var caja = mesa.querySelector('.bm-e'), cv = mesa.querySelector('canvas'), hora = mesa.querySelector('.bm-t'), fl = mesa.querySelector('.bm-f'), voz = mesa.querySelector('.bm-v'), hoja = mesa.querySelector('.bm-p'), TB = [].slice.call(mesa.querySelectorAll('.bm-ta button'));
    d.insertBefore(mesa, o.tx); o.figura('emilio'); suena('sala'); trae3D().catch(function () {});
    function luego(f, ms) { tm.push(setTimeout(f, ms)); } function limpia() { tm.forEach(clearTimeout); tm = []; } function estado(c) { d.className = 'jg vg bm on ' + c; }
    function suelta() { if (Q) { Q.fin(); Q = null; var c = cv.cloneNode(); cv.parentNode.replaceChild(c, cv); cv = c; } } // el lienzo se cambia por otro: el de antes ya no sirve para otra bomba
    o.alCerrar = function () { limpia(); suelta(); };

    function empieza(m) {
      limpia(); modo = m; o.tx.innerHTML = ''; if (o.quita) o.quita(); if (o.fig) { o.fig.fin(); o.fig = null; } suelta(); estado('guarda'); fase = 'espera'; if (document.activeElement) document.activeElement.blur(); var quita = window.JJCarga ? JJCarga(caja, '84px') : function () {}, L = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 60px "Big Shoulders Display"'), document.fonts.load('500 40px "Inter Tight"')]).catch(function () {}) : null;
      hoja.innerHTML = ''; hora.textContent = mm(m.s); hora.classList.remove('poco'); mesa.classList.remove('negro', 'fl'); TB.forEach(function (b) { b.classList.remove('ok', 'on'); b.setAttribute('aria-selected', 'false'); }); voz.className = 'bm-v';
      Promise.all([trae3D(), L]).then(function () {
        if (!o.vivo) return; B = sortea(); B.pistas.forEach(function (p) { if (p[1] === 'f') p[1] = m.f; }); N = notas(B, m); Q = monta(T3, cv, B, m); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (Q && fase) sinluz(); });
        quita(); resta = m.s; fallos = 0; hechas = {}; clave = ''; mia = { a: B.mia.a, f: B.mia.f }; casa = 0; ronda = 0; va = 0; toca = false; ya = 0; motivo = ''; dicho = 0; tic = Math.ceil(resta); Q.hora(resta); Q.escribe(''); pilotos(); ve('bomba', true); suena('tapa'); di(m === PRISA ? 'Esta la he hecho con prisa. Se nota.' : 'Tú léelo todo antes. Yo no lo hice.', 4600); fase = 'juega';
      }).catch(function (e) { quita(); if (window.console) console.warn(e); if (o.vivo) sinluz(); });
    }
    function sinluz() { fase = ''; limpia(); suelta(); estado('fn'); var p = J.pon(o, '<h2>No se puede <em>montar</em></h2><p>Tu navegador no ha podido cargar la bomba en 3D. Comprueba la conexión y vuelve a intentarlo.</p><div class="mg-bo"><button type="button" class="mg-1">Reintentar</button></div>'); p.querySelector('button').addEventListener('click', function () { empieza(modo); }); }
    function di(t, ms) { voz.textContent = t; voz.className = 'bm-v on'; clearTimeout(di.t); if (ms) di.t = setTimeout(function () { voz.classList.remove('on'); }, ms); }
    function pilotos() { var h = ''; for (var i = 0; i < modo.f; i++) { h += '<i' + (i < fallos ? ' class="on"' : '') + '></i>'; Q.M.reloj.fallos[i].emissive.set(i < fallos ? '#eafffa' : '#4dc9b6'); Q.M.reloj.fallos[i].emissiveIntensity = i < fallos ? 2.6 : 0; } fl.innerHTML = h; fl.setAttribute('aria-label', 'Fallos: ' + fallos + ' de ' + modo.f); }
    function pinta(k) { TB.forEach(function (b) { var s = b.dataset.k === k; b.classList.toggle('on', s); b.setAttribute('aria-selected', s ? 'true' : 'false'); if (s && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); }); hoja.innerHTML = N[k]; hoja.scrollTop = 0; hoja.classList.remove('va'); void hoja.offsetWidth; hoja.classList.add('va'); }
    function ve(k, callado) { // cámara y notas van juntas
      if (k === 'reloj') k = 'bomba'; if (!callado && k !== foco) suena('ir'); foco = k; pinta(k); Q.o.foco = k === 'bomba' ? null : k; mesa.classList.toggle('cerca', k !== 'bomba'); if (k === 'bomba') { Q.o.rx = .12; if (callado) Q.o.ry = -.32; else Q.o.ry = Math.round(Q.o.ry / 6.2832) * 6.2832 - .32; } else { Q.o.rx = 0; Q.o.ry = Math.round(Q.o.ry / 6.2832) * 6.2832; }
      if (k === 'luces' && !hechas.luces) muestra(900); if (k === 'final' && hechas.tapa) habla(); if (k === 'final' && !hechas.tapa) di('Eso es lo último. Primero, lo demás.', 2600);
    }
    function gira(s) { if (fase !== 'juega') return; if (Q.o.foco) { Q.o.foco = null; mesa.classList.remove('cerca'); foco = 'bomba'; TB.forEach(function (b) { b.classList.toggle('on', b.dataset.k === 'bomba'); }); pinta('bomba'); } var n = Math.round(Q.o.ry / 1.5708) + s; Q.o.rx = .1; Q.o.ry = n * 1.5708 - (n % 4 === 0 ? .32 : 0); suena('ir'); }

    function falla(t) { fallos++; pilotos(); suena('mal'); Q.tiembla(1); if (movil && navigator.vibrate) navigator.vibrate(180); if (fallos >= modo.f) { explota('fallos'); return; } di(t || azar(['Eso no era. Ahora corre más.', 'Uy. Ese ruido es nuevo.', 'A mí también me pasó. Dos veces.', 'Bueno. Quedan dedos.']), 3000); }
    function hecho(k) { hechas[k] = true; Q.M[k].luz.emissiveIntensity = 3; suena('bien'); TB[1 + PARTES.indexOf(k)].classList.add('ok'); var n = PARTES.slice(0, 4).filter(function (p) { return hechas[p]; }).length;
      if (n < 4) { di(azar([['Uno menos.', 'Funciona. Qué raro.', 'Bien. Eso no me lo esperaba.'], ['Vamos por la mitad. Creo.', 'Dos. A esto no había llegado nunca.'], ['Queda uno y el final.', 'Tres. Me estoy emocionando.']][n - 1]), 2800); luego(function () { if (fase === 'juega' && foco === k) ve('bomba'); }, 1100); }
      else { di('Se abre la tapa. Ahora sí.', 2600); luego(function () { if (fase !== 'juega') return; hechas.tapa = true; Q.abre(); suena('tapa'); ve('final'); }, 1300); }
    }

    /* cada parte */
    function cables(i) { if (hechas.cables || !Q.M.cables.h[i] || Q.M.cables.h[i].cortado) return; Q.M.cables.h[i].cortado = true; suena('corta'); Q.corta(Q.M.cables, i); if (i === B.corte) hecho('cables'); else falla(); }
    function teclea(i) {
      if (hechas.clave || fase !== 'juega') return; Q.tecla(i); if (i === 9) { clave = clave.slice(0, -1); suena('tecla', 0); } else if (i === 11) { if (clave.length < 4) { suena('tecla', 0); return; } if (clave === B.pistas.map(function (p) { return p[1]; }).join('')) { Q.escribe(clave, 'bien'); hecho('clave'); return; } Q.escribe(clave, 'mal'); clave = ''; falla('Esa clave es la de mi portal.'); luego(function () { if (Q && !clave) Q.escribe(''); }, 700); return; } else { if (clave.length > 3) return; clave += i === 10 ? '0' : String(i + 1); suena('tecla', i + 1); } Q.escribe(clave);
    }
    function rueda(i, n) { if (hechas.onda) return; var k = i ? 'a' : 'f', t = i ? 5 : 6, v = mia[k] + n; if (Math.abs(n) === 1 && (v < 0 || v >= t)) v = (v + t) % t; if (v === mia[k]) return; mia[k] = v; casa = 0; suena('rueda', v); } // las etiquetas están cambiadas: la de «Alto» mueve el ancho
    function muestra(ms) { // las luces se encienden de una en una, sin prisa
      va++; var yo = va; toca = false; ya = 0; luzT = 0; for (var i = 0; i < ronda + 2; i++) (function (i) { luego(function () { if (va === yo && foco === 'luces' && fase === 'juega') luz(B.sec[i], 430); }, ms + i * 720); })(i); luego(function () { if (va === yo) { toca = true; luzT = 0; } }, ms + (ronda + 2) * 720 - 200);
    }
    function luz(i, ms) { var m = Q.M.luces.h[i].m; m.emissiveIntensity = 1.9; suena('luz', i); clearTimeout(m.tm); m.tm = setTimeout(function () { m.emissiveIntensity = .16; }, ms); }
    function luces(i) {
      if (hechas.luces || !toca) return; Q.M.luces.h[i].g.position.z = .012; luz(i, 260); luzT = 0; var s = B.sec[ya], bien = s === B.cruz[0] ? B.cruz[1] : s === B.cruz[1] ? B.cruz[0] : s; if (i !== bien) { toca = false; va++; falla(); muestra(1500); return; }
      ya++; if (ya < ronda + 2) return; toca = false; if (ronda === 2) { va++; luego(function () { hecho('luces'); }, 320); return; } ronda++; muestra(1100);
    }
    function habla() { if (dicho) return; dicho = 1; B.dice.forEach(function (t, i) { luego(function () { if (fase !== 'juega') return; di(t); suena('tecla', 2 + i % 3); if (i === B.dice.length - 1) dicho = 2; }, 1500 + i * 1750); }); }
    function ultimo(i) { if (!hechas.tapa || !Q.abierta() || fase !== 'juega') return; if (dicho < 2) { di('¡Espera, que no he terminado!'); return; } suena('corta'); Q.corta(Q.M.final, i, true); if (i !== B.fin) { explota('final'); return; } gana(); }

    /* tocar y girar */
    var T0 = null;
    mesa.addEventListener('pointerdown', function (e) { if (e.target !== cv || e.button || !Q || T0) return; e.preventDefault(); var r = cv.getBoundingClientRect(), p = Q.punto(e.clientX - r.left, e.clientY - r.top); T0 = { id: e.pointerId, x: e.clientX, y: e.clientY, X: e.clientX, Y: e.clientY, m: 0, k: -1, ry: Q.o.ry, rx: Q.o.rx, s: 0 }; if (foco === 'onda' && p && p.n === 'onda' && p.y < -.14) { T0.k = p.x > 0 ? 1 : 0; } try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    mesa.addEventListener('pointermove', function (e) {
      if (!T0 || e.pointerId !== T0.id || !Q) return; var dx = e.clientX - T0.X, dy = e.clientY - T0.Y; T0.X = e.clientX; T0.Y = e.clientY; T0.m += Math.abs(dx) + Math.abs(dy); if (T0.m < 9) return;
      if (T0.k >= 0) { T0.s += dx - dy; if (Math.abs(T0.s) > 26) { var k = T0.k ? 'a' : 'f', t = T0.k ? 4 : 5, n = T0.s > 0 ? 1 : -1; if (mia[k] + n >= 0 && mia[k] + n <= t && fase === 'juega') rueda(T0.k, n); T0.s = 0; } return; }
      if (Q.o.foco) { Q.o.ry = Math.max(T0.ry - .5, Math.min(T0.ry + .5, Q.o.ry + dx * .004)); Q.o.rx = Math.max(-.4, Math.min(.4, Q.o.rx + dy * .004)); } else { Q.o.ry += dx * .0085; Q.o.rx = Math.max(-.7, Math.min(.7, Q.o.rx + dy * .006)); }
    });
    ['pointerup', 'pointercancel'].forEach(function (v) { mesa.addEventListener(v, function (e) {
      if (!T0 || e.pointerId !== T0.id) return; var t = T0; T0 = null; if (!Q) return; if (Q.o.foco) { Q.o.ry = t.ry; Q.o.rx = t.rx; } if (v === 'pointercancel' || t.m >= 9 || fase !== 'juega') return; var r = cv.getBoundingClientRect(), p = Q.punto(e.clientX - r.left, e.clientY - r.top);
      if (!p) { if (Q.o.foco) ve('bomba'); return; } if (p.n !== foco) { ve(p.n); return; } var M = Q.M[p.n], cerca = function (P, mx) { var b = -1, m = mx; P.forEach(function (q, i) { var w = Math.max(Math.abs(q[0] - p.x), Math.abs(q[1] - p.y) * (q[2] || 1)); if (w < m) { m = w; b = i; } }); return b; }, i;
      if (p.n === 'cables') { i = cerca([.27, .125, -.02, -.165, -.31].map(function (y) { return [p.x, y]; }), .073); if (i >= 0) cables(i); } else if (p.n === 'clave') { i = cerca([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { return [-.25 + .25 * (k % 3), .075 - .14 * Math.floor(k / 3), 1.7]; }), .125); if (i >= 0) teclea(i); } else if (p.n === 'onda') { if (p.y < -.14) rueda(p.x > 0 ? 1 : 0, 1); } else if (p.n === 'luces') { i = cerca(M.p, .2); if (i >= 0) luces(i); } else if (p.n === 'final') { i = cerca(M.vx.map(function (x) { return [x, p.y]; }), .17); if (i >= 0) ultimo(i); }
    }); });
    mesa.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b || !Q || fase !== 'juega') return; if (b.dataset.g) gira(+b.dataset.g); else if (b.dataset.k) ve(b.dataset.k, false); });
    o.tecla = function (e) { // con teclado: las pestañas llevan a cada parte y los números la manejan
      if (fase !== 'juega' || e.ctrlKey || e.metaKey) return false; var n = /^[0-9]$/.test(e.key) ? +e.key : -1, si = true;
      if (foco === 'cables' && n > 0 && n < 6) cables(n - 1); else if (foco === 'clave' && n >= 0) teclea(n ? n - 1 : 10); else if (foco === 'clave' && e.key === 'Backspace') teclea(9); else if (foco === 'clave' && e.key === 'Enter' && clave.length === 4) teclea(11); else if (foco === 'luces' && n > 0 && n < 5) luces(n - 1); else if (foco === 'final' && (n === 1 || n === 2)) ultimo(n - 1);
      else if (foco === 'onda' && /^Arrow/.test(e.key)) rueda(/Left|Right/.test(e.key) ? 0 : 1, /Right|Up/.test(e.key) ? 1 : -1); else if (foco === 'bomba' && /^Arrow(Left|Right)$/.test(e.key)) gira(e.key === 'ArrowLeft' ? 1 : -1); else si = false; if (si) e.preventDefault(); return si;
    };

    var ant = 0; o.cuadro = function (now) {
      o.ax = Math.sin(now * .0006) * .06; o.lx = Math.sin(now * .0004) * .3; var real = ant ? (now - ant) / 1000 : .016, dt = Math.max(0, Math.min(.1, real)); ant = now; if (!Q || !fase || fase === 'espera') return;
      if (fase === 'juega') {
        resta -= dt * (1 + fallos * .25); reloj += dt; var s = Math.ceil(resta); if (s !== tic) { tic = s; if (resta > 0) { hora.textContent = mm(resta); hora.classList.toggle('poco', s <= 30); Q.hora(resta); suena(s <= 30 && s % 2 === 0 ? 'latido' : 'tic', .35); } } if (resta <= 0) { explota('tiempo'); return; }
        if (foco === 'onda' || !hechas.onda) { var ok = mia.a === B.onda.a && mia.f === B.onda.f; if (foco === 'onda' || reloj < .3) { onda.a += (mia.a - onda.a) * Math.min(1, dt * 12); onda.f += (mia.f - onda.f) * Math.min(1, dt * 12); Q.onda(onda, now / 1000, ok); } if (ok && !hechas.onda) { casa += dt; if (casa > .9) hecho('onda'); } } Q.rueda(0, -.9 - mia.f * .5 + 2.1); Q.rueda(1, -.9 - mia.a * .6 + 2.1);
        if (foco === 'luces' && toca && !hechas.luces) { luzT += dt; if (luzT > 5.5) muestra(200); }
      }
      if (caja.clientWidth !== an[4] || caja.clientHeight !== an[5]) { var s0 = getComputedStyle(caja), ar = parseFloat(s0.paddingTop), ab = parseFloat(s0.paddingBottom); an = [0, ar, caja.clientWidth, caja.clientHeight - ar - ab, caja.clientWidth, caja.clientHeight]; }
      Q.pinta(now, dt, an.slice(0, 4));
    };
    var onda = { a: 2, f: 2 }, an = [];

    /* ---- finales ---- */
    function gana() { fase = 'fin'; limpia(); suena('salvada'); Q.M.final.luz.emissiveIntensity = 3; hora.textContent = mm(resta); di(B.seguro ? 'Te dije que no me hicieras caso.' : 'Lo sabía. Más o menos.'); luego(function () { ve0(); }, 900); luego(function () { mesa.classList.add('negro'); }, 2700); luego(function () { final(true); }, 3400); }
    function ve0() { Q.o.foco = null; mesa.classList.remove('cerca'); Q.o.rx = .12; Q.o.ry = Math.round(Q.o.ry / 6.2832) * 6.2832 - .32; Q.hora(resta, true); }
    function explota(por) { // silencio, un solo fogonazo y todo por los aires, a cámara lenta
      if (fase !== 'juega') return; fase = 'pum'; motivo = por; limpia(); suena('mecha'); voz.classList.remove('on'); Q.o.foco = null; mesa.classList.remove('cerca'); Q.o.ry = Math.round(Q.o.ry / 6.2832) * 6.2832 - .2; hora.textContent = por === 'tiempo' ? '0:00' : mm(resta); Q.hora(por === 'tiempo' ? 0 : resta); if (por === 'final') di('Ah. El otro.');
      luego(function () { if (window.JJMusic && JJMusic.calla) JJMusic.calla(true); suena('estalla'); if (movil && navigator.vibrate) navigator.vibrate(700); if (!calmo) { mesa.classList.add('fl'); Q.estalla(); } else mesa.classList.add('negro'); }, 1000); luego(function () { mesa.classList.add('negro'); }, 3300); luego(function () { if (window.JJMusic && JJMusic.calla) JJMusic.calla(false); final(false); }, 4100);
    }
    function rango(s) { return s >= 130 ? 'Manos de relojero' : s >= 75 ? 'Pulso firme' : s >= 25 ? 'Por los pelos' : 'Por un cable'; }
    function final(bien) {
      fase = ''; clearTimeout(di.t); suelta(); estado('fn' + (bien ? ' vivo' : ' bum')); mesa.classList.remove('fl', 'negro'); o.figura('emilio'); var n = Math.ceil(resta), prisa = modo === PRISA, ll = prisa ? 'jjbomba2' : 'jjbomba', antes = 0; try { antes = +localStorage.getItem(ll) || 0; if (bien && n > antes) localStorage.setItem(ll, n); } catch (e) {}
      var reto = bien && !prisa ? Math.min(n, NORMAL.s - MARCA.lo) : 0, url = location.origin + location.pathname + (reto ? '?bomba=' + reto : ''), re = RETO && reto ? (reto > RETO ? 'Has superado el reto de ' + mm(RETO) + '.' : reto === RETO ? 'Has igualado el reto: ' + mm(RETO) + '.' : 'El reto era ' + mm(RETO) + '. Te han faltado ' + (RETO - reto) + ' s.') : '';
      var q = PARTES.slice(0, 4).filter(function (k) { return hechas[k]; }).length, h = bien ? (prisa ? 'Ni <em>Emilio</em> lo entiende' : 'Bomba <em>desactivada</em>') : 'Ha hecho <em>bum</em>', s = bien ? (prisa ? 'Dice que la próxima la hará con instrucciones. Miente.' : 'Emilio está contento. Y un poco decepcionado.') : motivo === 'tiempo' ? 'Se ha acabado el tiempo. Emilio dice que el reloj iba adelantado.' : motivo === 'final' ? (B.seguro ? 'Dijo «seguro». Estaba en las notas.' : 'Era lo último que dijo. Estaba en las notas.') : 'Demasiados fallos. Emilio lo apunta como prueba superada.';
      var p = J.pon(o, (bien ? '<p class="du-ms">' + mm(n) + '</p><p class="du-ra">' + rango(prisa ? n * 1.6 : n) + (n > antes && antes ? '<span>Nuevo récord</span>' : '') + '</p>' : '') + '<h2>' + h + '</h2><p>' + s + '</p>' + (re ? '<p class="du-re">' + re + '</p>' : '') + '<p class="jg-da">' + (bien ? 'Te sobraba ese tiempo, con <b>' + (fallos === 0 ? 'ningún fallo' : fallos === 1 ? 'un fallo' : fallos + ' fallos') + '</b>.' : 'Partes apagadas: <b>' + q + ' de 4</b>') + '</p><div class="mg-bo"><button type="button" class="mg-1">' + (bien ? 'Otra, con menos tiempo' : 'Otra bomba') + '</button><button type="button" class="jg-c">Compartir</button>' + (reto ? '<button type="button" class="bm-en">Copiar reto</button>' : '') + '<button type="button" class="bm-rc">Récords</button></div>');
      p.querySelector('.mg-1').addEventListener('click', function () { empieza(bien ? PRISA : modo); }); botonR(p); if (reto) p.querySelector('.bm-en').addEventListener('click', function () { J.copia(this, url, d); });
      J.comparte(p.querySelector('.jg-c'), { id: 'emilio', sobre: 'La bomba de Emilio', titulo: [bien ? mm(n) : 'Bum'], frase: bien ? 'He desactivado la bomba y me sobraba ese tiempo. ¿Y a ti?' : 'Me ha explotado en la cara. ¿Tú la desactivas?', filas: [['Partes', q + ' de 4'], ['Fallos', String(fallos)], ['Tiempo', mm(modo.s)]] }, 'bomba-emilio.jpg', (bien ? 'He desactivado la bomba de Emilio y me sobraban ' + mm(n) + '.' : 'La bomba de Emilio me ha explotado en la cara.') + ' ¿Tú la desactivas? ' + url);
    }
    function botonR(p) { var b = p.querySelector('.bm-rc'); conRecords(b); b.addEventListener('click', records); }
    function records() { limpia(); estado('rec'); J.tabla(o, MARCA, function () { empieza(NORMAL); }); }
    (function inicio() {
      var r = 0; try { r = +localStorage.getItem('jjbomba') || 0; } catch (e) {}
      var p = J.pon(o, '<h2>La bomba de <em>Emilio</em></h2>' + (RETO ? '<p class="du-re">Te han retado. Tienen que sobrarte más de <b>' + mm(RETO) + '</b></p>' : '') + '<p>La ha hecho él y ya no se acuerda de cómo se apaga. Por suerte, tomó notas.</p><p>Gírala, ' + (movil ? 'toca' : 'pulsa') + ' cada parte y sigue lo que pone. Tienes cuatro minutos y, al tercer fallo, explota.</p>' + (r ? '<p class="jg-da">Tu récord: te sobraron <b>' + mm(r) + '</b></p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Desactivarla</button><button type="button" class="bm-rc">Récords</button></div>'); botonR(p);
      p.querySelector('.mg-1').addEventListener('click', function () { empieza(NORMAL); });
    })();
    o.prueba = { B: function () { return B; }, Q: function () { return Q; }, ve: ve, cables: cables, teclea: teclea, rueda: rueda, luces: luces, ultimo: ultimo, resta: function (s) { resta = s; }, fase: function () { return fase; }, hecho: hecho, hechas: function () { return hechas; }, toca: function () { return toca; }, explota: explota, final: final, dicho: function () { return dicho; } }; J.bombaAbierta = o;
  }
  J.sorteaBomba = sortea; J.bomba = bomba; J.boton(document.querySelector('#sf-emilio .sf-l'), 'jg-b', 'Desactivar su bomba', bomba); if (RETO) J.llega(bomba);
})();
