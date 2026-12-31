/* Votación del personaje favorito, en directo. Misma base Firebase que los récords (REST, sin claves), en jj5_juegos_v1/favorito.
   Cada navegador guarda una sola fila, {n: personaje, t: número}: el voto es n. Las reglas de esa ruta solo dejan reescribir una fila si t no sube,
   así que t empieza en 100000 y baja uno con cada cambio de voto; no significa nada más. Nadie puede borrar filas desde la web.
   Solo escucha con la sección cerca de la pantalla: la base admite un número limitado de conexiones a la vez. */
(function () {
  var sec = document.getElementById('votos'); if (!sec || !window.fetch) return;
  var URL_ = 'https://jjiv-35527-default-rtdb.firebaseio.com/jj5_juegos_v1/favorito', TOPE = 100000;
  var ol = sec.querySelector('.vo-l'), tot = sec.querySelector('.vo-tot span'), pie = sec.querySelector('.vo-yo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = [].map.call(ol.children, function (li, i) { return { id: li.getAttribute('data-v'), li: li, i: i, v: 0, pos: 0, b: li.querySelector('button'), nom: li.querySelector('strong').textContent + ' ' + li.querySelector('small').textContent }; }), DE = {}; L.forEach(function (c) { DE[c.id] = c; });
  var filas = null, es = null, cerca = false, sondeo = 0, reintento = 0, quita = null, encima = false, pend = 0, enviando = false, carta = '', aviso = '';
  function lee(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var yo = lee('jjid'); if (!/^[a-z0-9]{12,24}$/.test(yo)) { yo = ''; while (yo.length < 20) yo += Math.random().toString(36).slice(2); yo = yo.slice(0, 20); guarda('jjid', yo); } // el mismo identificador que en los récords
  function voto() { var f = filas && filas[yo]; return f && DE[f.n] ? f.n : ''; }
  function suena(n) { if (window.JJSonido) JJSonido(n); }

  /* ---------- pintar ---------- */
  function cuenta() { var T = 0; L.forEach(function (c) { c.v = 0; }); for (var k in filas) { var f = filas[k], c = f && DE[f.n]; if (c) { c.v++; T++; } } return T; }
  function pinta(ya) {
    if (!filas) return; var antes = L.map(function (c) { return c.v; }), T = cuenta(), max = Math.max.apply(null, L.map(function (c) { return c.v; })), mio = voto(), S = L.slice().sort(function (a, b) { return b.v - a.v || a.i - b.i; });
    S.forEach(function (c) { c.pos = c.v ? 1 + S.filter(function (o) { return o.v > c.v; }).length : 0; });
    L.forEach(function (c, i) {
      c.li.style.setProperty('--r', max ? (c.v / max).toFixed(4) : innerWidth > 900 ? .5 : 0); c.li.classList.toggle('es1', c.pos === 1); c.li.classList.toggle('mio', c.id === mio); c.b.setAttribute('aria-pressed', c.id === mio);
      numero(c, T ? Math.round(c.v / T * 100) : 0); c.li.querySelector('.vo-q').textContent = c.v === 1 ? '1 voto' : c.v.toLocaleString('es-ES') + ' votos'; c.li.querySelector('.vo-n').textContent = c.pos || ''; c.li.querySelector('.vo-b').textContent = c.id === mio ? 'Tu voto' : 'Votar';
      if (c.v > antes[i]) { if (pinta.ya) mas(c, c.v - antes[i]); brilla(c, pinta.ya ? 0 : i * 70); }
    });
    pinta.ya = true; tot.textContent = T ? (T === 1 ? '1 voto' : T.toLocaleString('es-ES') + ' votos') + ' en total' : 'Todavía no ha votado nadie. El primer voto puede ser el tuyo.'; estado(mio); ordena(S, ya);
  }
  function numero(c, n) { // el tanto por ciento cuenta hasta su sitio
    var e = c.li.querySelector('.vo-p'), de = c.por || 0, t0 = 0; c.por = n; clearInterval(c.tn); if (calmo || de === n || !cerca) { e.textContent = n + ' %'; return; }
    t0 = performance.now(); c.tn = setInterval(function () { var k = Math.min(1, (performance.now() - t0) / 900); k = 1 - Math.pow(1 - k, 3); e.textContent = Math.round(de + (n - de) * k) + ' %'; if (k === 1) clearInterval(c.tn); }, 33);
  }
  function brilla(c, ms) { if (calmo || !cerca) return; setTimeout(function () { c.li.classList.remove('sube'); void c.li.offsetWidth; c.li.classList.add('sube'); }, ms); setTimeout(function () { c.li.classList.remove('sube'); }, ms + 1400); }
  function mas(c, n) { if (calmo || !cerca) return; var e = c.li.querySelector('.vo-mas'); if (e) e.remove(); e = document.createElement('i'); e.className = 'vo-mas'; e.setAttribute('aria-hidden', 'true'); e.textContent = '+' + n; c.li.querySelector('.vo-c').appendChild(e); setTimeout(function () { e.remove(); }, 1500); }
  // el orden cambia con los votos; si tienes el ratón encima espera a que salgas, para que no se te mueva lo que vas a pulsar
  function ordena(S, ya) {
    if (S.every(function (c, i) { return ol.children[i] === c.li; })) { pend = 0; return; } if (encima && !ya) { pend = 1; return; } pend = 0;
    var R = S.map(function (c) { return [c.li.offsetLeft, c.li.offsetTop]; }), foco = document.activeElement; S.forEach(function (c) { ol.appendChild(c.li); }); if (ol.contains(foco) || L.some(function (c) { return c.b === foco; })) foco.focus({ preventScroll: true });
    if (calmo || !ol.animate) return;
    S.forEach(function (c, i) { var dx = R[i][0] - c.li.offsetLeft, dy = R[i][1] - c.li.offsetTop; if (Math.abs(dx) + Math.abs(dy) > 1) c.li.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  }
  function estado(mio) {
    var q = mio + '|' + aviso; if (q === carta) return; carta = q; pie.innerHTML = ''; if (aviso) { pie.textContent = aviso; return; } if (!mio) return;
    var c = DE[mio], s = document.createElement('span'), n = document.createElement('b'); s.textContent = 'Has votado a '; n.textContent = c.nom; s.appendChild(n); pie.appendChild(s);
    var J = window.JJJuegos; if (!J || !J.comparte) return; var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Compartir mi voto'; pie.appendChild(b);
    J.comparte(b, { id: mio, sobre: 'Mi personaje favorito', titulo: c.nom.split(/ (.*)/).filter(Boolean), frase: 'Ya he votado. ¿Quién es el tuyo?' }, 'mi-voto-' + mio + '.jpg', 'Mi personaje favorito de John Johnson V es ' + c.nom + '. Vota al tuyo: ' + location.origin + location.pathname + '#votos');
  }

  /* ---------- recibir ---------- */
  function llega(p, d, junta) { // p: ruta que cambia; d: lo que hay ahora en ella
    var k = p.split('/').filter(Boolean); if (!filas) filas = {};
    if (!k.length) { if (junta) for (var j in d) filas[j] = d[j]; else filas = d || {}; } else if (k.length === 1) { if (d && junta && filas[k[0]]) for (var i in d) filas[k[0]][i] = d[i]; else if (d) filas[k[0]] = d; else delete filas[k[0]]; } else { filas[k[0]] = filas[k[0]] || {}; filas[k[0]][k[1]] = d; }
    if (quita) { quita(); quita = null; } if (aviso && !enviando) aviso = ''; pinta();
  }
  function pide() { return fetch(URL_ + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { llega('/', d); }); }
  function escucha() {
    if (es || sondeo) return; if (!filas && !quita && window.JJCarga) quita = JJCarga(ol, '84px');
    if (!window.EventSource) { aSondeo(); return; } es = new EventSource(URL_ + '.json');
    es.addEventListener('put', function (e) { var m = JSON.parse(e.data); sec.classList.add('vivo'); llega(m.path, m.data); }); es.addEventListener('patch', function (e) { var m = JSON.parse(e.data); llega(m.path, m.data, true); });
    es.onerror = function () { calla(); if (!cerca) return; aSondeo(); reintento = setTimeout(function () { calla(); if (cerca) escucha(); }, 30000); }; // sin conexión directa: pregunta cada diez segundos y vuelve a intentarlo
  }
  function aSondeo() { var f = function () { pide().catch(function () { if (filas) return; if (quita) { quita(); quita = null; } tot.textContent = 'Ahora mismo no se pueden cargar los votos.'; }); }; f(); sondeo = setInterval(f, 10000); }
  function calla() { if (es) { es.close(); es = null; } clearInterval(sondeo); clearTimeout(reintento); sondeo = 0; sec.classList.remove('vivo'); }
  function mira() { if (cerca && !document.hidden) escucha(); else calla(); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { cerca = e[e.length - 1].isIntersecting; mira(); }, { rootMargin: '40% 0px' }).observe(sec); else { cerca = true; mira(); }
  document.addEventListener('visibilitychange', mira);

  /* ---------- votar ---------- */
  function vota(c) {
    if (enviando || !filas || voto() === c.id) return; var antes = filas[yo], g = +lee('jjvoto'), t = Math.min(antes && +antes.t || TOPE + 1, g || TOPE + 1) - 1; t = Math.max(1, t);
    enviando = true; aviso = ''; filas[yo] = { n: c.id, t: t }; suena('bien'); pinta(true); // se ve al momento y se deshace si no llega
    var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 9000);
    fetch(URL_ + '/' + yo + '.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n: c.id, t: t, '.priority': t }), signal: ac ? ac.signal : undefined }).then(function (r) { if (!r.ok) throw 0; guarda('jjvoto', t); }).catch(function () { aviso = 'Tu voto no ha llegado. Prueba otra vez.'; if (antes) filas[yo] = antes; else delete filas[yo]; }).then(function () { clearTimeout(tm); enviando = false; pinta(true); });
  }
  L.forEach(function (c) { c.b.addEventListener('click', function () { vota(c); }); });
  ol.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') encima = true; }); ol.addEventListener('pointerleave', function () { encima = false; if (pend) pinta(); });
})();
