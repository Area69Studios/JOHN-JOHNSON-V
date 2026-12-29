/* Dos juegos de La banda, en una ventana a pantalla completa:
   · Duelo contra John: tres asaltos de reflejos. Él tarda cada vez menos (JOHN y REVANCHA, en ms). El enlace ?duelo=243 reta a bajar de 243 ms. Se abre desde su ficha.
   · ¿Quién eres de Costa Sur?: cinco preguntas (PREG) y sale tu personaje, en 3D. Se abre desde La banda y desde el cierre.
   Los dos acaban en una imagen vertical para compartir, hecha en el propio navegador: no se envía nada a ningún sitio. */
(function () {
  var sec = document.getElementById('personajes'); if (!sec) return;
  var root = document.documentElement, movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IDS = ['jj', 'tomas', 'emilio', 'shima', 'kaia', 'mere', 'yen'], VER = { jj: 3, tomas: 4, yen: 3 }, NOM = ['John Johnson', 'Tomás Carreta', 'Emilio Shuang-Ye', 'Shima Asuka', 'Kaia Vuković', 'Meregildo Smith', 'Yen Tsai'];
  var fija = function (id) { return 'img/p3-' + id + '.webp?v=' + (VER[id] || 2); };
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function crea(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }

  /* ---------- la ventana ---------- */
  var A = null;
  function abre(clase, titulo) {
    if (A) A.cierra(); var antes = document.activeElement, d = crea('div', 'jg ' + clase, '<div class="jg-es" aria-hidden="true"><img class="jg-an" src="img/anillo.webp?v=1" alt=""><div class="jg-pj"><canvas></canvas></div></div><div class="jg-tx"></div><button type="button" class="mg-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', titulo); document.body.appendChild(d); root.classList.add('mg-ab'); void d.offsetWidth; d.classList.add('on');
    if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true); if (window.JJMusic && JJMusic.sala) JJMusic.sala(true);
    var o = { d: d, tx: d.querySelector('.jg-tx'), pj: d.querySelector('.jg-pj'), fig: null, cuadro: null, vivo: true };
    o.figura = function (id) { // el personaje en 3D; si no se puede, su render fijo
      if (o.quita) o.quita(); o.listo = false; if (o.fig) o.fig.fin(); var c = o.pj.querySelector('canvas'), im = o.pj.querySelector('img'); if (im) im.remove(); c.style.display = ''; var quita = window.JJCarga ? JJCarga(d.querySelector('.jg-es'), '84px') : function () {};
      o.fig = !calmo && window.JJ3D && JJ3D.suelto ? JJ3D.suelto(id, c, movil ? 900 : 1300) : null; o.quita = quita; if (!o.fig) fijo(id);
      o.id = id;
    };
    function fijo(id) { var im = new Image(); im.alt = ''; im.onload = im.onerror = function () { o.quita(); }; im.src = fija(id); o.pj.querySelector('canvas').style.display = 'none'; o.pj.appendChild(im); o.listo = true; }
    o.ax = 0; o.lx = 0; o.listo = false;
    (function paso(now) { if (!o.vivo) return; requestAnimationFrame(paso); if (o.cuadro) o.cuadro(now); if (!o.fig) return; if (o.fig.mal()) { o.fig.fin(); o.fig = null; fijo(o.id); return; } if (o.fig.pinta(o.ax, Math.sin(now * .0008) * .02, o.lx, now) && !o.listo) { o.listo = true; o.quita(); } })(performance.now());
    o.cierra = function () {
      if (!o.vivo) return; o.vivo = false; if (A === o) A = null; if (o.alCerrar) o.alCerrar(); if (o.fig) o.fig.fin(); removeEventListener('keydown', tecla, true); d.classList.remove('on'); root.classList.remove('mg-ab'); suena('cerrar');
      if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (window.JJMusic && JJMusic.sala) JJMusic.sala(false); setTimeout(function () { d.remove(); }, 450); if (antes && antes.focus) antes.focus({ preventScroll: true });
    };
    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); o.cierra(); return; } if (o.tecla && o.tecla(e)) return; if (e.key !== 'Tab') return;
      var f = d.querySelectorAll('button, a, input'), a = f[0], z = f[f.length - 1], y = document.activeElement; if (!d.contains(y)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && y === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && y === z) { e.preventDefault(); a.focus(); }
    }
    addEventListener('keydown', tecla, true); d.querySelector('.mg-x').addEventListener('click', o.cierra); A = o; return o;
  }
  function pon(o, h) { o.tx.innerHTML = '<div class="jg-p">' + h + '</div>'; o.tx.scrollTop = 0; var b = o.tx.querySelector('button'); if (b) b.focus({ preventScroll: true }); return o.tx.firstChild; }

  /* ---------- la imagen para compartir (1080 × 1920) ---------- */
  function carga(src) { return new Promise(function (si) { var im = new Image(); im.onload = function () { si(im); }; im.onerror = function () { si(null); }; im.src = src; }); }
  function cartel(q) { // q: id, sobre, titulo (líneas), frase, dato; o pinta(), si el juego dibuja la suya (versus)
    if (q.pinta) return q.pinta();
    var F = '"Big Shoulders Display", Impact, sans-serif', T = '"Inter Tight", system-ui, sans-serif', letra = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('500 40px "Inter Tight"')]).catch(function () {}) : null;
    return Promise.all([carga(fija(q.id)), carga('img/anillo.webp?v=1'), carga('img/a69.webp?v=3'), letra]).then(function (r) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), g; c.width = 1080; c.height = 1920;
      x.fillStyle = '#040507'; x.fillRect(0, 0, 1080, 1920); g = x.createRadialGradient(540, 720, 60, 540, 760, 1150); g.addColorStop(0, '#12463e'); g.addColorStop(.45, '#0a211e'); g.addColorStop(1, 'rgba(4,5,7,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
      if (r[1]) { var h = 1240 * r[1].naturalHeight / r[1].naturalWidth; x.drawImage(r[1], -80, 690 - h / 2, 1240, h); } if (r[0]) x.drawImage(r[0], -110, 250, 1300, 1300);
      g = x.createLinearGradient(0, 1000, 0, 1420); g.addColorStop(0, 'rgba(4,7,8,0)'); g.addColorStop(1, '#040708'); x.fillStyle = g; x.fillRect(0, 1000, 1080, 920);
      x.textAlign = 'center'; x.fillStyle = '#dee4ea'; x.font = '900 66px ' + F; x.fillText(q.sobre.toUpperCase(), 540, 190);
      var dos = q.titulo.length > 1, y = dos ? 1290 : q.filas ? 1330 : 1390, m = dos ? 205 : 250; q.titulo.forEach(function (l) { x.font = '900 ' + m + 'px ' + F; var w = x.measureText(l.toUpperCase()).width; if (w > 960) m = Math.floor(m * 960 / w); }); y += m * .1;
      q.titulo.forEach(function (l) { x.font = '900 ' + m + 'px ' + F; g = x.createLinearGradient(0, y - m * .75, 0, y); g.addColorStop(0, '#dcfaf4'); g.addColorStop(1, '#4dc9b6'); x.fillStyle = g; x.fillText(l.toUpperCase(), 540, y); y += m * .86; }); y -= m * .86;
      function parte(t, w) { var o = [], l = ''; t.split(' ').forEach(function (p) { if (l && x.measureText(l + ' ' + p).width > w) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; }); o.push(l); return o; }
      y += 78; x.fillStyle = '#dee4ea'; x.font = '500 42px ' + T; parte(q.frase, 860).forEach(function (l) { x.fillText(l, 540, y); y += 56; }); if (q.filas) { y += 62; q.filas.forEach(function (f, i) { var X = 230 + i * 310; x.fillStyle = 'rgba(222,228,234,.66)'; x.font = '500 30px ' + T; x.fillText(f[0], X, y); x.fillStyle = '#4dc9b6'; x.font = '900 76px ' + F; x.fillText(f[1].toUpperCase(), X, y + 78); }); } if (q.dato) { x.fillStyle = '#4dc9b6'; x.fillText(q.dato, 540, y + 14); }
      if (r[2]) { var a = 74; x.drawImage(r[2], 540 - a / 2 * r[2].naturalWidth / r[2].naturalHeight, 1764, a * r[2].naturalWidth / r[2].naturalHeight, a); } x.fillStyle = 'rgba(222,228,234,.72)'; x.font = '500 30px ' + T; x.fillText('area69studios.github.io/JOHN-JOHNSON-V', 540, 1886);
      return new Promise(function (si) { c.toBlob(function (b) { c.width = c.height = 0; si(b); }, 'image/jpeg', .92); });
    });
  }
  function comparte(bt, q, nombre, texto) { // la imagen se prepara antes: en el iPhone hay que compartir en el mismo toque
    var f = null, pide = false; bt.disabled = true; cartel(q).then(function (b) { if (!b) { bt.remove(); return; } f = new File([b], nombre, { type: 'image/jpeg' }); bt.disabled = false; });
    var puede = function () { return movil && navigator.canShare && navigator.canShare({ files: [f] }); }; if (!(movil && navigator.share)) bt.textContent = 'Descargar imagen';
    bt.addEventListener('click', function () {
      if (!f || pide) return; if (puede()) { pide = true; navigator.share({ files: [f], text: texto }).catch(function () {}).then(function () { pide = false; }); return; }
      var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = nombre; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    });
  }

  /* ---------- récords de todos (Firebase por REST, la misma base que la web del IV) ---------- */
  // cada navegador guarda una fila, {n: apodo, t: ms}; las que llevan el mismo apodo son la misma persona (móvil y ordenador) y se enseñan como una, con la mejor marca. La prioridad es el tiempo: así se piden ya ordenados sin tocar las reglas de la base
  // q (de cada juego): db ruta en la base · lo, hi marcas posibles (siempre gana la más baja) · env dónde se apunta lo ya enviado · mio() y pon(t) la marca de este navegador · ve(t) cómo se escribe
  var DB = 'https://jjiv-35527-default-rtdb.firebaseio.com/', FEO = /put[ao]|mierd|cabr[oó]n|gilipoll|maric[oó]n|zorra|polla|co[nñ]o|folla|nazi|hitler|nigg|fuck|bitch/i;
  function lee(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function yo() { var i = lee('jjid'); if (!/^[a-z0-9]{12,}$/.test(i)) { i = ''; while (i.length < 20) i += Math.random().toString(36).slice(2); i = i.slice(0, 20); guarda('jjid', i); } return i; }
  function limpio(n) { return String(n || '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }
  function pideDB(u, op) { var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 9000); op = op || {}; if (c) op.signal = c.signal; return fetch(u, op).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; }); }
  function lista(q) { return pideDB(DB + q.db + '.json?orderBy=%22%24priority%22&startAt=' + q.lo + '&limitToFirst=100').then(function (j) { return Object.keys(j || {}).map(function (k) { var r = j[k] || {}; return { k: k, n: limpio(r.n), t: Math.round(r.t) }; }).filter(function (r) { return r.n && !FEO.test(r.n) && r.t >= q.lo && r.t <= q.hi; }).sort(function (a, b) { return a.t - b.t; }); }); }
  function junta(L) { var de = {}, S = []; L.forEach(function (r) { var g = de['$' + r.n]; if (g) { g.ks.push(r.k); return; } S.push(de['$' + r.n] = { n: r.n, t: r.t, ks: [r.k] }); }); return S; } // viene ordenada: la primera de cada apodo es la mejor
  function apunta(q, n, t) { return pideDB(DB + q.db + '/' + yo() + '.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n: n, t: t, '.priority': t }) }).then(function () { guarda('jjnombre', n); guarda(q.env, t); }); }

  // los diez mejores, y tu fila aunque no estés entre ellos
  function tablaRecords(o, q, jugar, edita) {
    var mio = q.mio(), nombre = lee('jjnombre'), vez = tablaRecords.vez = (tablaRecords.vez || 0) + 1, otra = function (e) { tablaRecords(o, q, jugar, e); };
    var p = pon(o, '<h2>' + q.titulo + '</h2><div class="du-li" aria-live="polite"></div><div class="du-yo"></div><div class="mg-bo"><button type="button" class="mg-1">Jugar</button></div>'), li = p.querySelector('.du-li'), pie = p.querySelector('.du-yo'), quita = window.JJCarga ? JJCarga(li, '72px') : function () {};
    p.querySelector('.mg-1').addEventListener('click', jugar);
    function sigue() { return vez === tablaRecords.vez && li.isConnected; }
    function fallo() { if (!sigue()) return; quita(); li.innerHTML = '<p>Ahora mismo no se pueden cargar los récords.</p>'; var b = crea('button', 'du-rt', 'Reintentar'); b.type = 'button'; b.addEventListener('click', function () { otra(); }); li.appendChild(b); }
    function formulario() {
      pie.innerHTML = '<form><label for="duNo">' + q.tuya + ': <b>' + q.ve(mio) + '</b></label><div><input id="duNo" type="text" maxlength="16" placeholder="Tu apodo" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button type="submit">Guardar</button></div><p role="status"></p></form>';
      var f = pie.firstChild, i = f.querySelector('input'), b = f.querySelector('button'), av = f.querySelector('p'); i.value = nombre; if (edita && !movil) i.focus({ preventScroll: true });
      f.addEventListener('submit', function (e) { e.preventDefault(); var n = limpio(i.value); if (n.length < 2) { av.textContent = 'Escribe un apodo de al menos dos letras.'; return; } if (FEO.test(n)) { av.textContent = 'Ese apodo no puede salir aquí. Prueba con otro.'; return; } b.disabled = true; av.textContent = ''; apunta(q, n, mio).then(function () { if (sigue()) otra(); }, function () { b.disabled = false; av.textContent = 'No se ha podido guardar. Prueba otra vez.'; }); });
    }
    function pinta(L) {
      if (!sigue()) return; quita(); li.innerHTML = ''; var id = yo(), pos = -1, fila = L.filter(function (r) { return r.k === id; })[0]; if (fila) nombre = nombre || fila.n; L = junta(L); L.forEach(function (r, i) { if (r.ks.indexOf(id) >= 0 || pos < 0 && nombre && r.n === nombre) pos = i; });
      if (fila && (!mio || fila.t < mio)) { mio = fila.t; q.pon(mio); guarda(q.env, mio); } // si en la lista tienes una marca mejor que la de este navegador, vale la de la lista
      if (!L.length) li.appendChild(crea('p', '', 'Todavía no hay nadie. El primer puesto está libre.'));
      else { var ol = crea('ol'); L.forEach(function (r, i) { if (i > 9 && i !== pos) return; var f = crea('li', (i === pos ? 'yo' : '') + (i > 9 ? ' lejos' : ''), '<span></span><b></b><i></i>'); f.children[0].textContent = i + 1; f.children[1].textContent = r.n; f.children[2].textContent = q.ve(r.t); ol.appendChild(f); }); li.appendChild(ol); }
      if (!mio && pos >= 0) { pie.innerHTML = '<p>Vas en el puesto <b>' + (pos + 1) + '</b>.</p>'; return; } if (!mio) { pie.innerHTML = '<p>' + q.falta + '</p>'; return; } if (edita || !nombre || +lee(q.env) !== mio) { formulario(); return; }
      pie.innerHTML = '<p>' + (pos < 0 ? 'Con <b>' + q.ve(mio) + '</b> estás fuera de los cien primeros.' : 'Vas en el puesto <b>' + (pos + 1) + '</b>.') + ' <button type="button" class="du-ca">Cambiar apodo</button></p>'; pie.querySelector('button').addEventListener('click', function () { otra(true); });
    }
    // si ya tienes apodo y has mejorado, tu marca se sube sola
    (nombre && mio && +lee(q.env) !== mio ? apunta(q, nombre, mio).catch(function () {}) : Promise.resolve()).then(function () { return lista(q); }).then(pinta).catch(fallo);
  }
  function conRecords(q, b, abre) { // el botón «Récords» solo sale si la tabla de ese juego responde
    b.hidden = true; q.hay = q.hay || lista(q).then(function () { return true; }, function () { q.hay = null; return false; }); q.hay.then(function (si) { b.hidden = !si; }); b.addEventListener('click', abre);
  }
  function copia(b, url, d) { // copia un enlace de reto y lo dice en el propio botón
    var antes = b.textContent, ok = function () { b.textContent = 'Enlace copiado'; setTimeout(function () { b.textContent = antes; }, 2200); }, a = function () { var i = crea('textarea'); i.value = url; i.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text'; d.appendChild(i); i.focus({ preventScroll: true }); i.select(); var y = false; try { y = document.execCommand('copy'); } catch (e) {} i.remove(); b.focus({ preventScroll: true }); if (y) ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, a); else a();
  }
  function llega(f) { // quien entra con un enlace de reto va directo al juego cuando acaba la intro
    var mira = setInterval(function () { if (root.classList.contains('intro-on') || root.classList.contains('fly') || document.hidden) return; clearInterval(mira); setTimeout(function () { if (!A) f(); }, 900); }, 200); if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
  }

  /* ---------- duelo ---------- */
  // lo que tarda John en cada asalto (ms). Quien le gana los tres desbloquea la revancha
  var JOHN = [520, 410, 320], REVANCHA = [330, 290, 255];
  var CARTA = [['Cuando quieras, figura.', 'Esa era de calentamiento.', 'Vale. Ya no me hace gracia.'], ['Ahora con las dos manos.', 'Te estoy viendo pestañear.', 'Ve despidiéndote del récord.']];
  function rango(t) { return t < 200 ? 'Mano fantasma' : t < 240 ? 'Leyenda de Costa Sur' : t < 285 ? 'Gatillo fácil' : t < 340 ? 'Forajido con papeles' : t < 420 ? 'Ayudante del sheriff' : 'Abuelo con escopeta'; }
  var MARCA = { db: 'jj5_duelo_v1', lo: 70, hi: 999, env: 'jjenviado', titulo: 'Los más <em>rápidos</em>', tuya: 'Tu mejor disparo', falta: 'Gana un asalto a John y podrás apuntarte.', mio: function () { return +lee('jjduelo') || 0; }, pon: function (t) { guarda('jjduelo', t); }, ve: function (t) { return t + ' ms'; } };
  var RETO = (function () { var m = /[?&]duelo=(\d{2,4})(?:&|$)/.exec(location.search), n = m ? +m[1] : 0; return n >= 70 && n <= 999 ? n : 0; })(); // enlace de reto: ?duelo=243
  var BALA = '<svg viewBox="0 0 12 34" aria-hidden="true"><path d="M1.5 12C1.5 6 4 1.5 6 .8 8 1.5 10.5 6 10.5 12Z"/><path d="M1 13.5h10V29H1zM.4 30.4h11.2v3H.4z"/></svg>';

  function duelo() {
    var o = abre('du', 'Duelo contra John Johnson'), d = o.d, es = d.querySelector('.jg-es'), fase = '', asalto = 0, duro = false, T = [], tm = [], t0 = 0, ya = 0, pide = 0, suyo = 0, fx = null, motas = [];
    var gr = crea('canvas', 'du-gr'), po = crea('canvas', 'du-po'), hu = crea('div', 'du-hu', BALA + BALA + BALA), x = gr.getContext('2d'), z = po.getContext('2d'), DP = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
    es.insertBefore(po, o.pj); d.insertBefore(gr, o.tx); d.insertBefore(crea('i', 'du-ba a'), o.tx); d.insertBefore(crea('i', 'du-ba b'), o.tx); d.insertBefore(hu, o.tx); hu.setAttribute('aria-hidden', 'true');
    o.figura('jj'); suena('sala'); var VOZ = 'voces/john-gana.mp3?v=1', calla = null; if (window.JJSonido && JJSonido.voz) JJSonido.voz(VOZ); // lo que dice John cuando te gana un asalto
    function oculta() { if (document.hidden && (fase === 'carta' || fase === 'espera' || fase === 'fuego')) inicio(); }
    document.addEventListener('visibilitychange', oculta); o.alCerrar = function () { limpia(); document.removeEventListener('visibilitychange', oculta); };
    function luego(f, ms) { tm.push(setTimeout(f, ms)); }
    function limpia() { tm.forEach(clearTimeout); tm = []; pide = 0; if (calla) { calla(); calla = null; } }
    function estado(c) { d.className = 'jg du on ' + c; }
    function plano(c) { d.classList.remove('p-ojos', 'p-boca', 'p-lejos', 'p-amago'); if (c) d.classList.add(c); }

    o.cuadro = function (now) {
      var e = fase === 'espera'; o.ax = Math.sin(now * (e ? .0011 : .0006)) * (e ? .10 : .07); o.lx = e ? -.5 + Math.sin(now * .0007) * .3 : 0;
      if (pide === 1) { d.classList.remove('p-ojos', 'p-boca', 'p-lejos', 'p-amago'); d.classList.add('fuego'); pide = 2; }
      else if (pide === 2) { t0 = now; pide = 3; luego(function () { if (fase === 'fuego') acaba('cae'); }, suyo + 130); } // el reloj empieza en el cuadro en que ya se ve. Los 130 ms de más son para ver por cuánto has llegado tarde
      if (!calmo) polvo(now); if (fx) fx(now);
    };
    // polvo que arrastra el viento, siempre por detrás de John
    function polvo(now) {
      var W = Math.round(innerWidth / 2), H = Math.round(d.clientHeight / 2), i; if (po.width !== W || po.height !== H) { po.width = W; po.height = H; motas = []; for (i = 0; i < 46; i++) motas.push([Math.random() * W, H * (.35 + .65 * Math.sqrt(Math.random())), .4 + Math.random() * 1.6, Math.random() * 7]); }
      z.clearRect(0, 0, W, H); if (d.classList.contains('duda')) return; var v = fase === 'espera' ? 2.1 : .7; z.lineCap = 'round';
      motas.forEach(function (m) { m[0] += m[2] * v; if (m[0] > W + 20) { m[0] = -20; } var y = m[1] + Math.sin(now * .0009 + m[3]) * 6; z.strokeStyle = 'rgba(150,232,216,' + (.05 + m[2] * .07) + ')'; z.lineWidth = .4 + m[2] * .3; z.beginPath(); z.moveTo(m[0], y); z.lineTo(m[0] - 2 - m[2] * v * 5, y); z.stroke(); });
    }
    function lienzo() { gr.width = Math.round(innerWidth * DP); gr.height = Math.round(d.clientHeight * DP); }
    function borra() { fx = null; gr.width = gr.height = 0; }

    function inicio() {
      limpia(); borra(); fase = ''; asalto = 0; T = []; estado(''); var mejor = 0; try { mejor = +localStorage.getItem('jjduelo') || 0; } catch (e) {}
      var p = pon(o, '<h2>Duelo contra <em>John</em></h2>' + (RETO ? '<p class="du-re">Te han retado con <b>' + RETO + ' ms</b></p>' : '') + '<p>Tres asaltos, y en cada uno desenfunda más rápido. Cuando se haga la luz, ' + (movil ? 'toca la pantalla' : 'haz clic o pulsa espacio') + '. Si te adelantas, pierdes, así que no te fíes de cualquier ruido.</p>' + (mejor ? '<p class="jg-da">Tu récord: <b>' + mejor + ' ms</b></p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Empezar</button><button type="button" class="du-rc">Récords</button></div>');
      p.querySelector('.mg-1').addEventListener('click', function () { nuevo(false); }); p.querySelector('.du-rc').addEventListener('click', function () { records(); });
    }
    function records() { limpia(); borra(); fase = 'records'; estado('rec'); tablaRecords(o, MARCA, function () { nuevo(false); }); }
    function nuevo(r) { duro = r; asalto = 0; T = []; ronda(); }

    function ronda() {
      limpia(); borra(); fase = 'carta'; estado('juega carta'); [].forEach.call(hu.children, function (b, i) { b.setAttribute('class', i < asalto ? 'g' : i === asalto ? 'y' : ''); });
      pon(o, '<h2>Asalto ' + (asalto + 1) + '</h2><p>«' + CARTA[duro ? 1 : 0][asalto] + '»</p>'); if (document.activeElement) document.activeElement.blur(); suena('campana');
      luego(function sigue() { if (o.listo) espera(); else luego(sigue, 200); }, 1900);
    }
    function espera() {
      fase = 'espera'; d.classList.remove('carta'); o.tx.innerHTML = ''; suyo = (duro ? REVANCHA : JOHN)[asalto] + Math.random() * 30 - 15; ya = performance.now();
      // planos cortos, como en una del oeste. La espera nunca dura lo mismo, y desde el segundo asalto John puede amagar
      var fin = 2800 + Math.random() * 3800, L = ['p-ojos', 'p-lejos', 'p-boca'], n = Math.floor(Math.random() * 3), t = 1000 + Math.random() * 400, C = [], am = asalto || duro ? (Math.random() < .8 ? 1 : 0) : 0, k;
      plano('p-lejos'); while (t < fin - 550) { C.push(t); t += 900 + Math.random() * 500; } if (C.length < 2) am = 0; k = am ? 1 + Math.floor(Math.random() * (C.length - 1)) : -1;
      C.forEach(function (c, i) { luego(function () { if (i === k) { plano('p-amago'); suena('amago'); } else plano(L[n++ % 3]); }, c); });
      suena('viento', fin / 1000); (function late(a) { if (a > fin - 250) return; luego(function () { suena('latido', .35 + Math.min(.45, a / 9000)); }, a); late(a + Math.max(520, 1000 - a * .085)); })(150);
      luego(function () { fase = 'fuego'; pide = 1; suena('senal'); o.tx.innerHTML = '<p class="du-fu">Dispara</p>'; }, fin);
    }
    function dispara(e) {
      if (fase === 'espera') { if (performance.now() - ya > 300) acaba('antes'); return; } if (fase !== 'fuego') return;
      var t = pide === 3 ? Math.round((e.timeStamp || performance.now()) - t0) : 0; if (t < 70) acaba('antes'); else acaba(t < suyo ? 'gana' : 'tarde', t);
    }

    // tu bala: un trazo hacia el pecho y chispas
    function bala() {
      lienzo(); var W = gr.width, H = gr.height, u = Math.max(W, H) / 1000, ax = W * .5, ay = H * 1.05, bx = W * .5, by = H * (innerWidth < d.clientHeight ? .52 : .74), a = performance.now(), S = []; for (var i = 0; i < 30; i++) { var g = Math.random() * 6.283, v = 60 + Math.random() * 300; S.push([Math.cos(g) * v, Math.sin(g) * v - 80, .3 + Math.random() * .4]); }
      fx = function (now) {
        var s = Math.max(0, (now - a) / 1000), q = Math.min(1, s / .09), r = Math.max(0, q - .55); x.clearRect(0, 0, W, H); if (s > .8) { fx = null; return; } x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
        if (s < .26) { var k = 1 - Math.max(0, s - .09) / .17; [[14, .18], [5, .5], [1.8, 1]].forEach(function (l) { x.strokeStyle = 'rgba(190,255,243,' + l[1] * k + ')'; x.lineWidth = l[0] * u; x.beginPath(); x.moveTo(ax + (bx - ax) * r, ay + (by - ay) * r); x.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q); x.stroke(); }); }
        if (s > .08) S.forEach(function (c) { var n = s - .08, f = 1 - n / c[2]; if (f <= 0) return; var X = bx + c[0] * n * u, Y = by + (c[1] * n + 420 * n * n) * u; x.strokeStyle = 'rgba(180,250,238,' + f + ')'; x.lineWidth = 2 * f * u; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - c[0] * .025 * u, Y - (c[1] + 840 * n) * .025 * u); x.stroke(); });
        x.globalCompositeOperation = 'source-over';
      };
    }
    // su bala da en el cristal de la pantalla: se agrieta y saltan trozos
    function grieta() {
      lienzo(); var W = gr.width, H = gr.height, u = Math.max(W, H) / 1000, cx = W * (.40 + Math.random() * .2), cy = H * (.17 + Math.random() * .07), N = 19, R = [], Z = [], i, j, b = document.createElement('canvas'), y = b.getContext('2d'); b.width = W; b.height = H; y.lineCap = 'round';
      for (i = 0; i < N; i++) { var a = (i + Math.random() * .7) / N * 6.283, l = [[cx + Math.cos(a) * 9 * u, cy + Math.sin(a) * 9 * u]], r = 9; while (r < 1300) { r += 18 + r * .32 * (.6 + Math.random()); a += (Math.random() - .5) * .10; l.push([cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u]); if (r > 320 && Math.random() < .16) break; } R.push(l); }
      function forma(c, p) { c.beginPath(); p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); }
      R.forEach(function (l, i) { for (j = 1; j < l.length; j++) { y.strokeStyle = 'rgba(205,255,246,' + (.85 / (1 + j * .22)) + ')'; y.lineWidth = u * (2.1 / (1 + j * .3) + .35); y.beginPath(); y.moveTo(l[j - 1][0], l[j - 1][1]); y.lineTo(l[j][0], l[j][1]); y.stroke(); var q = R[(i + 1) % N], P; if (j < 8 && q[j] && Math.random() < .62) { P = [l[j], q[j], q[j - 1], l[j - 1]]; y.globalAlpha = .7 / (1 + j * .3); y.beginPath(); y.moveTo(l[j][0], l[j][1]); y.lineTo(q[j][0], q[j][1]); y.stroke(); y.globalAlpha = 1;
        if (j > 1 && j < 7 && Math.random() < .38) { y.fillStyle = 'rgba(0,3,3,.5)'; forma(y, P); y.fill(); var mx = 0, my = 0; P.forEach(function (q) { mx += q[0] / 4; my += q[1] / 4; }); Z.push({ x: mx, y: my, p: P.map(function (q) { return [q[0] - mx, q[1] - my]; }), vx: (mx - cx) * (.5 + Math.random()), vy: -60 * u - Math.random() * 160 * u, g: (Math.random() - .5) * 5, a: .16 + Math.random() * .3, e: Math.random() * .16 }); }
        else { y.fillStyle = 'rgba(160,240,226,' + Math.random() * .10 + ')'; forma(y, P); y.fill(); } } } });
      var g = y.createRadialGradient(cx, cy, 0, cx, cy, 26 * u); g.addColorStop(0, '#000'); g.addColorStop(.42, '#010303'); g.addColorStop(.5, 'rgba(210,255,247,.85)'); g.addColorStop(1, 'rgba(210,255,247,0)'); y.fillStyle = g; y.beginPath(); y.arc(cx, cy, 26 * u, 0, 7); y.fill();
      var t1 = performance.now(); suena('cristal'); if (calmo) { x.drawImage(b, 0, 0); return; }
      fx = function (now) {
        var s = Math.max(0, (now - t1) / 1000); x.clearRect(0, 0, W, H); x.drawImage(b, 0, 0); if (s > 1.7) { fx = null; b.width = b.height = 0; return; }
        Z.forEach(function (c) { var n = Math.max(0, s - c.e), f = c.g * n, C = Math.cos(f), S = Math.sin(f), k = Math.cos(f * 1.7), X = c.x + c.vx * n, Y = c.y + c.vy * n + 1150 * u * n * n; if (Y > H * 1.2) return; forma(x, c.p.map(function (q) { return [X + (q[0] * C - q[1] * S) * k, Y + q[0] * S + q[1] * C]; })); x.fillStyle = 'rgba(170,246,232,' + c.a * (.45 + .55 * Math.abs(k)) + ')'; x.fill(); x.strokeStyle = 'rgba(225,255,250,.7)'; x.lineWidth = u; x.stroke(); });
      };
    }

    // como: gana · tarde (has disparado, pero después) · cae (ni has llegado) · antes (te has adelantado)
    function acaba(como, t) {
      var gana = como === 'gana', dudas = gana || como === 'tarde'; fase = 'fin'; limpia(); o.tx.innerHTML = ''; T.push({ t: t || 0, j: Math.round(suyo), g: gana, a: como === 'antes' });
      if (gana) try { var m = +localStorage.getItem('jjduelo') || 1e9; if (t < m) { localStorage.setItem('jjduelo', t); T.nuevo = m < 1e9; } } catch (e) {}
      if (dudas) { // los dos disparan a la vez y, por un momento, no se sabe quién ha dado a quién
        estado('duda fl'); suena('disparo'); if (!calmo) bala(); luego(function () { suena('disparo'); }, 120); if (movil && navigator.vibrate) navigator.vibrate(40); luego(function () { gana ? cae() : dado(); }, 1150);
      } else if (como === 'antes') { estado('fuego'); luego(function () { suena('disparo'); dado(true); }, 280); } else { suena('disparo'); dado(true); }
      function cae() { fx = null; estado('fuego cae'); suena('caida'); dispatchEvent(new CustomEvent('jjsacude', { detail: { x: 1.4, y: -1 } })); luego(cuenta, 1050); }
      function dado(luz) { estado('fuego muerto' + (luz ? ' fl' : '')); grieta(); if (movil && navigator.vibrate) navigator.vibrate(260); luego(function () { if (window.JJSonido && JJSonido.voz) calla = JJSonido.voz(VOZ, .9); }, 420); luego(cuenta, 2450); }
      function cuenta() { if (gana && asalto < 2) entre(t); else final(como); }
    }
    function sube(el, t) { if (calmo) { el.firstChild.nodeValue = t; return; } var a = performance.now(); (function f() { var q = Math.min(1, (performance.now() - a) / 650); el.firstChild.nodeValue = Math.round(t * (1 - Math.pow(1 - q, 3))); if (q < 1 && el.isConnected) requestAnimationFrame(f); })(); }
    function entre(t) {
      var p = pon(o, '<p class="du-ms">0<i> ms</i></p><h2>Sigues en pie</h2><p>Le has sacado ' + Math.max(1, Math.round(suyo - t)) + ' ms. Se está levantando, y ahora va más en serio.</p><div class="mg-bo"><button type="button" class="mg-1">Asalto ' + (asalto + 2) + '</button></div>');
      sube(p.querySelector('.du-ms'), t); p.querySelector('.mg-1').addEventListener('click', function () { asalto++; ronda(); });
    }
    function tabla() { // los asaltos jugados: tu barra y la suya
      var M = 0; T.forEach(function (r) { M = Math.max(M, r.t, r.j); });
      return '<ol class="du-ta">' + T.map(function (r, i) { return '<li class="' + (r.g ? 'g' : '') + '"><span>Asalto ' + (i + 1) + '</span><div><u style="width:' + (r.t ? r.t / M * 100 : 0) + '%"></u><u class="j" style="width:' + (r.a ? 0 : r.j / M * 100) + '%"></u></div><b>' + (r.t ? r.t + ' ms' : r.a ? 'Antes' : 'Tarde') + '</b><i>' + (r.a ? 'John, sin prisa' : 'John ' + r.j + ' ms') + '</i></li>'; }).join('') + '</ol>';
    }
    function final(como) {
      var gana = como === 'gana', B = T.filter(function (r) { return r.g; }).map(function (r) { return r.t; }), mejor = B.length ? Math.min.apply(0, B) : 0, u = T[T.length - 1];
      var h = gana ? (duro ? 'Eres más rápido que <em>John</em>' : 'Has ganado a <em>John</em>') : como === 'antes' ? 'Te has adelantado' : 'John te ha dado';
      var s = gana ? (duro ? 'Tres de tres, otra vez. Ha pedido que esto no salga en el capítulo.' : 'Tres de tres. Él dirá que le daba el sol en los ojos.') : como === 'antes' ? 'En un duelo no se dispara antes de tiempo. Y menos con él delante.' : como === 'tarde' ? 'Has llegado ' + Math.max(1, Math.round(u.t - suyo)) + ' ms tarde. Ha faltado un pestañeo.' : 'Ni te ha dado tiempo a desenfundar.';
      var r = RETO && mejor ? (mejor < RETO ? 'Has bajado el reto de ' + RETO + ' ms por ' + (RETO - mejor) + '.' : mejor === RETO ? 'Has clavado el reto: ' + RETO + ' ms.' : 'El reto eran ' + RETO + ' ms. Te faltan ' + (mejor - RETO) + '.') : '';
      var p = pon(o, (mejor ? '<p class="du-ms">0<i> ms</i></p><p class="du-ra">' + rango(mejor) + (T.nuevo ? '<span>Nuevo récord</span>' : '') + '</p>' : '') + '<h2>' + h + '</h2><p>' + s + '</p>' + (r ? '<p class="du-re">' + r + '</p>' : '') + tabla() + '<div class="mg-bo"><button type="button" class="mg-1">' + (gana ? 'La revancha' : 'Otra vez') + '</button>' + (mejor ? '<button type="button" class="du-rc">' + (!lee('jjnombre') ? 'Apuntarme' : 'Récords') + '</button><button type="button" class="jg-c">Compartir</button><button type="button" class="du-en">Copiar reto</button>' : '<button type="button" class="du-rc">Récords</button>') + '</div>'); d.classList.add('fi'); p.querySelector('.du-rc').addEventListener('click', function () { records(); });
      if (lee('jjnombre') && +lee('jjduelo') && lee('jjenviado') !== lee('jjduelo')) apunta(lee('jjnombre'), +lee('jjduelo')).catch(function () {});
      p.querySelector('.mg-1').addEventListener('click', function () { nuevo(gana || duro); }); if (!mejor) return; sube(p.querySelector('.du-ms'), mejor);
      var url = location.origin + location.pathname + '?duelo=' + mejor, texto = (gana ? 'He ganado a John Johnson. ' : '') + 'Mi mejor disparo: ' + mejor + ' ms. ¿Lo bajas? ' + url;
      comparte(p.querySelector('.jg-c'), { id: 'jj', sobre: 'Duelo contra John Johnson', titulo: [mejor + ' ms'], frase: 'Rango: ' + rango(mejor).toLowerCase().replace('costa sur', 'Costa Sur') + '. ¿Tú cuánto tardas?', filas: [0, 1, 2].map(function (i) { var r = T[i]; return ['Asalto ' + (i + 1), r && r.g ? r.t + ' ms' : r ? 'Caído' : '–']; }) }, 'duelo-john-johnson.jpg', texto);
      p.querySelector('.du-en').addEventListener('click', function () { copia(this, url, d); });
    }
    d.addEventListener('pointerdown', function (e) { if (e.button || (e.target.closest && e.target.closest('button'))) return; if (fase === 'carta') e.preventDefault(); if (fase === 'espera' || fase === 'fuego') { e.preventDefault(); dispara(e); } });
    o.tecla = function (e) { if (e.key !== ' ' && e.key !== 'Enter') return false; if (fase === 'carta') { e.preventDefault(); return true; } if (fase !== 'espera' && fase !== 'fuego') return false; e.preventDefault(); if (!e.repeat) dispara(e); return true; };
    inicio();
  }
  if (RETO) llega(duelo);

  /* ---------- ¿quién eres? ---------- */
  // cada respuesta: texto, personaje que suma y, si lo hay, a quién le da un poco
  var PREG = [
    ['El coche de la huida no arranca.', [['Le pego un tiro al motor. Por educación.', 0], ['Lo abro, lo reviso y apunto la avería en una libreta.', 1], ['Le pongo dinamita detrás. Arrancar, arranca.', 2], ['Ya estoy al volante. Nadie me ha visto subir.', 5]]],
    ['Tienes que entrar en casa de los Krüger.', [['Por el tejado. Salgo antes de que se enfríe el café.', 3], ['Por la puerta. Con la puerta por delante.', 4], ['Desde el sofá. Sus cámaras ya son mías.', 6], ['Llamo al timbre y digo que vengo por lo del agua.', 0, 2]]],
    ['¿Qué llevas siempre encima?', [['Una grabadora y pilas de repuesto.', 1, 6], ['Algo afilado. No preguntes dónde.', 3, 4], ['Cable, cinta y una idea malísima.', 2, 6], ['Nada. No tengo bolsillos. Ni piel.', 5]]],
    ['Alguien del grupo la ha liado.', [['He sido yo. Y lo volvería a hacer.', 0, 2], ['Me pongo delante y que pasen de uno en uno.', 4, 3], ['Borro las grabaciones antes de que pregunten.', 6, 1], ['Me quedo mirando a la pared. Un buen rato.', 5]]],
    ['El golpe ha salido bien. ¿Cómo lo celebras?', [['Limpio el equipo. Mañana hay otro.', 4, 1], ['Con fuegos artificiales. Caseros.', 2, 0], ['Me voy sin despedirme. Ya me llegará mi parte.', 3, 6], ['Cuento el dinero dos veces y redacto el informe.', 1, 6]]]
  ];
  var DICE = ['No tienes un plan. Tienes puntería y mucha cara.', 'Alguien tiene que leerse las instrucciones. Te ha tocado.', 'Contigo todo tiene arreglo, y casi todo explota.', 'Cuando alguien te oye llegar, ya te has ido.', 'No levantas la voz. Nunca te ha hecho falta.', 'Nadie te ha visto moverte. Y, sin embargo, aquí estás.', 'Nadie sabe dónde estás. Tú sabes dónde están los demás.'];
  function gana(R) { // R: qué respuesta se ha dado en cada pregunta
    var p = [0, 0, 0, 0, 0, 0, 0], ult = [0, 0, 0, 0, 0, 0, 0]; R.forEach(function (r, i) { var q = PREG[i][1][r]; p[q[1]] += q[1] === 6 ? 2.5 : 2; ult[q[1]] = i + 1; if (q[2] !== undefined) p[q[2]] += .9; });
    var o = [0, 1, 2, 3, 4, 5, 6].sort(function (a, b) { return p[b] - p[a] || ult[b] - ult[a]; }); return { yo: o[0], otro: o[1], por: Math.min(99, Math.round(50 + p[o[0]] * 5 + (R[0] * 3 + R[4]) % 5)) };
  }
  function test() {
    var o = abre('qe', '¿Quién eres de Costa Sur?'), R = []; suena('abrir');
    o.cuadro = function (now) { var q = o.llega ? Math.min(1, (now - o.llega) / 1700) : 1; o.ax = Math.sin(now * .0007) * .13 * q - .25 * Math.pow(1 - q, 3); o.lx = .5 * Math.pow(1 - q, 3) + Math.sin(now * .0005) * .35; if (o.listo && !o.llega && o.id) { o.llega = now; o.d.classList.add('sale'); suena('personaje', IDS.indexOf(o.id)); } };
    function pregunta(i) {
      var q = PREG[i], p = pon(o, '<p class="qe-n" aria-label="Pregunta ' + (i + 1) + ' de 5">' + PREG.map(function (_, j) { return '<i' + (j <= i ? ' class="on"' : '') + '></i>'; }).join('') + '</p><h2>' + q[0] + '</h2><div class="qe-r">' + q[1].map(function (r, j) { return '<button type="button" data-r="' + j + '">' + r[0] + '</button>'; }).join('') + '</div>');
      [].forEach.call(p.querySelectorAll('.qe-r button'), function (b) { b.addEventListener('click', function () { if (R.length > i) return; R.push(+b.dataset.r); b.classList.add('si'); setTimeout(function () { if (!o.vivo) return; if (i < 4) pregunta(i + 1); else sale(); }, 320); }); });
    }
    function sale() {
      var g = gana(R), id = IDS[g.yo]; o.d.classList.add('res'); o.listo = false; o.llega = 0; o.figura(id);
      var p = pon(o, '<p class="qe-er">Eres</p><h2>' + NOM[g.yo] + '</h2><p>' + DICE[g.yo] + '</p><p class="jg-da">Coincidencia: <b>' + g.por + ' %</b></p><p class="jg-da">Darías el golpe con <b>' + NOM[g.otro] + '</b></p><div class="mg-bo"><button type="button" class="mg-1 jg-c">Compartir</button><button type="button" class="qe-o">Repetir</button></div>');
      p.querySelector('.qe-o').addEventListener('click', function () { R = []; if (o.fig) { o.fig.fin(); o.fig = null; } var im = o.pj.querySelector('img'); if (im) im.remove(); o.id = null; o.quita(); o.d.classList.remove('res', 'sale'); pregunta(0); });
      comparte(p.querySelector('.jg-c'), { id: id, sobre: '¿Quién eres de Costa Sur?', titulo: NOM[g.yo].split(' '), frase: DICE[g.yo], dato: 'Coincidencia: ' + g.por + ' %' }, 'costa-sur-' + id + '.jpg', 'Soy ' + NOM[g.yo] + '. ¿Quién eres tú de Costa Sur?');
    }
    pregunta(0);
  }

  /* ---------- por dónde se entra ---------- */
  var L = sec.querySelector('#sf-jj .sf-l'), H = sec.querySelector('.sel-head'), F = document.querySelector('.fin-btns');
  function boton(padre, c, t, f, antes) { if (!padre) return; var b = crea('button', c); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); padre.insertBefore(b, antes || null); }
  boton(L, 'jg-b', 'Retar a duelo', duelo); boton(H, 'jg-b jg-q', '¿Quién eres de Costa Sur?', test); boton(F, 'fin-q', '¿Quién eres de Costa Sur?', test, F && F.children[1]);
  window.JJJuegos = { abre: abre, pon: pon, crea: crea, carga: carga, comparte: comparte, boton: boton, conRecords: conRecords, tabla: tablaRecords, copia: copia, llega: llega, tiempos: JOHN, revancha: REVANCHA, duelo: duelo, test: test, gana: gana, cartel: cartel };
})();
