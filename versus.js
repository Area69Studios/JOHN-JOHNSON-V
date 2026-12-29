/* Versus: eliges a dos de La banda y se enfrentan, cada uno con su lugar, su arma y los atributos de su ficha (se leen de la propia ficha).
   Gana quien se lleve más atributos; si empatan, quien sume más. Los de Meregildo son «??», así que en cada combate salen al azar.
   Se abre desde La banda y con un enlace: ?versus=jj-kaia. La ventana, la imagen para compartir y lo de copiar el enlace vienen de juegos.js. */
(function () {
  var J = window.JJJuegos, sec = document.getElementById('personajes'); if (!J || !sec) return;
  var IDS = ['jj', 'tomas', 'emilio', 'shima', 'kaia', 'mere', 'yen'], VER = { jj: 3, tomas: 4, yen: 3 };
  var NOM = [['John', 'Johnson'], ['Tomás', 'Carreta'], ['Emilio', 'Shuang-Ye'], ['Shima', 'Asuka'], ['Kaia', 'Vuković'], ['Meregildo', 'Smith'], ['Yen', 'Tsai']];
  var ARMA = ['Dan Wesson', 'MK18', 'M4', 'Katana Kalimeña', 'M4 Ronin', '', ''], ANCHO = [.86, .92, 1, 1, .92];
  var DICE = ['Nadie sabe cómo lo ha hecho. John tampoco.', 'Lo tenía planeado antes de que sonara la campana.', 'Ha ganado. También ha volado el marcador.', 'Nadie ha visto el golpe. Solo el resultado.', 'Un disparo. El segundo era por educación.', 'No ha movido ni un hueso. Que se sepa.', 'Había cambiado el marcador antes de empezar.'];
  var ATR = ['Caos', 'Combate', 'Sigilo', 'Ingenio'], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, movil = matchMedia('(pointer: coarse)').matches;
  var DATO = IDS.map(function (id) { return [].map.call(document.querySelectorAll('#sf-' + id + ' .sf-stats em'), function (e) { var n = parseInt(e.textContent, 10); return isNaN(n) ? null : n; }); });
  function fig(i) { return 'img/p3-' + IDS[i] + '.webp?v=' + (VER[IDS[i]] || 2); }
  function sitio(i, c) { return 'img/' + (innerWidth <= 900 ? 'lum-' : 'lu-') + IDS[i] + (c ? '-c' : '') + '.webp?v=2'; }
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function azar(n) { return Math.floor(Math.random() * n); }
  function enlace(a, b) { return location.origin + location.pathname + '?versus=' + IDS[a] + '-' + IDS[b]; }

  function versus(de) {
    var o = J.abre('vs', 'Versus'), S = [0, 1], turno = 0, fase = 'elige', T = [], L3 = [null, null], R = null;
    var ya = [].map.call(sec.querySelectorAll('.st'), function (t) { return t.getAttribute('aria-selected') === 'true'; }).indexOf(true); S[0] = Math.max(0, ya); do S[1] = azar(7); while (S[1] === S[0]); if (de && de.length === 2) S = de.slice();
    function lado(k) { return '<div class="vs-l vs-' + 'ab'[k] + '" data-k="' + k + '"><div class="vs-s"><img class="vs-fo" alt=""><img class="vs-fr" alt=""></div><div class="vs-f"><img alt=""><canvas></canvas></div><div class="vs-so"></div><img class="vs-w" alt=""><p class="vs-n"><span></span><b></b><i></i></p></div>'; }
    var e = J.crea('div', 'vs-m', '<div class="vs-e">' + lado(0) + lado(1) + '<div class="vs-luz" aria-hidden="true"></div><div class="vs-vs" aria-hidden="true"><b>V</b><b>S</b></div><div class="vs-t">' + ATR.map(function (a) { return '<div class="vs-r"><b></b><i><u></u></i><span>' + a + '</span><i><u></u></i><b></b></div>'; }).join('') + '</div></div><div class="vs-c"><h2>Versus</h2><div class="vs-g">' + IDS.map(function (id, i) { return '<button type="button" data-i="' + i + '" aria-label="' + NOM[i].join(' ') + '"><img src="img/vt-' + id + '.webp?v=1" alt="" width="100" height="100"><em></em></button>'; }).join('') + '</div><div class="mg-bo"><button type="button" class="mg-1 vs-ya">Enfrentarlos</button><button type="button" class="vs-az">Al azar</button></div></div><div class="vs-fin" aria-live="polite"></div>');
    o.d.insertBefore(e, o.d.querySelector('.mg-x')); var M = [e.querySelector('.vs-a'), e.querySelector('.vs-b')], G = e.querySelectorAll('.vs-g button'), Q = e.querySelectorAll('.vs-r'), fin = e.querySelector('.vs-fin'), est = e.querySelector('.vs-e');
    function luego(f, ms) { T.push(setTimeout(function () { if (o.vivo) f(); }, ms)); }
    function olvida() { T.forEach(clearTimeout); T = []; }

    function suelta(k) { if (L3[k]) { clearTimeout(L3[k].t); if (L3[k].f) L3[k].f.fin(); L3[k] = null; } M[k].classList.remove('v3'); }
    function pinta(k, nuevo) { // coloca al personaje elegido en su lado
      var i = S[k], m = M[k], c = m.querySelector('canvas'); suelta(k); m.querySelector('.vs-fo').src = sitio(i); m.querySelector('.vs-fr').src = sitio(i, 1); m.querySelector('.vs-f img').src = fig(i);
      var w = m.querySelector('.vs-w'); w.hidden = !ARMA[i]; if (ARMA[i]) { w.src = 'img/va-' + IDS[i] + '-' + 'di'[k] + '.webp?v=1'; w.style.setProperty('--w', ANCHO[i]); }
      var n = m.querySelector('.vs-n'); n.children[0].textContent = NOM[i][0]; n.children[1].textContent = NOM[i][1]; n.children[2].textContent = ARMA[i] || (IDS[i] === 'mere' ? 'Arma: ??' : ''); n.classList.toggle('lar', NOM[i][0].length > 8 || NOM[i][1].length > 8);
      if (nuevo) { m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra'); }
      if (!movil && !calmo && window.JJ3D && JJ3D.suelto) { var q = L3[k] = { t0: 0 }; q.t = setTimeout(function () { if (o.vivo && L3[k] === q) q.f = JJ3D.suelto(IDS[i], c, 1000); }, 350); } // el render en 3D entra encima del fijo cuando está listo
    }
    function marca() { [].forEach.call(G, function (b, i) { var k = S.indexOf(i); b.className = k < 0 ? '' : 'q' + k; b.setAttribute('aria-pressed', k >= 0); b.lastChild.textContent = k < 0 ? '' : k + 1; }); M.forEach(function (m, k) { m.classList.toggle('toca', fase === 'elige' && k === turno); }); }
    o.cuadro = function (now) {
      for (var k = 0; k < 2; k++) { var q = L3[k]; if (!q || !q.f) continue; if (q.f.mal()) { suelta(k); continue; } var p = q.t0 ? Math.min(1, (now - q.t0) / 900) : 0; p = p * p * (3 - 2 * p); if (q.f.pinta((k ? -1 : 1) * (.13 * p + .03 * Math.sin(now * .0007 + k * 2)) , Math.sin(now * .0008 + k) * .02, (k ? -1 : 1) * .3 * p, now) && !q.t0) { q.t0 = now; M[k].classList.add('v3'); } }
    };
    o.alCerrar = function () { olvida(); suelta(0); suelta(1); };

    function elige(i) { if (fase !== 'elige') return; var otro = 1 - turno; if (S[turno] === i) { turno = otro; marca(); return; } if (S[otro] === i) { S.reverse(); pinta(0, 1); pinta(1, 1); } else { S[turno] = i; pinta(turno, 1); } suena('personaje', i); turno = otro; marca(); }
    [].forEach.call(G, function (b, i) { b.addEventListener('click', function () { elige(i); }); b.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') suena('pasar'); }); });
    M.forEach(function (m, k) { m.addEventListener('click', function () { if (fase === 'elige') { turno = k; marca(); suena('clic'); } }); });
    e.querySelector('.vs-az').addEventListener('click', function () { var a = azar(7), b; do b = azar(7); while (b === a); S = [a, b]; pinta(0, 1); pinta(1, 1); marca(); suena('gira'); });
    e.querySelector('.vs-ya').addEventListener('click', lucha);

    function saldo() { // los números del combate: los de la ficha, y al azar los de Meregildo
      var V = ATR.map(function (_, j) { return S.map(function (i) { var v = DATO[i][j]; return v == null ? 1 + azar(99) : v; }); }), p = [0, 0], s = [0, 0];
      V.forEach(function (v) { if (v[0] > v[1]) p[0]++; if (v[1] > v[0]) p[1]++; s[0] += v[0]; s[1] += v[1]; }); var g = p[0] !== p[1] ? (p[0] > p[1] ? 0 : 1) : s[0] >= s[1] ? 0 : 1; return { v: V, p: p, s: s, g: g, puntos: p[0] === p[1] };
    }
    function fila(j, x) { // x de 0 a 1: la fila j a medio contar
      var q = Q[j], v = R.v[j]; [0, 1].forEach(function (k) { var raro = DATO[S[k]][j] == null, n = x >= 1 ? v[k] : raro ? 1 + azar(99) : Math.round(v[k] * x); q.children[k ? 4 : 0].textContent = n; q.children[k ? 3 : 1].firstChild.style.transform = 'scaleX(' + (n / 100).toFixed(3) + ')'; });
    }
    function lucha() {
      if (fase !== 'elige') return; fase = 'lucha'; R = saldo(); marca(); o.d.classList.add('lu'); [].forEach.call(Q, function (q) { q.className = 'vs-r'; q.children[0].textContent = q.children[4].textContent = ''; }); suena('viento', .5); o.d.querySelector('.mg-x').focus({ preventScroll: true });
      if (calmo) { luego(acaba, 300); return; }
      luego(function () { o.d.classList.add('choca'); suena('patada'); }, 620); luego(function () { suena('choque'); }, 700);
      luego(function () { o.d.classList.add('armas'); suena('recarga'); }, 1500);
      ATR.forEach(function (_, j) {
        luego(function () { var t0 = performance.now(), largo = DATO[S[0]][j] == null || DATO[S[1]][j] == null ? 760 : 460, tic = 0; Q[j].classList.add('ve'); suena('tapa'); (function sube() { if (!o.vivo || fase !== 'lucha') return; var x = Math.min(1, (performance.now() - t0) / largo); fila(j, x < 1 ? 1 - Math.pow(1 - x, 2) * .999 - .001 : 1); if (++tic % 6 === 0 && x < 1) suena('tic'); if (x < 1) { requestAnimationFrame(sube); return; } var v = R.v[j]; Q[j].classList.add(v[0] > v[1] ? 'g0' : v[1] > v[0] ? 'g1' : 'em'); suena(v[0] === v[1] ? 'seco' : 'tope'); if (v[0] !== v[1]) { var pierde = M[v[0] > v[1] ? 1 : 0]; pierde.classList.remove('golpe'); void pierde.offsetWidth; pierde.classList.add('golpe'); } })(); }, 2300 + j * 1080);
      });
      luego(acaba, 2300 + 4 * 1080 + 260);
    }
    e.querySelector('.vs-e').addEventListener('click', function () { if (fase === 'lucha' && o.d.classList.contains('armas')) acaba(); });
    function acaba() {
      if (fase !== 'lucha') return; olvida(); fase = 'fin'; o.d.classList.add('choca', 'armas'); R.v.forEach(function (v, j) { fila(j, 1); }); var g = R.g, w = S[g], pi = S[1 - g]; o.d.classList.add('fn', 'w' + g); suena('campana'); luego(function () { suena('personaje', w); }, 420);
      fin.innerHTML = '<p class="vs-q">' + (R.puntos ? 'Gana por puntos' : 'Gana') + '</p><h2' + (NOM[w][0].length > 8 || NOM[w][1].length > 8 ? ' class="lar"' : '') + '>' + NOM[w][0] + '<br>' + NOM[w][1] + '</h2><p class="vs-d">' + DICE[w] + '</p><table><thead><tr><td></td><th scope="col">' + NOM[S[0]][0] + '</th><th scope="col">' + NOM[S[1]][0] + '</th></tr></thead><tbody>' + ATR.map(function (a, j) { var v = R.v[j]; return '<tr><th scope="row">' + a + '</th><td' + (v[0] > v[1] ? ' class="si"' : '') + '>' + v[0] + '</td><td' + (v[1] > v[0] ? ' class="si"' : '') + '>' + v[1] + '</td></tr>'; }).join('') + '</tbody></table><div class="mg-bo"><button type="button" class="mg-1 vs-ot">Otro combate</button><button type="button" class="vs-co">Compartir</button><button type="button" class="vs-en">Copiar enlace</button></div>';
      var b = fin.querySelector('.vs-ot'); luego(function () { b.focus({ preventScroll: true }); }, 500); b.addEventListener('click', vuelve);
      var foto = { s: S.slice(), r: R }; J.comparte(fin.querySelector('.vs-co'), { pinta: function () { return cartel(foto); } }, 'versus-' + IDS[S[0]] + '-' + IDS[S[1]] + '.jpg', 'Ha ganado ' + NOM[w].join(' ') + ' contra ' + NOM[pi].join(' ') + '. ¿Y tú a quién enfrentas? ' + enlace(S[0], S[1]));
      fin.querySelector('.vs-en').addEventListener('click', function () { J.copia(this, enlace(S[0], S[1]), o.d); });
    }
    function vuelve() { olvida(); fase = 'elige'; turno = 0; o.d.classList.remove('lu', 'choca', 'armas', 'fn', 'w0', 'w1'); M.forEach(function (m) { m.classList.remove('golpe', 'entra'); }); suena('gira'); marca(); luego(function () { fin.innerHTML = ''; }, 500); G[S[0]].focus({ preventScroll: true }); }
    pinta(0); pinta(1); marca(); suena('abrir'); e.querySelector('.vs-ya').focus({ preventScroll: true }); if (de) luego(lucha, 1500);
    o.prueba = { S: S, lucha: lucha, acaba: acaba, R: function () { return R; }, fase: function () { return fase; } }; J.versusAbierto = o;
  }

  /* ---------- la imagen para compartir (1080 × 1920): uno arriba y otro abajo ---------- */
  function cartel(q) {
    var F = '"Big Shoulders Display", Impact, sans-serif', X = '"Inter Tight", system-ui, sans-serif', s = q.s, r = q.r, f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('500 40px "Inter Tight"')]).catch(function () {}) : null;
    var U = []; s.forEach(function (i, k) { U.push('img/lum-' + IDS[i] + '.webp?v=2', 'img/lum-' + IDS[i] + '-c.webp?v=2', fig(i), ARMA[i] ? 'img/va-' + IDS[i] + '-' + 'di'[k] + '.webp?v=1' : ''); }); U.push('img/a69.webp?v=3');
    return Promise.all(U.map(function (u) { return u ? J.carga(u) : null; }).concat(f)).then(function (I) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), g; c.width = 1080; c.height = 1920; x.fillStyle = '#8fe6d6'; x.fillRect(0, 0, 1080, 1920);
      [0, 1].forEach(function (k) {
        var Y = k ? 860 : 0, m = I.slice(k * 4, k * 4 + 4), gana = r.g === k, cx = k ? 660 : 420; x.save(); x.beginPath(); if (k) { x.moveTo(0, 966); x.lineTo(1080, 846); x.lineTo(1080, 1920); x.lineTo(0, 1920); } else { x.moveTo(0, 0); x.lineTo(1080, 0); x.lineTo(1080, 838); x.lineTo(0, 958); } x.clip();
        x.fillStyle = '#040708'; x.fillRect(0, 0, 1080, 1920); [0, 1].forEach(function (j) { if (m[j]) x.drawImage(m[j], 0, Y - 60, 1080, 1200); }); if (m[2]) x.drawImage(m[2], cx - 480, Y + (k ? 40 : 60), 960, 960); if (!gana) { x.fillStyle = 'rgba(3,8,9,.62)'; x.fillRect(0, 0, 1080, 1920); }
        x.restore();
      });
      g = x.createLinearGradient(0, 1560, 0, 1800); g.addColorStop(0, 'rgba(4,7,8,0)'); g.addColorStop(1, 'rgba(4,7,8,.94)'); x.fillStyle = g; x.fillRect(0, 1560, 1080, 360); g = x.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, 'rgba(4,7,8,.8)'); g.addColorStop(1, 'rgba(4,7,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 190);
      function txt(t, X0, Y0, m, al, max) { t = t.toUpperCase(); x.font = 'italic 900 ' + m + 'px ' + F; var w = x.measureText(t).width; if (w > max) { m = Math.floor(m * max / w); x.font = 'italic 900 ' + m + 'px ' + F; } x.textAlign = al; x.lineWidth = m * .1; x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,8,9,.72)'; x.strokeText(t, X0, Y0); g = x.createLinearGradient(0, Y0 - m * .75, 0, Y0); g.addColorStop(0, '#dcfaf4'); g.addColorStop(1, '#4dc9b6'); x.fillStyle = g; x.fillText(t, X0, Y0); return m; }
      // los nombres, en las esquinas de fuera, y las armas al otro lado
      txt(NOM[s[0]][0], 1024, 170, 104, 'right', 400); txt(NOM[s[0]][1], 1024, 262, 104, 'right', 400); txt(NOM[s[1]][0], 56, 1666, 104, 'left', 400); txt(NOM[s[1]][1], 56, 1758, 104, 'left', 400);
      [[I[3], 838, 590], [I[7], 242, 1330]].forEach(function (a) { if (a[0]) { var w = 400, h = w * a[0].naturalHeight / a[0].naturalWidth; x.drawImage(a[0], a[1] - w / 2, a[2] - h / 2, w, h); } });
      // el marcador, sobre la línea que los separa
      g = x.createLinearGradient(0, 700, 0, 1110); g.addColorStop(0, 'rgba(3,8,9,0)'); g.addColorStop(.25, 'rgba(3,8,9,.86)'); g.addColorStop(.75, 'rgba(3,8,9,.86)'); g.addColorStop(1, 'rgba(3,8,9,0)'); x.fillStyle = g; x.fillRect(0, 700, 1080, 410);
      ATR.forEach(function (a, j) { var X0 = 156 + j * 256, v = r.v[j]; x.textAlign = 'center'; x.fillStyle = 'rgba(222,228,234,.8)'; x.font = '500 30px ' + X; x.fillText(a, X0, 912); [0, 1].forEach(function (k) { x.font = '900 82px ' + F; x.fillStyle = v[k] > v[1 - k] ? '#8fe6d6' : 'rgba(222,228,234,.42)'; x.fillText(v[k], X0, k ? 1002 : 866); }); });
      var w = s[r.g]; x.textAlign = 'center'; x.fillStyle = '#dcfaf4'; x.font = '900 56px ' + F; x.fillText(('Gana ' + NOM[w].join(' ')).toUpperCase(), 540, 1822);
      x.fillStyle = 'rgba(222,228,234,.78)'; x.font = '500 30px ' + X; x.fillText('area69studios.github.io/JOHN-JOHNSON-V', 540, 1882); if (I[8]) x.drawImage(I[8], 56, 48, 84 * I[8].naturalWidth / I[8].naturalHeight, 84);
      return new Promise(function (si) { c.toBlob(function (b) { c.width = c.height = 0; si(b); }, 'image/jpeg', .92); });
    });
  }

  J.versus = versus; var H = sec.querySelector('.sel-head'), bq = H && H.querySelector('.jg-q'); if (bq) { var caja = J.crea('div', 'jg-dos'); H.insertBefore(caja, bq); caja.appendChild(bq); J.boton(caja, 'jg-b jg-v', 'Versus', function () { versus(); }); }
  var m = /[?&]versus=([a-z]+)-([a-z]+)(?:&|$)/.exec(location.search), a = m ? IDS.indexOf(m[1]) : -1, b = m ? IDS.indexOf(m[2]) : -1; if (a >= 0 && b >= 0 && a !== b) J.llega(function () { versus([a, b]); });
})();
