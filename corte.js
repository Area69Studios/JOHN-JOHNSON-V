/* El corte de Shima: doce cortes de katana. Se ve una línea, se borra y hay que cortar justo por donde estaba. Se abre desde su ficha en La banda.
   Las cosas se parten de verdad: parte() corta la malla por el plano que ha dibujado el dedo o el ratón y tapa cada mitad con su interior.
   TURNOS dice qué sale, cuánto se ve la línea (ve) y cuánto tiempo hay (hay), en segundos. A Meregildo no se le corta.
   Usa el mismo three.js que la bomba (J.tres, en bomba.js). Todo ocurre en el navegador: solo se envía la marca si la persona pone su apodo. */
(function () {
  var J = window.JJJuegos; if (!J || !J.tres) return;
  var movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, lienzo = J.tres.lienzo, textura = J.tres.textura;
  var DISP = '"Big Shoulders Display", Impact, sans-serif', CORTES = 12, FALLOS = 3, MINIMO = 50; // por debajo de MINIMO cuenta como fallo
  // récords: gana la mayor precisión media. Se guarda lo que falta para el 100 %, en décimas (12,6 % = 126), porque en la base gana la marca más baja
  var MARCA = { db: 'jj5_juegos_v1/corte', lo: 1, hi: 1000, env: 'jjcorteenv', titulo: 'Los más <em>precisos</em>', tuya: 'Tu mejor precisión', falta: 'Llega hasta el último corte y podrás apuntarte.', mio: function () { return +lee('jjcorte') || 0; }, pon: function (t) { try { localStorage.setItem('jjcorte', t); } catch (e) {} }, ve: function (t) { return ((1000 - t) / 10).toFixed(1).replace('.', ',') + ' %'; } };
  var RETO = (function () { var m = /[?&]corte=(\d{1,3})(?:&|$)/.exec(location.search), n = m ? +m[1] : 0; return n >= 1 && n < 1000 ? n : 0; })(); // enlace de reto: ?corte=126 (87,4 %)
  function lee(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function rnd(a, b) { return a + (b - a) * Math.random(); } function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function suave(q) { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); } function sale(q) { q = Math.max(0, Math.min(1, q)); return 1 - Math.pow(1 - q, 3); }

  // d: lo que dice Shima al cortarlo bien
  var TURNOS = [
    { fase: ['Mira', 'Corta por la línea, de un solo tajo.'], c: 'bambu', ve: 99, hay: 9 }, { c: 'estera', ve: 99, hay: 7 }, { c: 'melon', ve: 1.7, hay: 5 },
    { fase: ['Recuerda', 'La línea se borra. Tu mano no.'], c: 'farol', ve: 1.2, hay: 4.4 }, { c: 'cartucho', ve: 1.3, hay: 4.4, d: 'Emilio, recoge tus cosas.' }, { c: 'camara', ve: 1, hay: 4, d: 'Perdón, Tomás.' }, { c: 'bosque', ve: 1, hay: 4.4, dos: true },
    { fase: ['Gira', 'La línea se borra, pero sigue girando con él.'], c: 'melon', ve: 1.3, hay: 4.2, gira: .5 }, { c: 'sombrero', ve: 1.2, hay: 4, gira: .6, d: 'Era de John. Tiene más.' }, { c: 'portatil', ve: 1.1, hay: 4, gira: .7, d: 'Que Yen no se entere.' },
    { fase: ['La última', 'La dispara John.'], c: 'bala', ve: 1.1, hay: 3.5, fin: true }
  ];

  /* ---------- mallas que se pueden partir ---------- */
  // una pieza son varias partes convexas; cada parte, varias superficies {p, n, u, m} (puntos, normales, textura y material) y un interior con el que se tapa el corte
  function monta(T, cv, mereImg) {
    var R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }), S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 80), V = T.Vector3, Geo = Object.getPrototypeOf(T.BoxGeometry), Attr = new T.BoxGeometry(1, 1, 1).attributes.position.constructor, AGUA = -1.95;
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    (function () { // el estudio que se refleja: un ventanal a cada lado y un filo por detrás
      var E = new T.Scene(), p = new T.PMREMGenerator(R); E.background = new T.Color('#090b15');
      [[-5, 2, 3, 1.6, 6, '#fffaef', 9], [5, 2, 1, 1.6, 6, '#fbe6bd', 7], [0, 6, 1, 7, 2, '#faf0dd', 5], [0, 1, -6, 8, 2, '#f4bb60', 4], [0, -4, 4, 7, 2, '#523639', 2], [0, 1, 8, 8, 4, '#5b3d3c', 1.3]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), new T.MeshBasicMaterial({ color: new T.Color(q[5]).multiplyScalar(q[6]), side: T.DoubleSide })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); E.add(m); });
      S.environment = p.fromScene(E, .03).texture; p.dispose();
    })();
    var sol = new T.DirectionalLight('#fafcf5', 1.9); sol.position.set(-3, 5, 6); S.add(sol);

    function std(c, me, ro, mas) { var q = { color: c, metalness: me, roughness: ro }; for (var k in mas) q[k] = mas[k]; return new T.MeshStandardMaterial(q); }
    function pinta(w, h, f, mas) { return std('#ffffff', 0, .6, Object.assign({ map: textura(T, lienzo(w, h, f)) }, mas)); }
    function gira(q) { return function (x, y) { x.beginPath(); for (var i = 0; i <= 90; i++) { var a = i / 90 * 6.2832, r = q(a); x[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.closePath(); }; }
    // interiores: se dibujan en redondo y el borde siempre cae en el borde del corte
    var IN = {
      bambu: pinta(256, 256, function (x) { x.clearRect(0, 0, 256, 256); var g = x.createRadialGradient(128, 128, 84, 128, 128, 128); g.addColorStop(0, '#efe3cb'); g.addColorStop(.75, '#e4cba1'); g.addColorStop(1, '#845139'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 130, 0, 7); x.arc(128, 128, 86, 7, 0, true); x.fill('evenodd'); x.fillStyle = 'rgba(51,40,56,.45)'; for (var i = 0; i < 130; i++) { var a = rnd(0, 6.28), r = rnd(92, 122); x.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.4, 2.4); } }, { alphaTest: .5, side: T.DoubleSide }),
      estera: pinta(512, 512, function (x) { x.fillStyle = '#9b7457'; x.fillRect(0, 0, 512, 512); x.lineCap = 'round'; for (var i = 0; i < 1500; i++) { var a = i * .085, r = i / 1500 * 250; x.fillStyle = i % 2 ? '#f0e5d0' : '#ddc69f'; x.beginPath(); x.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 4.6, 0, 7); x.fill(); } }),
      melon: pinta(512, 512, function (x) { var g = x.createRadialGradient(256, 256, 10, 256, 256, 256); g.addColorStop(0, '#fdfbf1'); g.addColorStop(.62, '#f7e9cd'); g.addColorStop(.86, '#eec98a'); g.addColorStop(.9, '#fcf5e8'); g.addColorStop(.955, '#f7edd9'); g.addColorStop(.965, '#6a4138'); g.addColorStop(1, '#1a1b2e'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 46; i++) { var a = i / 46 * 6.2832 + rnd(-.04, .04), r = 120 + (i % 3) * 30 + rnd(-8, 8); x.save(); x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); x.rotate(a); x.fillStyle = '#111425'; x.beginPath(); x.ellipse(0, 0, 9, 4.6, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-2, -1.4, 3, 1, 0, 0, 7); x.fill(); x.restore(); } }, { roughness: .28 }),
      cera: std('#f7efe0', 0, .5), goma: std('#0d0f16', .1, .7), plomo: std('#b79f83', .9, .38), paja: std('#ece6d6', 0, .8), polvora: pinta(128, 128, function (x) { x.fillStyle = '#302b37'; x.fillRect(0, 0, 128, 128); for (var i = 0; i < 700; i++) { x.fillStyle = azar(['#0c0e1a', '#6d5148', '#bc9870']); x.fillRect(rnd(0, 128), rnd(0, 128), 2, 2); } x.lineWidth = 9; x.strokeStyle = '#e4d3b5'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.stroke(); }),
      bala: pinta(256, 256, function (x) { var g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#a88c71'); g.addColorStop(.78, '#826757'); g.addColorStop(.8, '#fcf6e9'); g.addColorStop(1, '#e2cfaf'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); for (var i = 0; i < 500; i++) { x.fillStyle = 'rgba(248,239,222,' + rnd(.03, .14) + ')'; x.fillRect(rnd(0, 256), rnd(0, 256), rnd(2, 26), 1); } }, { metalness: .5, roughness: .42 }),
      tripas: pinta(256, 256, function (x) { x.fillStyle = '#252132'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#f4bb60'; x.lineWidth = 2; for (var i = 0; i < 34; i++) { var a = rnd(10, 246), b = rnd(10, 246); x.beginPath(); x.moveTo(a, b); x.lineTo(a += rnd(-60, 60), b); x.lineTo(a, b += rnd(-50, 50)); x.stroke(); x.fillStyle = '#f8ebd0'; x.fillRect(a - 3, b - 3, 6, 6); } for (i = 0; i < 9; i++) { x.fillStyle = azar(['#0a0d18', '#b79d7f', '#1c1d29']); x.fillRect(rnd(20, 200), rnd(20, 200), rnd(20, 44), rnd(12, 30)); } }, { roughness: .4 })
    };

    function deGeo(g, m, M) { g = g.index ? g.toNonIndexed() : g; if (M) g.applyMatrix4(M); var a = g.attributes, r = { p: Array.from(a.position.array), n: Array.from(a.normal.array), u: Array.from(a.uv.array), m: m }; g.dispose(); return r; }
    function sitio(x, y, z, rx, ry, rz) { var o = new T.Object3D(); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.updateMatrix(); return o.matrix; }
    // torno: perfil [[radio, alto], …] de abajo arriba. blando: normales suaves
    function torno(P, m, n, blando) {
      var r = { p: [], n: [], u: [], m: m }, L = [0], i, j, N = []; for (i = 1; i < P.length; i++) { L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var d = [P[i][1] - P[i - 1][1], P[i - 1][0] - P[i][0]], l = Math.hypot(d[0], d[1]) || 1; N.push([d[0] / l, d[1] / l]); }
      function nor(i, s) { if (!blando) return N[s]; var a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
      function pon(i, s, k) { var a = k / n * 6.28319, c = Math.cos(a), z = -Math.sin(a), q = nor(i, s); r.p.push(P[i][0] * c, P[i][1], P[i][0] * z); r.n.push(q[0] * c, q[1], q[0] * z); r.u.push(k / n, L[i] / L[L.length - 1]); }
      for (i = 0; i < P.length - 1; i++) for (j = 0; j < n; j++) { if (P[i][0] > 1e-5) { pon(i, i, j); pon(i, i, j + 1); pon(i + 1, i, j); } if (P[i + 1][0] > 1e-5) { pon(i, i, j + 1); pon(i + 1, i, j + 1); pon(i + 1, i, j); } }
      return r;
    }
    function disco(rad, y, arriba, m, n) { var r = { p: [], n: [], u: [], m: m }, s = arriba ? 1 : -1; for (var i = 0; i < n; i++) [[0, 0], arriba ? [i, 1] : [i + 1, 1], arriba ? [i + 1, 1] : [i, 1]].forEach(function (q) { var a = q[0] / n * 6.28319; r.p.push(Math.cos(a) * rad * q[1], y, -Math.sin(a) * rad * q[1]); r.n.push(0, s, 0); r.u.push(.5 + Math.cos(a) * .5 * q[1], .5 + Math.sin(a) * .5 * q[1]); }); return r; }
    function mueve(L, M) { // lleva una parte a su sitio
      var v = new V(), Q = new T.Object3D(); M.decompose(Q.position, Q.quaternion, Q.scale); L.forEach(function (s) { for (var i = 0; i < s.p.length; i += 3) { v.set(s.p[i], s.p[i + 1], s.p[i + 2]).applyMatrix4(M); s.p[i] = v.x; s.p[i + 1] = v.y; s.p[i + 2] = v.z; v.set(s.n[i], s.n[i + 1], s.n[i + 2]).applyQuaternion(Q.quaternion); s.n[i] = v.x; s.n[i + 1] = v.y; s.n[i + 2] = v.z; } }); return L;
    }
    function solido(L, inn, M) { return { s: M ? mueve(L, M) : L, inn: inn }; } // inn nulo: hueco, el corte no se tapa
    function cil(r, h, m, inn, M, n) { return solido([torno([[r, -h / 2], [r, h / 2]], m, n || 32), disco(r, h / 2, true, inn || m, n || 32), disco(r, -h / 2, false, inn || m, n || 32)], inn || m, M); }
    function caja(w, h, d, m, inn, M, r) { return solido([deGeo(r ? new T.RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), m)], inn || m, M); }

    function viste(g, partes) { // de números a mallas, una por material
      while (g.children.length) { var h = g.children[0]; h.geometry.dispose(); g.remove(h); } var P = new Map();
      partes.forEach(function (a) { a.s.forEach(function (s) { if (!s.p.length) return; var l = P.get(s.m); if (!l) P.set(s.m, l = []); l.push(s); }); });
      P.forEach(function (l, m) { var b = new Geo(), n = 0, k; function une(c, t) { n = 0; l.forEach(function (s) { n += s[c].length; }); var a = new Float32Array(n); k = 0; l.forEach(function (s) { a.set(s[c], k); k += s[c].length; }); return new Attr(a, t); } b.setAttribute('position', une('p', 3)); b.setAttribute('normal', une('n', 3)); b.setAttribute('uv', une('u', 2)); g.add(new T.Mesh(b, m)); });
      g.userData.partes = partes; return g;
    }
    function pieza(partes) { return viste(new T.Group(), partes); }

    // corta una superficie por n·x = k. Devuelve los dos lados y apunta en B el borde del corte
    function reparte(s, n, k, B) {
      var A = [{ p: [], n: [], u: [], m: s.m }, { p: [], n: [], u: [], m: s.m }], i, j, p = s.p, q = s.n, u = s.u;
      function mete(o, v) { o.p.push(v[0], v[1], v[2]); o.n.push(v[3], v[4], v[5]); o.u.push(v[6], v[7]); }
      for (i = 0; i < p.length / 3; i += 3) {
        var v = [], d = [], pos = 0; for (j = i; j < i + 3; j++) { v.push([p[j * 3], p[j * 3 + 1], p[j * 3 + 2], q[j * 3], q[j * 3 + 1], q[j * 3 + 2], u[j * 2], u[j * 2 + 1]]); var e = n.x * p[j * 3] + n.y * p[j * 3 + 1] + n.z * p[j * 3 + 2] - k; if (Math.abs(e) < 1e-6) e = 1e-6; d.push(e); if (e > 0) pos++; }
        if (pos === 3 || !pos) { v.forEach(function (w) { mete(A[pos ? 0 : 1], w); }); continue; }
        var solo = d.findIndex(function (e) { return (e > 0) === (pos === 1); }), a = v[solo], b = v[(solo + 1) % 3], c = v[(solo + 2) % 3], da = d[solo], x = corte(a, b, da, d[(solo + 1) % 3]), y = corte(a, c, da, d[(solo + 2) % 3]), L = A[pos === 1 ? 0 : 1], O = A[pos === 1 ? 1 : 0];
        [a, x, y].forEach(function (w) { mete(L, w); }); [x, b, c, x, c, y].forEach(function (w) { mete(O, w); }); B.push(x, y);
      }
      function corte(a, b, da, db) { var t = da / (da - db); return a.map(function (w, i) { return w + (b[i] - w) * t; }); }
      return A;
    }
    function tapa(B, n, m) { // el interior: un abanico desde el centro
      var c = new V(), e = Math.abs(n.y) < .9 ? new V(0, 1, 0) : new V(1, 0, 0), X = new V().crossVectors(e, n).normalize(), Y = new V().crossVectors(n, X), w = new V(), r = { p: [], n: [], u: [], m: m }; B.forEach(function (b) { c.x += b[0] / B.length; c.y += b[1] / B.length; c.z += b[2] / B.length; });
      var L = B.map(function (b) { w.set(b[0], b[1], b[2]).sub(c); return { a: Math.atan2(w.dot(Y), w.dot(X)), b: b }; }).sort(function (a, b) { return a.a - b.a; });
      for (var i = 0; i < L.length; i++) { var a = L[i], z = L[(i + 1) % L.length], da = z.a - a.a; if (Math.abs(da) < 1e-5) continue; r.p.push(c.x, c.y, c.z, a.b[0], a.b[1], a.b[2], z.b[0], z.b[1], z.b[2]); for (var j = 0; j < 3; j++) r.n.push(n.x, n.y, n.z); r.u.push(.5, .5, .5 + Math.cos(a.a) * .5, .5 + Math.sin(a.a) * .5, .5 + Math.cos(z.a) * .5, .5 + Math.sin(z.a) * .5); }
      return r;
    }
    function vuelta(s) { var r = { p: [], n: s.n.map(function (x) { return -x; }), u: [], m: s.m }; for (var i = 0; i < s.p.length / 3; i += 3) [i, i + 2, i + 1].forEach(function (j) { r.p.push(s.p[j * 3], s.p[j * 3 + 1], s.p[j * 3 + 2]); r.u.push(s.u[j * 2], s.u[j * 2 + 1]); }); return r; }
    function parte(g, N, E) { // g: pieza en la escena; plano del mundo de normal N que pasa por E. Devuelve [arriba, abajo] (o la misma si no la toca)
      g.updateMatrixWorld(true); var pos = new V(), qua = g.quaternion.clone(), esc = new V(); g.matrixWorld.decompose(pos, qua, esc); var n = N.clone().applyQuaternion(qua.clone().invert()), k = n.dot(g.worldToLocal(E.clone())), dos = [[], []];
      g.userData.partes.forEach(function (a) { var B = [], C = [[], []]; a.s.forEach(function (s) { reparte(s, n, k, B).forEach(function (r, i) { if (r.p.length) C[i].push(r); }); }); if (B.length > 2 && a.inn) { var t = tapa(B, n, a.inn); C[1].push(t); C[0].push(vuelta(t)); } C.forEach(function (c, i) { if (c.length) dos[i].push({ s: c, inn: a.inn }); }); });
      if (!dos[0].length || !dos[1].length) return null;
      return dos.map(function (P, i) { // cada mitad gira sobre su propio centro
        var c = new V(), m = 0, base = 1e9; P.forEach(function (a) { a.s.forEach(function (s) { for (var j = 0; j < s.p.length; j += 3) { c.x += s.p[j]; c.y += s.p[j + 1]; c.z += s.p[j + 2]; m++; base = Math.min(base, s.p[j + 1]); } }); }); c.multiplyScalar(1 / m);
        P.forEach(function (a) { a.s.forEach(function (s) { for (var j = 0; j < s.p.length; j += 3) { s.p[j] -= c.x; s.p[j + 1] -= c.y; s.p[j + 2] -= c.z; } }); }); var h = pieza(P); h.position.copy(c).applyQuaternion(qua).add(pos); h.quaternion.copy(qua); h.userData.lado = i ? -1 : 1; h.userData.pie = base + (g.userData.alza || 0); h.userData.alza = c.y + (g.userData.alza || 0); return h;
      });
    }

    /* ---------- las cosas ---------- */
    var bola = textura(T, lienzo(64, 64, function (x) { var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(252,240,216,.8)'); g.addColorStop(1, 'rgba(121,73,56,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
    var M = {
      bambu: pinta(256, 512, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d6a86a'); g.addColorStop(.5, '#ac6f3f'); g.addColorStop(1, '#c79156'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (var i = 0; i < 260; i++) { x.fillStyle = 'rgba(' + azar(['27,27,46', '246,233,207']) + ',' + rnd(.03, .16) + ')'; x.fillRect(rnd(0, w), rnd(-60, h), rnd(.6, 2.4), rnd(60, 300)); } }, { roughness: .38 }),
      nudo: std('#e7c78f', 0, .5), hueco: std('#1f1e2f', 0, .9, { side: T.DoubleSide }), cromo: std('#e6dbc6', 1, .2), goma: std('#10121b', .15, .55), acero: std('#5f4d4a', .85, .42),
      estera: pinta(512, 512, function (x) { x.fillStyle = '#d9c29c'; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 128; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '53,41,57,.34' : '254,250,240,.30') + ')'; x.fillRect(i * 4, 0, 2, 512); } for (i = 0; i < 700; i++) { x.fillStyle = 'rgba(37,33,50,' + rnd(.05, .25) + ')'; x.fillRect(Math.floor(rnd(0, 128)) * 4, rnd(0, 512), 3, rnd(8, 60)); } }, { roughness: .85 }),
      melon: pinta(1024, 512, function (x, w, h) { x.fillStyle = '#a6683a'; x.fillRect(0, 0, w, h); for (var i = 0; i < 11; i++) { var X = (i + .5) / 11 * w; x.fillStyle = '#252132'; x.beginPath(); for (var y = 0; y <= h; y += 8) x.lineTo(X - 17 - 9 * Math.sin(y * .07 + i) - rnd(0, 9), y); for (y = h; y >= 0; y -= 8) x.lineTo(X + 17 + 9 * Math.sin(y * .06 + i * 2) + rnd(0, 9), y); x.fill(); } for (i = 0; i < 1500; i++) { x.fillStyle = 'rgba(248,234,208,' + rnd(.03, .16) + ')'; x.fillRect(rnd(0, w), rnd(0, h), rnd(1, 5), rnd(1, 5)); } }, { roughness: .3 }),
      bala: std('#ece0c9', .85, .34), surco: std('#554343', .9, .4), papel: null, llama: new T.MeshBasicMaterial({ color: '#fafcf4' }), paja: pinta(512, 512, function (x) { x.fillStyle = '#e8dcc7'; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 64; i++) for (var j = 0; j < 64; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(71,49,58,.30)' : 'rgba(250,255,253,.35)'; x.fillRect(i * 8, j * 8, (i + j) % 2 ? 7 : 5, 5); } }, { roughness: .85 }), cinta: std('#282233', 0, .7),
      bum: pinta(512, 512, function (x) { x.fillStyle = '#c8a981'; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 80; i++) { x.fillStyle = 'rgba(20,23,41,' + rnd(.03, .12) + ')'; x.fillRect(rnd(0, 512), 0, rnd(1, 5), 512); } x.fillStyle = '#15182b'; x.fillRect(0, 46, 512, 16); x.fillRect(0, 450, 512, 16); x.font = '900 104px ' + DISP; x.textAlign = 'center'; x.fillText('Bum', 128, 294); x.fillText('Bum', 384, 294); }, { roughness: .7 }), cuerda: std('#efe3cb', 0, .85),
      cuero: pinta(256, 256, function (x) { x.fillStyle = '#12141e'; x.fillRect(0, 0, 256, 256); for (var i = 0; i < 5200; i++) { x.fillStyle = 'rgba(' + azar(['0,0,0', '193,153,107']) + ',' + rnd(.05, .22) + ')'; x.fillRect(rnd(0, 256), rnd(0, 256), 2, 2); } }, { roughness: .6 }), lente: std('#15182b', .6, .05, { emissive: new T.Color('#6a4138'), emissiveIntensity: .35 }), visor: std('#f9f1e0', .1, .15, { emissive: new T.Color('#f4bb60'), emissiveIntensity: .25 }),
      pantalla: new T.MeshBasicMaterial({ map: textura(T, lienzo(640, 400, function (x) { x.fillStyle = '#090b16'; x.fillRect(0, 0, 640, 400); x.fillStyle = '#f4bb60'; for (var i = 0; i < 14; i++) for (var X = 30 + (i % 4) * 26; X < 330 + (i * 97) % 220;) { var w = rnd(14, 70); x.globalAlpha = rnd(.35, 1); x.fillRect(X, 30 + i * 25, w, 9); X += w + 12; } x.globalAlpha = 1; })) }), teclas: pinta(640, 400, function (x) { x.fillStyle = '#24242e'; x.fillRect(0, 0, 640, 400); x.fillStyle = '#0b0d15'; for (var i = 0; i < 13; i++) for (var j = 0; j < 5; j++) x.fillRect(34 + i * 44.6, 24 + j * 44, 38, 37); x.fillRect(210, 262, 220, 118); }, { metalness: .4, roughness: .5 })
    };
    M.papel = (function () { var c = lienzo(512, 512, function (x) { var g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#945c39'); g.addColorStop(.5, '#fbf4e6'); g.addColorStop(1, '#945c39'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (var i = 0; i < 700; i++) { x.strokeStyle = 'rgba(255,255,255,' + rnd(.03, .16) + ')'; x.beginPath(); var a = rnd(0, 512), b = rnd(0, 512); x.moveTo(a, b); x.lineTo(a + rnd(-26, 26), b + rnd(-9, 9)); x.stroke(); } x.fillStyle = 'rgba(25,26,45,.34)'; for (i = 1; i < 15; i++) x.fillRect(0, i * 34, 512, 3); x.fillStyle = '#1a1b2e'; x.font = '900 215px ' + DISP; x.textAlign = 'center'; x.fillText('V', 128, 332); x.fillText('V', 384, 332); }), t = textura(T, c); return new T.MeshStandardMaterial({ color: '#c5af90', map: t, emissive: new T.Color('#ffffff'), emissiveMap: t, emissiveIntensity: .72, roughness: .9, side: T.DoubleSide }); })();

    function cana(r, x, y0, y1, z) { // una caña: tubo hueco con nudos
      var L = [solido([torno([[r, y0], [r, y1]], M.bambu, 36), disco(r, y1, true, IN.bambu, 36)], IN.bambu, sitio(x, 0, z)), solido([torno([[r * .68, y0], [r * .68, y1]], M.hueco, 24)], null, sitio(x, 0, z))];
      for (var y = y0 + rnd(.7, 1); y < y1 - .3; y += rnd(1.15, 1.4)) L.push(solido([torno([[r * .99, y - .06], [r * 1.09, y - .012], [r * 1.09, y + .012], [r * .99, y + .06]], M.nudo, 36, true)], null, sitio(x, 0, z))); return L;
    }
    function esfera(r, a, n) { var P = []; for (var i = 0; i <= n; i++) { var f = -Math.PI / 2 + Math.PI * i / n; P.push([Math.max(0, Math.cos(f) * r), Math.sin(f) * r * a]); } P[0][0] = P[n][0] = 0; return P; }
    // cada una: piezas, r (radio útil), base (postura), ang (inclinaciones posibles de la línea, en grados), pie (si está clavada en el agua), color de las virutas
    var COSAS = {
      bambu: function () { return { p: cana(.4, 0, -2.6, 1.75, 0), pie: true, ang: [22, 48], v: '#e4cba1' }; },
      estera: function () { var L = [cil(.52, 3.3, M.estera, IN.estera, sitio(0, -.05, 0), 44)]; [-1.2, -.5, .5, 1.2].forEach(function (y) { L.push(solido([torno([[.52, y - .03], [.55, y], [.52, y + .03]], M.cinta, 40, true)], null)); }); L.push(cil(.07, 1.6, M.acero, null, sitio(0, -2.1, 0), 12)); return { p: L, pie: true, ang: [18, 42], v: '#f0e5d0' }; },
      melon: function () { return { p: [solido([torno(esfera(.92, .94, 26), M.melon, 48, true)], IN.melon), cil(.05, .22, M.cinta, IN.cera, sitio(.02, .93, 0, 0, 0, -.35), 12)], base: [.35, rnd(0, 6), .5], ang: [-70, 70], esc: 1.3, v: '#f7e9cd', jugo: true }; },
      farol: function () { var P = []; for (var i = 0; i <= 28; i++) { var f = i / 28; P.push([.3 + .56 * Math.pow(Math.sin(Math.PI * f), .62) + (i % 2 ? .016 : 0), -.95 + 1.9 * f]); } return { p: [solido([torno(P, M.papel, 44, true)], null), cil(.33, .13, M.goma, null, sitio(0, 1, 0)), cil(.33, .13, M.goma, null, sitio(0, -1, 0)), cil(.13, .62, IN.cera, IN.cera, sitio(0, -.62, 0), 20), solido([torno([[0, -.3], [.055, -.2], [.045, -.1], [0, .06]], M.llama, 14, true)], M.llama)], base: [.12, -.16, 0], ang: [-60, 60], esc: 1.3, v: '#fffaef', luz: true }; },
      cartucho: function () { var L = [cil(.42, 1.7, M.bum, IN.polvora, sitio(0, -.75, 0), 40), cil(.425, .06, M.goma, null, sitio(0, .1, 0), 40)], P = [[0, .12, 0], [.03, .3, .02], [-.03, .48, .03], [.02, .68, 0], [.09, .86, -.02]]; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(cil(.042, l + .03, M.cuerda, IN.polvora, sitio((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])), 10)); } return { p: L, base: [.22, -.3, 0], c: [0, .48], ang: [-24, 24], esc: 1.3, v: '#fbf4e5', mecha: [.09, .9, 0] }; },
      camara: function () { return { p: [caja(1.75, 1.02, .5, M.cuero, IN.tripas, sitio(0, -.05, 0), .06), caja(1.75, .2, .5, M.cromo, IN.plomo, sitio(0, .55, 0), .05), caja(.62, .3, .4, M.cromo, IN.plomo, sitio(0, .76, 0), .05), caja(.3, .15, .02, M.visor, null, sitio(.62, .56, .26), 0), cil(.44, .3, M.goma, IN.plomo, sitio(0, -.06, .38, Math.PI / 2), 40), cil(.38, .26, M.acero, IN.plomo, sitio(0, -.06, .6, Math.PI / 2), 40), solido([torno([[.32, 0], [.2, .07], [0, .1]], M.lente, 32, true), disco(.32, 0, false, M.lente, 32)], M.lente, sitio(0, -.06, .73, Math.PI / 2)), cil(.09, .12, M.cromo, null, sitio(-.6, .7, 0), 20), cil(.14, .09, M.goma, null, sitio(.56, .69, 0), 24)], base: [.2, -.42, .06], ang: [-65, 65], esc: 1.3, v: '#fbe6bd', chispa: true }; },
      bosque: function () { return { p: cana(.25, -.62, -2.6, 1.55, 0).concat(cana(.27, 0, -2.6, 1.8, .1), cana(.24, .62, -2.6, 1.4, -.05)), pie: true, ang: [20, 38], v: '#e4cba1' }; },
      sombrero: function () { return { p: [solido([torno([[1.12, .03], [1.08, 0], [.5, -.03]], M.paja, 48), torno([[.5, .01], [1.08, .04], [1.12, .03]].map(function (q) { return q; }).reverse().reverse(), M.paja, 48), disco(1.08, -.03, false, M.paja, 48), disco(1.1, .05, true, M.paja, 48)], IN.paja), solido([torno([[.56, .02], [.55, .3], [.5, .46], [.36, .56], [0, .6]], M.paja, 44, true), disco(.56, .02, false, IN.paja, 44)], IN.paja), solido([torno([[.575, .04], [.57, .2]], M.cinta, 44)], null)], base: [.62, .3, .08], ang: [-65, 65], esc: 1.3, v: '#ece6d6' }; },
      portatil: function () { return { p: [caja(1.9, .09, 1.24, M.acero, IN.tripas, sitio(0, -.55, .34), .03), solido([deGeo(new T.PlaneGeometry(1.8, 1.14), M.teclas, sitio(0, -.502, .34, -Math.PI / 2))], null), caja(1.9, 1.24, .07, M.acero, IN.tripas, sitio(0, .08, -.42, -.22), .03), solido([deGeo(new T.PlaneGeometry(1.76, 1.1), M.pantalla, sitio(0, .088, -.383, -.22))], null)], base: [.3, -.38, .03], ang: [-65, 65], esc: 1.3, v: '#fbe6bd', chispa: true }; },
      bala: function () { return { p: [solido([disco(.6, -1.15, false, M.bala, 48), torno([[.6, -1.15], [.6, .1], [.57, .42], [.48, .74], [.34, 1.02], [.17, 1.2], [0, 1.26]], M.bala, 48, true)], IN.bala), solido([torno([[.6, -.75], [.63, -.72], [.63, -.62], [.6, -.59]], M.surco, 48)], null), solido([torno([[.6, -.45], [.63, -.42], [.63, -.32], [.6, -.29]], M.surco, 48)], null)], base: [.7, 0, .62], estela: true, ang: [-80, 80], v: '#fffaef', chispa: true, r: .85 }; }
    };
    var mere = null; if (mereImg) { var tm = new T.CanvasTexture(lienzo(1024, 1024, function (x) { x.drawImage(mereImg, 0, 0, 1024, 1024); x.globalCompositeOperation = 'destination-out'; var g = x.createLinearGradient(0, 740, 0, 880); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 740, 1024, 284); })); tm.colorSpace = T.SRGBColorSpace; mere = new T.Mesh(new T.PlaneGeometry(3.7, 3.7), new T.MeshBasicMaterial({ map: tm, transparent: true, toneMapped: false })); }

    /* ---------- el sitio: agua negra, pétalos y ondas ---------- */
    var agua = new T.Mesh(new T.PlaneGeometry(26, 18), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: textura(T, lienzo(256, 256, function (x) { var g = x.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, 'rgba(86,56,57,1)'); g.addColorStop(.2, 'rgba(33,30,48,1)'); g.addColorStop(.5, 'rgba(16,19,34,.96)'); g.addColorStop(1, 'rgba(13,16,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); })) })); agua.rotation.x = -Math.PI / 2; agua.position.set(0, AGUA, 0); agua.renderOrder = -2; S.add(agua);
    var ondas = [], og = new T.RingGeometry(.94, 1, 64), NP = calmo ? 0 : movil ? 16 : 28, pet = NP ? new T.InstancedMesh(new T.PlaneGeometry(.17, .11), std('#f3deb6', 0, .7, { side: T.DoubleSide }), NP) : null, PE = [], ob = new T.Object3D(), i; if (pet) { pet.frustumCulled = false; S.add(pet); for (i = 0; i < NP; i++) PE.push({ x: rnd(-7, 7), y: rnd(-2, 3.6), z: rnd(-8, -1.6), a: rnd(0, 6), b: rnd(0, 6), v: rnd(.25, .6), f: rnd(0, 6) }); }
    function onda(x, z, r) { for (var k = 0; k < 2; k++) { var m = new T.Mesh(og, new T.MeshBasicMaterial({ color: '#fbe6bd', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, AGUA + .01, z); S.add(m); ondas.push({ m: m, t: -k * .22, r: r }); } }
    var chis = [], sueltas = [], O = null;
    function virutas(q, A, B, N) { // saltan a lo largo del corte
      if (calmo) return; for (var i = 0; i < (movil ? 16 : 26); i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: bola, color: q.v, transparent: true, depthWrite: false, blending: q.chispa ? T.AdditiveBlending : 1 })), z = q.chispa ? rnd(.03, .09) : rnd(.03, .08), l = Math.random() < .5 ? 1 : -1; s.scale.set(z * (q.jugo ? 1.4 : 1), z, 1); s.position.copy(A).lerp(B, rnd(.12, .88)); s.position.z += rnd(-.1, .5); S.add(s); chis.push({ s: s, v: N.clone().multiplyScalar(l * rnd(.4, 3)).add(new V(rnd(-.7, .7), rnd(-.2, 1.8), rnd(-.4, 1.4))), t: 0, d: rnd(.4, 1) }); }
    }

    var W = 0, H = 0, tope = Math.min(devicePixelRatio || 1, 2), pr = 0, lentos = 0, tiembla = 0, D = 8, mechaS = null;
    function ve3(v) { var p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
    function rayo(x, y) { return new V(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position).normalize(); }
    function quita(g) { S.remove(g); g.traverse(function (e) { if (e.geometry) e.geometry.dispose(); }); }
    var api = {
      nueva: function (n, gz) { // saca una cosa: todavía entera
        if (n === 'mere') { O = { mere: true, g: new T.Group(), ang: [-20, 20], c: [0, .3], r: 1.1 }; O.g.add(mere); S.add(O.g); return O; }
        var q = COSAS[n](), g = new T.Group(), h; if (q.esc) { q.p.forEach(function (a) { mueve(a.s, ob.matrix.makeScale(q.esc, q.esc, q.esc)); }); ['c', 'mecha'].forEach(function (k) { if (q[k]) q[k] = q[k].map(function (v) { return v * q.esc; }); }); } h = pieza(q.p); if (q.base) h.rotation.set(q.base[0], q.base[1], q.base[2]); g.add(h); S.add(g); O = q; O.g = g; O.h = [h]; O.n = n; O.c = q.c || [0, 0]; O.r = q.r || (q.pie ? 1.05 : 1.2); O.giro = gz || 0; O.p = null;
        if (q.estela && !calmo) for (var k = 1; k < 7; k++) { var w = new T.Mesh(og, new T.MeshBasicMaterial({ color: '#fbe6bd', transparent: true, opacity: .34 - k * .045, depthWrite: false })); w.scale.setScalar(.55 + k * .34); w.position.z = -k * 1.5; g.add(w); } // el aire que aparta la bala
        if (q.mecha) { mechaS = new T.Sprite(new T.SpriteMaterial({ map: bola, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); mechaS.position.set(q.mecha[0], q.mecha[1], .1); g.add(mechaS); } return O;
      },
      pon: function (x, y, z, rz) { O.g.position.set(x, y, z); O.g.rotation.z = rz; },
      centro: function () { O.g.updateMatrixWorld(true); var c = O.g.localToWorld(new V(O.c[0], O.c[1], 0)), p = ve3(c), q = ve3(c.clone().add(new V(O.r, 0, 0))); return { x: p[0], y: p[1], r: Math.abs(q[0] - p[0]), g: O.g.rotation.z }; },
      corta: function (a, b, ultimo) { // por la recta de pantalla a-b
        var E = cam.position.clone(), d1 = rayo(a[0], a[1]), d2 = rayo(b[0], b[1]), N = new V().crossVectors(d2, d1).normalize(), z = cam.position.z - O.g.position.z, A = E.clone().add(d1.clone().multiplyScalar(z / -d1.z)), B = E.clone().add(d2.clone().multiplyScalar(z / -d2.z)), nue = [], algo = false, ojo = new V(0, 0, 1); if (N.y < 0) N.negate();
        O.h.forEach(function (h) { var r = parte(h, N, E); if (!r) { h.updateMatrixWorld(true); var p = new V(), u = h.quaternion.clone(), s = new V(); h.matrixWorld.decompose(p, u, s); S.add(h); h.position.copy(p); h.quaternion.copy(u); h.userData.lado = h.userData.lado || (p.clone().sub(E).dot(N) > 0 ? 1 : -1); nue.push(h); return; } algo = true; if (h.parent) h.parent.remove(h); quita(h); r.forEach(function (x) { S.add(x); x.position.addScaledVector(N, x.userData.lado * .02); nue.push(x); }); });
        O.h = nue; O.junto = !ultimo; virutas(O, A, B, N); if (mechaS) { mechaS.parent.remove(mechaS); mechaS = null; } if (O.luz) M.papel.emissiveIntensity = .12;
        nue.forEach(function (h) { // las mitades se abren hacia ti para que se vea el corte
          var l = h.userData.lado, fijo = O.pie && h.userData.pie < -1.5, f = O.n === 'bala'; h.userData.fijo = fijo; h.userData.v = fijo ? new V() : N.clone().multiplyScalar(l * (f ? 1.5 : O.pie ? .35 : .85)).add(O.pie ? new V((N.x > 0 ? 1 : -1) * .75, 0, .25) : new V(0, f ? 0 : .5, f ? 3.2 : 0)); h.userData.w = fijo ? new V() : new V().crossVectors(N.clone().multiplyScalar(-l), ojo).multiplyScalar(rnd(.95, 1.3) * (f ? .8 : 1)).add(new V(rnd(-.2, .2), rnd(-.2, .2), rnd(-.3, .3))); });
        if (ultimo) { nue.forEach(function (h) { h.userData.t = 0; sueltas.push(h); }); S.remove(O.g); }
        if (!calmo) tiembla = 1; return algo;
      },
      fuera: function () { if (!O) return; if (mechaS) { mechaS.parent.remove(mechaS); mechaS = null; } if (O.mere) O.g.remove(mere); else if (O.h) O.h.forEach(function (h) { if (sueltas.indexOf(h) < 0) quita(h); }); S.remove(O.g); O = null; },
      hunde: function () { sueltas.forEach(function (h) { h.userData.hunde = true; }); }, enciende: function () { M.papel.emissiveIntensity = .72; }, onda: function (x, r) { onda(x, 0, r); }, tiembla: function (n) { if (!calmo) tiembla = n; }, sueltas: sueltas, AGUA: AGUA, cosa: function () { return O; },
      pinta: function (now, dt, real) { // dt: tiempo del juego (a cámara lenta tras cada corte); real: el del reloj
        var w = cv.clientWidth, h = cv.clientHeight, i; if (!w || !h) return; if (real > .045) lentos++; else lentos = Math.max(0, lentos - .5); if (lentos > 24 && tope > .8) { tope *= .75; lentos = 0; }
        if (w !== W || h !== H || pr !== tope) { W = w; H = h; pr = tope; R.setPixelRatio(pr); R.setSize(W, H, false); cam.aspect = W / H; var t = Math.tan(cam.fov * Math.PI / 360); D = Math.max(2.35 / t, 1.95 / t / cam.aspect); if (H > W) cam.setViewOffset(W, H, 0, H * .06, W, H); else cam.clearViewOffset(); }
        tiembla *= Math.exp(-real * 9); cam.position.set((Math.random() - .5) * tiembla * .09, .25 + (Math.random() - .5) * tiembla * .09, D); cam.lookAt(0, 0, -2); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        for (i = sueltas.length - 1; i >= 0; i--) { var p = sueltas[i], u = p.userData; u.t += dt; if (u.fijo) { if (u.hunde) { p.position.y -= real * 5; if (p.position.y < -7) { quita(p); sueltas.splice(i, 1); } } continue; }
          if (!(O && O.n === 'bala')) u.v.y -= 5.6 * dt; p.position.addScaledVector(u.v, dt); var a = u.w.length() * dt; if (a) { p.quaternion.premultiply(ob.quaternion.clone().setFromAxisAngle(u.w.clone().normalize(), a)); } if (!u.agua && p.position.y < AGUA) { u.agua = 1; onda(p.position.x, p.position.z, rnd(.9, 1.4)); suena('gota'); } if (p.position.y < AGUA - 3 || p.position.z > D + 2 || u.t > 6) { quita(p); sueltas.splice(i, 1); } }
        for (i = chis.length - 1; i >= 0; i--) { var c = chis[i]; c.t += dt; if (c.t > c.d) { S.remove(c.s); c.s.material.dispose(); chis.splice(i, 1); continue; } c.v.y -= 4 * dt; c.s.position.addScaledVector(c.v, dt); c.s.material.opacity = 1 - c.t / c.d; }
        for (i = ondas.length - 1; i >= 0; i--) { var n = ondas[i]; n.t += real * .8; if (n.t < 0) continue; if (n.t > 1) { S.remove(n.m); n.m.material.dispose(); ondas.splice(i, 1); continue; } var z = n.r * (.15 + sale(n.t) * 1.3); n.m.scale.set(z, z, 1); n.m.material.opacity = .55 * (1 - n.t); }
        if (pet) { PE.forEach(function (e, i) { e.y -= e.v * dt; e.x += Math.sin(now * .0004 + e.f) * .2 * dt + .12 * dt; e.a += dt * .9; e.b += dt * .6; if (e.y < AGUA) { e.y = 3.8; e.x = rnd(-7, 7); } ob.position.set(e.x, e.y, e.z); ob.rotation.set(e.a, e.b, e.f); ob.updateMatrix(); pet.setMatrixAt(i, ob.matrix); }); pet.instanceMatrix.needsUpdate = true; }
        if (mechaS) { var k = rnd(.28, .46); mechaS.scale.set(k, k, 1); mechaS.material.rotation = rnd(0, 6); } R.render(S, cam);
      },
      calienta: function () { for (var k in COSAS) { api.nueva(k); api.pon(0, 0, 0, 0); api.pinta(0, 0, 0); api.fuera(); } if (mere) { api.nueva('mere'); api.pinta(0, 0, 0); api.fuera(); } }, // todo se dibuja una vez mientras carga, para que luego no dé tirones
      fin: function () { api.fuera(); var ms = [bola]; S.traverse(function (e) { if (e.geometry) e.geometry.dispose(); [].concat(e.material || []).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); }); [IN, M].forEach(function (g) { for (var k in g) { if (g[k].map) g[k].map.dispose(); g[k].dispose(); } }); if (mere) { mere.material.map.dispose(); mere.material.dispose(); mere.geometry.dispose(); } ms.forEach(function (t) { t.dispose(); }); S.environment.dispose(); R.dispose(); R.forceContextLoss(); }
    };
    return api;
  }

  /* ---------- el juego ---------- */
  function corte() {
    var o = J.abre('vg co', 'El corte de Shima'), d = o.d, crea = J.crea, fase = '', Q = null, L = [], ti = -1, U = null, tm = [], notas = [], fallos = 0, hechos = 0, motivo = '', lento = 1, freno = 0, ant = 0, traza = [], toque = null, marca = null, limpios = 0;
    var mesa = crea('div', 'co-m', '<img class="co-sh" src="img/p3-shima.webp?v=5" alt=""><canvas class="co-3"></canvas><canvas class="co-2" aria-label="Pasa el dedo o el ratón por donde estaba la línea"></canvas><div class="bm-h"><p class="bm-t co-n" aria-label="Cortes"></p><p class="bm-f"></p></div><div class="co-f"><h2></h2><p></p></div><p class="co-p" aria-hidden="true"></p><p class="bm-v" aria-live="polite"></p>');
    var c3 = mesa.querySelector('.co-3'), c2 = mesa.querySelector('.co-2'), x = c2.getContext('2d'), num = mesa.querySelector('.co-n'), pf = mesa.querySelector('.bm-f'), rot = mesa.querySelector('.co-f'), pre = mesa.querySelector('.co-p'), voz = mesa.querySelector('.bm-v');
    d.insertBefore(mesa, o.tx); o.figura('shima'); suena('sala'); J.tres.trae().catch(function () {}); var mereI = J.carga('img/p3-mere.webp?v=5');
    function luego(f, ms) { tm.push(setTimeout(f, ms)); } function limpia() { tm.forEach(clearTimeout); tm = []; } function estado(c) { d.className = 'jg vg co on ' + c; }
    function suelta() { if (Q) { Q.fin(); Q = null; var c = c3.cloneNode(); c3.parentNode.replaceChild(c, c3); c3 = c; } } o.alCerrar = function () { fase = ''; limpia(); suelta(); };
    function di(t, ms) { voz.textContent = t; voz.className = 'bm-v on'; clearTimeout(di.t); di.t = setTimeout(function () { voz.classList.remove('on'); }, ms || 1900); }
    function cuenta(solo) { if (!solo) num.textContent = Math.min(CORTES, hechos + 1) + ' de ' + CORTES; var h = ''; for (var i = 0; i < FALLOS; i++) h += '<i' + (i < fallos ? ' class="on"' : '') + '></i>'; pf.innerHTML = h; pf.setAttribute('aria-label', 'Fallos: ' + fallos + ' de ' + FALLOS); }

    function empieza() {
      limpia(); o.tx.innerHTML = ''; if (o.quita) o.quita(); if (o.fig) { o.fig.fin(); o.fig = null; } suelta(); estado('guarda'); fase = 'espera'; if (document.activeElement) document.activeElement.blur(); rot.className = 'co-f'; mesa.className = 'co-m'; pre.className = 'co-p'; voz.className = 'bm-v';
      var quita = window.JJCarga ? JJCarga(mesa, '84px') : function () {}, letra = document.fonts && document.fonts.load ? document.fonts.load('900 60px "Big Shoulders Display"').catch(function () {}) : null;
      Promise.all([J.tres.trae(), mereI, letra]).then(function (r) {
        if (!o.vivo) return; Q = monta(T3, c3, r[1]); c3.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (Q && fase) sinluz(); }); Q.calienta(); quita();
        L = TURNOS.map(function (t) { return t; }); if (r[1]) { L.splice(5 + Math.floor(rnd(0, 2)), 0, { c: 'mere', ve: 1.3, hay: 3 }); if (Math.random() < .6) L.splice(L.length - 1 - Math.floor(rnd(0, 2)), 0, { c: 'mere', ve: 1.1, hay: 2.8 }); } // Meregildo se cuela una vez, a veces dos
        notas = []; fallos = hechos = limpios = 0; motivo = ''; ti = -1; U = null; lento = 1; freno = 0; marca = null; traza = []; toque = null; cuenta(); fase = 'juega'; siguiente();
      }).catch(function (e) { quita(); if (window.console) console.warn(e); if (o.vivo) sinluz(); });
    }
    function sinluz() { fase = ''; limpia(); suelta(); estado('fn'); var p = J.pon(o, '<h2>No se puede <em>montar</em></h2><p>Tu navegador no ha podido cargar el juego en 3D. Comprueba la conexión y vuelve a intentarlo.</p><div class="mg-bo"><button type="button" class="mg-1">Reintentar</button></div>'); p.querySelector('button').addEventListener('click', empieza); }

    function siguiente() {
      if (fase !== 'juega') return; if (fallos >= FALLOS) { acaba(false); return; } if (Q) { Q.fuera(); Q.enciende(); } marca = null; U = null; ti++; if (ti >= L.length) { acaba(true); return; } var t = L[ti]; cuenta();
      if (!t.fase) { saca(t); return; } rot.children[0].textContent = t.fase[0]; rot.children[1].textContent = t.fase[1]; rot.className = 'co-f on'; mesa.classList.add('ve'); pre.classList.remove('on'); voz.classList.remove('on'); suena('campana');
      luego(function () { rot.classList.remove('on'); mesa.classList.remove('ve'); }, 2100); luego(function () { saca(t); }, 2500);
    }
    function saca(t) {
      if (fase !== 'juega') return; var q = Q.nueva(t.c), s = Math.random() < .5 ? -1 : 1; U = { t: t, q: q, r: 0, g: [], i: 0, tg: 0, x: q.pie || t.fin || q.mere ? 0 : rnd(-.35, .35), s: s, listo: false, giro: (t.gira || 0) * (Math.random() < .5 ? -1 : 1) }; if (t.c === 'mere') U.x = 0;
      function linea(sg) { var a = q.ang[0] < 0 ? rnd(q.ang[0], q.ang[1]) : rnd(q.ang[0], q.ang[1]) * sg, e = q.c[0] || q.c[1] || t.fin || q.mere ? rnd(-.05, .05) : rnd(-.3, .3); return { a: a * Math.PI / 180, e: e * (q.pie ? 1.5 : 1) }; } // inclinación y cuánto se aparta del centro
      U.g.push(linea(s)); if (t.dos) { U.g.push(linea(-s)); U.g[0].e *= .4; U.g[1].e *= .4; } if (q.pie) Q.onda(0, 1.3); else if (!t.fin) Q.onda(U.x, 1); suena(t.fin ? 'disparo' : 'sube');
    }
    // dónde está la línea ahora mismo, en píxeles
    function guia() { var c = Q.centro(), g = U.g[U.i], a = g.a + c.g, px = -Math.sin(a) * g.e, py = Math.cos(a) * g.e; return { x: c.x + px * c.r, y: c.y - py * c.r, r: c.r, a: a, cx: c.x, cy: c.y }; }

    function mueveCosa(dt) {
      var t = U.t, q = U.q, A = Q.AGUA; U.r += dt; if (!U.listo && U.r > (t.fin ? .35 : .75)) { U.listo = true; U.tg = 0; suena('linea'); } if (U.listo && !U.cortado) U.tg += dt;
      if (U.cortado) return; var s = sale(U.r / .8);
      if (t.fin) { var k = Math.min(1, U.r / (t.hay + .35)), z = -34 + 36.5 * (1 - Math.pow(1 - k, 2.1)); Q.pon(0, 0, z, U.r * .22 * U.s); q.h[0].rotation.y = U.r * .8; }
      else if (q.pie) Q.pon(0, -4.6 * (1 - s), 0, 0);
      else if (q.mere) { var f = U.ido ? Math.pow(U.ido, 2) * 9 : 0; Q.pon(0, -.62 - 4 * (1 - s) - f, 0, 0); }
      else { var l = Math.max(0, U.r - .5), y = A - 1.4 + (1.5 - A) * s + Math.sin(l * .9) * .1, cae = U.ido ? U.ido * U.ido * 7 : 0; Q.pon(U.x + U.s * .1 * l, y - cae, 0, U.giro ? U.giro * l : 0); q.h[0].rotation.y += dt * (U.giro ? 0 : .12); if (!U.giro) q.h[0].rotation.x += dt * .05; }
      if (U.ido) U.ido += dt; else if (U.listo && U.tg > t.hay) escapa();
    }
    function escapa() {
      U.ido = .001; if (U.q.mere) { limpios++; di(azar(['A él no. Bien.', 'Ha venido a mirar.'])); luego(siguiente, 750); return; }
      for (; U.i < U.g.length; U.i++) { notas.push(0); hechos++; } U.i = U.g.length - 1; fallos++; suena('mal'); if (U.t.fin) { motivo = 'bala'; if (!calmo) mesa.classList.add('dado'); Q.tiembla(3); if (movil && navigator.vibrate) navigator.vibrate(260); fallos = FALLOS; } else di(azar(['Tarde.', 'Has dudado.', 'Ya no está.'])); cuenta(true); luego(siguiente, U.t.fin ? 900 : 1000);
    }

    // el tajo: a y b son por donde entra y por donde sale
    function tajo(a, b) {
      var g = guia(), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), da = Math.abs((Math.atan2(-dy, dx) - g.a) % Math.PI) * 180 / Math.PI; if (da > 90) da = 180 - da; var sep = Math.abs((g.x - a[0]) * dy - (g.y - a[1]) * dx) / l / g.r, n = Math.max(0, 100 - 1.6 * da - 125 * sep);
      if (U.q.mere) { U.cortado = true; fallos++; motivo = 'mere'; suena('choque'); freno = .16; Q.tiembla(1.6); rayo(a, b, null); di('A él no.', 2200); cuenta(true); if (movil && navigator.vibrate) navigator.vibrate(180); luego(function () { U.cortado = false; U.ido = .001; }, 900); luego(siguiente, 1700); return; }
      voz.classList.remove('on'); var ultimo = U.i === U.g.length - 1; Q.corta(a, b, ultimo); hechos++; notas.push(n); suena('filo'); if (U.q.chispa) suena('choque'); else if (U.q.jugo) suena('jugo'); if (movil && navigator.vibrate) navigator.vibrate(28); freno = .12; lento = .14; rayo(a, b, g);
      var malo = n < MINIMO; if (malo) { fallos++; motivo = 'torcido'; luego(function () { suena('mal'); }, 260); }
      pre.innerHTML = '<b>' + Math.round(n) + ' %</b><span>' + (n >= 95 ? 'Perfecto' : n >= 86 ? 'Limpio' : n >= 70 ? 'Bien' : !malo ? 'Torcido' : 'Por ahí no era') + '</span>'; pre.className = 'co-p'; void pre.offsetWidth; pre.className = 'co-p on' + (malo ? ' mal' : ''); if (!malo && U.t.d && ultimo) di(U.t.d, 2100);
      if (!ultimo) { U.i++; U.tg = 0; U.cortado = true; luego(function () { if (!U) return; if (fallos >= FALLOS) { siguiente(); return; } U.cortado = false; marca = null; cuenta(); suena('linea'); }, 800); return; }
      U.cortado = true; cuenta(true); luego(function () { if (Q) Q.hunde(); }, 1150); luego(siguiente, U.t.fin ? 2300 : 1500);
    }
    function rayo(a, b, g) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; marca = { a: a, b: b, u: u, t: 0, g: g }; }

    /* el dedo o el ratón */
    function punto(e) { return [e.clientX, e.clientY, performance.now()]; }
    function sigue(p) { // ¿entra y sale del círculo de la cosa?
      var q = toque.u; toque.u = p; if (!U || !U.listo || U.cortado || U.ido) return; var g = guia(), R = Math.max(g.r * 1.12, 40), dx = p[0] - q[0], dy = p[1] - q[1], fx = q[0] - g.cx, fy = q[1] - g.cy, A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - R * R, D = B * B - 4 * A * C, t0, t1;
      if (!A || D <= 0) return; D = Math.sqrt(D); t0 = (-B - D) / 2 / A; t1 = (-B + D) / 2 / A; if (t1 <= 0 || t0 >= 1) return; if (!toque.a) { toque.a = t0 > 0 ? [q[0] + dx * t0, q[1] + dy * t0] : [q[0], q[1]]; toque.t = q[2] + (p[2] - q[2]) * Math.max(0, t0); }
      if (t1 <= 1) { var b = [q[0] + dx * t1, q[1] + dy * t1], a = toque.a, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ms = q[2] + (p[2] - q[2]) * t1 - toque.t; toque.a = null; if (l < g.r * .8) return; if (ms > 520) { di('Más rápido. Eso es serrar.', 1500); return; } toque.hecho = true; tajo(a, b); }
    }
    c2.addEventListener('pointerdown', function (e) { if (e.button || toque || fase !== 'juega') return; e.preventDefault(); toque = { id: e.pointerId, u: punto(e), a: null }; traza = [punto(e)]; try { c2.setPointerCapture(e.pointerId); } catch (z) {} });
    c2.addEventListener('pointermove', function (e) { if (!toque || e.pointerId !== toque.id) return; var L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!L.length) L = [e]; var n = L.length, ya = performance.now(), antes = toque.u[2]; L.forEach(function (v, i) { var p = [v.clientX, v.clientY, antes + (ya - antes) * (i + 1) / n]; traza.push(p); if (!toque.hecho) sigue(p); }); });
    ['pointerup', 'pointercancel'].forEach(function (v) { c2.addEventListener(v, function (e) { if (!toque || e.pointerId !== toque.id) return; var q = toque; toque = null; if (v === 'pointercancel' || q.hecho || !q.a || !U || !U.listo || U.cortado || U.ido) return; var g = guia(), l = Math.hypot(q.u[0] - q.a[0], q.u[1] - q.a[1]); if (l > g.r * 1.1 && q.u[2] - q.t < 520) tajo(q.a, [q.u[0], q.u[1]]); else di('Crúzalo entero, de un tajo.', 1500); }); });

    /* lo que se dibuja encima: la línea, el rastro y el filo */
    function encima(real) {
      var W = mesa.clientWidth, H = mesa.clientHeight, k = Math.min(devicePixelRatio || 1, 2), ya = performance.now(); if (c2.width !== Math.round(W * k) || c2.height !== Math.round(H * k)) { c2.width = Math.round(W * k); c2.height = Math.round(H * k); } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round';
      if (U && U.listo && !U.cortado && !U.ido) { var g = guia(), v = U.t.ve, q = sale(U.tg / .28), al = U.tg < v ? 1 : Math.max(0, 1 - (U.tg - v) / .25); if (al > 0) raya(g, 1.42 * q, al, true, U.t.ve < 50 ? Math.max(0, 1 - U.tg / v) : 1); }
      if (marca) { marca.t += real; var m = marca, t = m.t, e = Math.max(W, H) * 1.3, c = [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2]; if (t < .42) { var f = 1 - t / .42, an = (t < .03 ? 5 : 3.2) * f; x.save(); x.translate(c[0], c[1]); x.rotate(Math.atan2(m.u[1], m.u[0])); [[an * 5, .12], [an * 2, .4], [an * .7, 1]].forEach(function (w) { x.fillStyle = 'rgba(255,249,236,' + w[1] * f + ')'; x.beginPath(); x.moveTo(-e, 0); x.quadraticCurveTo(0, -w[0], e, 0); x.quadraticCurveTo(0, w[0], -e, 0); x.fill(); }); x.restore(); } if (m.g && t > .3 && t < 1.15) raya(m.g, 1.42, Math.min(1, (t - .3) / .15, (1.15 - t) / .25) * .75, false, 1); }
      traza = traza.filter(function (p) { return ya - p[2] < 190; }); if (traza.length > 2) for (var i = 1; i < traza.length; i++) { var a = traza[i - 1], b = traza[i], n = 1 - (ya - b[2]) / 190; x.strokeStyle = 'rgba(244,187,96,' + n * .3 + ')'; x.lineWidth = 13 * n; tramo(a, b); x.strokeStyle = 'rgba(255,250,239,' + n + ')'; x.lineWidth = 3.6 * n; tramo(a, b); }
    }
    function tramo(a, b) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    function raya(g, l, al, viva, queda) { // discontinua; las puntas se acercan según se le acaba el tiempo
      var c = Math.cos(g.a) * g.r * l, s = -Math.sin(g.a) * g.r * l; x.save(); x.globalAlpha = al; x.lineCap = 'butt'; if (viva) { x.strokeStyle = 'rgba(7,8,16,.55)'; x.lineWidth = 7; tramo([g.x - c, g.y - s], [g.x + c, g.y + s]); } x.strokeStyle = viva ? '#fffaef' : '#f4bb60'; x.lineWidth = viva ? 3 : 2; x.setLineDash(viva ? [11, 7] : [4, 6]); tramo([g.x, g.y], [g.x + c, g.y + s]); tramo([g.x, g.y], [g.x - c, g.y - s]); x.setLineDash([]);
      if (viva) { x.fillStyle = '#fffaef'; [-1, 1].forEach(function (z) { x.save(); x.translate(g.x + c * z, g.y + s * z); x.rotate(Math.atan2(s * z, c * z)); x.beginPath(); x.moveTo(0, 0); x.lineTo(11, -5.5); x.lineTo(11, 5.5); x.fill(); x.restore(); }); if (U && U.t.ve < 50 && queda > 0) { x.strokeStyle = 'rgba(244,187,96,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(g.cx, g.cy, g.r * 1.42, -Math.PI / 2, -Math.PI / 2 + 6.2832 * queda); x.stroke(); } } x.restore();
    }
    o.cuadro = function (now) {
      o.ax = Math.sin(now * .0006) * .06; o.lx = Math.sin(now * .0004) * .3; var real = ant ? Math.max(0, Math.min(.1, (now - ant) / 1000)) : .016; ant = now; if (!Q || !fase || fase === 'espera') return;
      if (freno > 0) freno -= real; else lento += (1 - lento) * Math.min(1, real * 2.1); if (freno <= 0 && lento < .3) lento += real * .16; var dt = freno > 0 ? 0 : real * lento; if (U && fase === 'juega') mueveCosa(U.cortado ? dt : real); if (Q) { Q.pinta(now, dt, real); encima(real); }
    };

    /* ---- finales ---- */
    function acaba(bien) { fase = 'fin'; limpia(); voz.classList.remove('on'); mesa.classList.add('negro'); suena(bien ? 'salvada' : 'apagado'); luego(function () { final(bien); }, bien ? 900 : 700); }
    function media() { var s = 0; notas.forEach(function (n) { s += n; }); return notas.length ? s / notas.length : 0; }
    function rango(m) { return m >= 93 ? 'La sombra de la sombra' : m >= 86 ? 'Pulso de Kalima' : m >= 77 ? 'Buen filo' : m >= 65 ? 'Cuchillo de cocina' : 'Abrelatas'; }
    function final(bien) {
      fase = ''; clearTimeout(di.t); suelta(); estado('fn' + (bien ? ' vivo' : '')); mesa.className = 'co-m'; o.figura('shima');
      var m = media(), t = bien ? Math.max(1, Math.round(1000 - m * 10)) : 0, antes = MARCA.mio(), nuevo = t && (!antes || t < antes), url = location.origin + location.pathname + (t ? '?corte=' + t : ''), mejor = notas.length ? Math.round(Math.max.apply(0, notas)) : 0, buenos = notas.filter(function (n) { return n >= MINIMO; }).length; if (nuevo) MARCA.pon(t);
      var re = RETO && t ? (t < RETO ? 'Has superado el reto: ' + MARCA.ve(RETO) + '.' : t === RETO ? 'Has igualado el reto: ' + MARCA.ve(RETO) + '.' : 'El reto era ' + MARCA.ve(RETO) + '. Esta vez no.') : '', ult = motivo;
      var h = bien ? (m >= 86 ? 'Shima ha <em>asentido</em>' : m >= 70 ? 'Shima no ha <em>dicho nada</em>' : 'Shima ha <em>suspirado</em>') : 'Shima <em>enfunda</em>', s = bien ? (m >= 86 ? 'No le pidas más. Eso, en ella, es una ovación.' : m >= 70 ? 'Con ella, eso es buena señal.' : 'Lo has cortado todo. Más o menos por donde era.') : ult === 'mere' ? 'Has intentado cortar a Meregildo. Aquí eso no se hace.' : ult === 'bala' ? 'La bala no se ha parado. John dice que apuntaba a otra cosa.' : 'Tres fallos. Te deja quedarte con el bambú.';
      var p = J.pon(o, (bien ? '<p class="du-ms">' + MARCA.ve(t) + '</p><p class="du-ra">' + rango(m) + (nuevo && antes ? '<span>Nuevo récord</span>' : '') + '</p>' : '') + '<h2>' + h + '</h2><p>' + s + '</p>' + (re ? '<p class="du-re">' + re + '</p>' : '') + '<p class="jg-da">' + (bien ? 'Tu mejor corte: <b>' + mejor + ' %</b>' : 'Cortes buenos: <b>' + buenos + ' de ' + CORTES + '</b>') + '</p><div class="mg-bo"><button type="button" class="mg-1">Otra vez</button><button type="button" class="jg-c">Compartir</button>' + (t ? '<button type="button" class="co-en">Copiar reto</button>' : '') + '<button type="button" class="co-rc">Récords</button></div>');
      p.querySelector('.mg-1').addEventListener('click', empieza); J.conRecords(MARCA, p.querySelector('.co-rc'), records); if (t) p.querySelector('.co-en').addEventListener('click', function () { J.copia(this, url, d); });
      J.comparte(p.querySelector('.jg-c'), { id: 'shima', sobre: 'El corte de Shima', titulo: [bien ? MARCA.ve(t) : buenos + ' de ' + CORTES], frase: bien ? 'Doce cortes con la katana de Shima. ¿Tienes mejor pulso?' : 'Shima me ha quitado la katana. ¿Tú llegas al final?', filas: [['Cortes', buenos + ' de ' + CORTES], ['El mejor', mejor + ' %'], ['Fallos', String(fallos)]] }, 'corte-shima.jpg', (bien ? 'He cortado con un ' + MARCA.ve(t) + ' de precisión en el juego de Shima.' : 'Shima me ha quitado la katana.') + ' ¿Tienes mejor pulso? ' + url);
    }
    function records() { limpia(); fase = ''; estado('rec'); J.tabla(o, MARCA, empieza); }
    (function inicio() {
      var r = MARCA.mio(), p = J.pon(o, '<h2>El corte de <em>Shima</em></h2>' + (RETO ? '<p class="du-re">Te han retado con un <b>' + MARCA.ve(RETO) + '</b> de precisión</p>' : '') + '<p>Verás una línea. Cruza el objeto justo por ahí, de un solo tajo' + (movil ? ' con el dedo' : ', con el ratón pulsado') + '.</p><p>Luego la línea se borra y tendrás que recordarla. Son doce cortes y al tercer fallo se acaba. A Meregildo, ni tocarlo.</p>' + (r ? '<p class="jg-da">Tu récord: <b>' + MARCA.ve(r) + '</b></p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Coger la katana</button><button type="button" class="co-rc">Récords</button></div>');
      p.querySelector('.mg-1').addEventListener('click', empieza); J.conRecords(MARCA, p.querySelector('.co-rc'), records);
    })();
    o.prueba = { Q: function () { return Q; }, U: function () { return U; }, guia: function () { return guia(); }, fase: function () { return fase; }, notas: function () { return notas; }, final: function (n) { notas = n; final(true); }, ti: function () { return ti; }, pausa: function (f) { freno = f; }, lista: function () { return L; } }; J.corteAbierto = o;
  }
  J.corte = corte; J.boton(document.querySelector('#sf-shima .sf-l'), 'jg-b', 'Coger su katana', corte); if (RETO) J.llega(corte);
})();
