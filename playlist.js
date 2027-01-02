/* La playlist del capítulo, con el reproductor de YouTube (solo se carga al abrirla). Spotify no deja tocar el volumen desde fuera; YouTube sí.
   Al entrar en la vista detallada de un personaje (evento «jjsala» de audio.js) la canción baja hasta FONDO y vuelve al salir. En iPhone y iPad Apple no deja cambiar el volumen. */
(function () {
  var LISTA = 'PLdofRgeecOGQ', FONDO = 13, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var b = document.querySelector('.lista-b'), p = document.getElementById('listaP'), x = document.querySelector('.lista-x'), ol = p && p.querySelector('.lista-c'), mb = document.getElementById('soundBtn'); if (!b || !p) return;
  var Y = null, listo = false, estado = -1, base = 100, sala = false, habla = false, meta = 0, tm = 0, antes = false, pausada = false, ids = [], fallos = 0, quiere = false, cortada = false;
  function suena() { return listo && !cortada && (estado === 1 || estado === 3); }
  function web(on) { if (window.JJMusic && JJMusic.isPlaying() !== on) JJMusic.toggle(); }
  function boton() { // mientras hay playlist, el botón «Música» de la barra es suyo
    if (!mb) return; var on = puesta ? !pausada : (!pausada && window.JJMusic && JJMusic.isPlaying()); if (!puesta) lista(false); mb.setAttribute('aria-pressed', on ? 'true' : 'false'); mb.setAttribute('aria-label', on ? 'Silenciar música' : 'Activar música'); mb.classList.remove('waiting'); b.classList.toggle('suena', suena()); rotulo();
  }
  var rot = mb && mb.querySelector('.sound-label'), normal = rot && rot.textContent;
  function rotulo() { // con una canción de la playlist, el botón dice «Ahora sonando...» y cuál es
    if (!rot || cortada) return; var li = puesta && ol.children[Y.getPlaylistIndex()], t = li ? li.querySelector('b').textContent : '', q = pausada ? 'En pausa' : 'Ahora sonando...'; mb.classList.toggle('lista', puesta); pinta();
    if (!puesta) { rot.textContent = normal; mb.removeAttribute('aria-expanded'); return; }
    rot.textContent = q; if (t) { var n = document.createElement('b'); n.textContent = t; rot.appendChild(n); } mb.setAttribute('aria-label', q.replace('...', '') + (t ? ': ' + t : '') + '. Cambiar de canción'); mb.setAttribute('aria-expanded', menu && !menu.hidden ? 'true' : 'false');
  }
  // con la playlist puesta, el botón de arriba despliega las canciones: se cambia, se pausa o se vuelve al ambiente sin bajar hasta el cierre
  var puesta = false, menu = null, mc, mp, IC = { ant: 'M6 5v14M19 5.5v13L9 12z', sig: 'M18 5v14M5 5.5v13L15 12z', pausa: 'M8 5v14M16 5v14', sigue: 'M8 5v14l11-7z' };
  function icono(n) { return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + IC[n] + '" fill="' + (n === 'pausa' ? 'none' : 'currentColor') + '" stroke="currentColor" stroke-width="' + (n === 'pausa' ? 3.4 : 2) + '" stroke-linejoin="round" stroke-linecap="round"/></svg>'; }
  function salta(d) { var n = ids.length, k = Y.getPlaylistIndex(); for (var i = 1; i <= n; i++) { var q = (k + d * i + n * i) % n; if (!ol.children[q].classList.contains('sin')) { quiere = true; Y.playVideoAt(q); return; } } }
  function pausa() { if (pausada) { pausada = false; Y.playVideo(); } else { pausada = true; Y.pauseVideo(); } boton(); }
  function tecla(n, t, f) { var e = document.createElement('button'); e.type = 'button'; e.innerHTML = icono(n); e.setAttribute('aria-label', t); e.addEventListener('click', f); return e; }
  function hazMenu() {
    menu = document.createElement('div'); menu.className = 'canc'; menu.id = 'cancMenu'; menu.hidden = true; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'Canciones de la playlist'); mb.setAttribute('aria-controls', 'cancMenu');
    var f = document.createElement('div'), w = document.createElement('button'); f.className = 'canc-f'; f.appendChild(tecla('ant', 'Canción anterior', function () { salta(-1); })); mp = tecla('pausa', 'Pausar', pausa); f.appendChild(mp); f.appendChild(tecla('sig', 'Canción siguiente', function () { salta(1); }));
    w.type = 'button'; w.className = 'canc-w'; w.textContent = 'Volver al ambiente'; w.addEventListener('click', function () { lista(false); antes = true; abre(false); mb.focus(); }); f.appendChild(w);
    mc = document.createElement('ol'); mc.className = 'lista-c'; menu.appendChild(f); menu.appendChild(mc); document.body.appendChild(menu);
    menu.addEventListener('keydown', function (e) { var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); var L = [].slice.call(menu.querySelectorAll('button')), k = L.indexOf(document.activeElement); L[(k + d + L.length) % L.length].focus(); });
  }
  function pinta() { // copia las canciones de la lista del cierre, con la que suena marcada
    if (!menu || menu.hidden) return; var k = Y.getPlaylistIndex(), foco = [].indexOf.call(mc.children, document.activeElement && document.activeElement.parentNode), y = mc.scrollTop; mc.innerHTML = ol.innerHTML;
    [].forEach.call(mc.children, function (li, i) { li.classList.toggle('on', i === k); li.firstChild.addEventListener('click', function () { if (i === Y.getPlaylistIndex()) { if (pausada) pausa(); return; } quiere = true; pausada = false; Y.playVideoAt(i); }); });
    mc.scrollTop = y; if (foco > -1 && mc.children[foco]) mc.children[foco].firstChild.focus({ preventScroll: true }); mp.innerHTML = icono(pausada ? 'sigue' : 'pausa'); mp.setAttribute('aria-label', pausada ? 'Seguir' : 'Pausar'); menu.classList.toggle('quieta', pausada);
  }
  function sitio() { var r = mb.getBoundingClientRect(), v = document.documentElement.clientWidth; menu.style.top = Math.round(r.bottom + 10) + 'px'; menu.style.right = Math.max(12, Math.round(v - r.right)) + 'px'; }
  function lista(on) {
    if (on && !menu) hazMenu(); if (!menu || menu.hidden === !on) return; menu.hidden = !on; mb.setAttribute('aria-expanded', on ? 'true' : 'false'); if (!on) return;
    sitio(); pinta(); var a = mc.querySelector('.on'); if (a) mc.scrollTop = a.offsetTop - mc.clientHeight / 2 + a.offsetHeight / 2;
  }
  if (mb) mb.addEventListener('click', function (e) { if (!puesta) return; e.stopImmediatePropagation(); lista(!menu || menu.hidden); }, true);
  document.addEventListener('pointerdown', function (e) { if (menu && !menu.hidden && !menu.contains(e.target) && !mb.contains(e.target)) lista(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) { e.stopPropagation(); lista(false); mb.focus(); } }, true);
  addEventListener('resize', function () { if (menu && !menu.hidden) sitio(); });
  addEventListener('scroll', function () { if (menu && !menu.hidden) { var r = mb.getBoundingClientRect(); if (r.bottom < 0) lista(false); else sitio(); } }, { passive: true });
  addEventListener('jjsala', function (e) { if (e.detail) lista(false); });

  function volumen(a, ms) { // YouTube solo admite saltos de volumen: se hacen pequeños y seguidos
    clearInterval(tm); if (!listo) return; meta = performance.now() + ms; var de = Y.getVolume(), t = performance.now(); if (typeof de !== 'number') return;
    tm = setInterval(function () { var q = Math.min(1, (performance.now() - t) / ms); Y.setVolume(Math.round(de + (a - de) * (1 - Math.pow(1 - q, 2)))); if (q >= 1) clearInterval(tm); }, 50);
  }
  function guarda(v) { try { if (v) localStorage.setItem('jjvol', v); else localStorage.removeItem('jjvol'); } catch (e) {} }
  addEventListener('jjsala', function (e) {
    if (e.detail && !sala) { sala = true; if (suena()) { if (!habla) base = Y.getVolume(); guarda(base); volumen(Math.min(base, FONDO), 1100); } else base = 0; }
    else if (!e.detail && sala) { sala = false; if (base && !cortada) { volumen(base, 1500); setTimeout(guarda, 1700); } }
  });
  // mientras habla un personaje, la canción queda un poco por debajo
  addEventListener('jjbaja', function (e) {
    if (e.detail) { if (habla || sala || !suena()) return; habla = true; if (!base || performance.now() > meta) base = Y.getVolume(); guarda(base); volumen(Math.round(base * .35), 250); }
    else if (habla) { habla = false; if (!sala && !cortada) { volumen(base, 900); setTimeout(guarda, 1100); } }
  });
  // el susto de Meregildo corta la canción de golpe cuando falla la luz, y al acabar sigue por donde iba, subiendo poco a poco
  addEventListener('jjcalla', function (e) {
    if (e.detail) { if (!suena()) return; cortada = true; clearInterval(tm); if (!sala || !base) base = Y.getVolume(); Y.setVolume(0); Y.pauseVideo(); }
    else if (cortada) { cortada = false; Y.playVideo(); if (sala) volumen(Math.min(base, FONDO), 2500); else { volumen(base, 1500); setTimeout(guarda, 1700); } }
  });

  function limpia(t) { return t.replace(/\s*[\[(](official|from|visions|lyric|audio|video|hd|4k)[^\])]*[\])]/gi, '').trim(); }
  function canciones() {
    var L = Y.getPlaylist() || []; if (!L.length || L.join() === ids.join()) return; ids = L; ol.innerHTML = '';
    L.forEach(function (id, i) {
      var li = document.createElement('li'), c = document.createElement('button'), t = document.createElement('b'), a = document.createElement('small'); c.type = 'button'; t.textContent = 'Canción ' + (i + 1); c.appendChild(t); c.appendChild(a); li.appendChild(c); ol.appendChild(li);
      c.addEventListener('click', function () { quiere = true; if (i === Y.getPlaylistIndex() && estado === 1) Y.pauseVideo(); else if (i === Y.getPlaylistIndex() && estado === 2) Y.playVideo(); else Y.playVideoAt(i); });
      // si YouTube no da los datos, su dueño no deja ponerla fuera de YouTube (o ya no existe): no se enseña
      fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then(function (r) { if (!r.ok) { li.hidden = true; li.classList.add('sin'); pinta(); throw 0; } return r.json(); }).then(function (j) { var n = limpia(j.title), u = j.author_name.replace(/ - Topic$/, ''); if (n.toLowerCase().indexOf(u.toLowerCase() + ' - ') === 0) n = n.slice(u.length + 3); t.textContent = n; a.textContent = u; rotulo(); }).catch(function () {});
    }); marca();
  }
  function marca() { var k = Y.getPlaylistIndex(); [].forEach.call(ol.children, function (li, i) { var on = i === k && estado !== 5 && estado !== -1; li.classList.toggle('on', on); if (on) li.firstChild.setAttribute('aria-current', 'true'); else li.firstChild.removeAttribute('aria-current'); }); }
  function monta() {
    var caja = p.querySelector('.lista-v'), d = document.createElement('div'), quita = window.JJCarga ? JJCarga(caja, '60px') : function () {}; caja.appendChild(d); setTimeout(quita, 12000);
    function crea() {
      Y = new YT.Player(d, { width: '100%', height: '100%', playerVars: { listType: 'playlist', list: LISTA, playsinline: 1, rel: 0, color: 'white', origin: location.origin }, events: {
        onReady: function () { listo = true; quita(); var v = 0; try { v = +localStorage.getItem('jjvol'); } catch (e) {} if (v) { Y.setVolume(v); guarda(); } Y.getIframe().title = 'Playlist de John Johnson 5 en YouTube'; canciones(); },
        onStateChange: function (e) { estado = e.data; if (estado === 1) { fallos = 0; quiere = true; puesta = true; pausada = false; web(false); } if (estado === 0 && Y.getPlaylistIndex() === ids.length - 1) pausada = true; if (estado === 2 && !cortada) pausada = true; canciones(); marca(); boton(); },
        onError: function () { // canción no disponible en ese país o fuera de YouTube: se salta. Si es la primera, YouTube no da ni la lista, y hay que pedirla empezando por la siguiente
          if (++fallos > 9) return; if (!(Y.getPlaylist() || []).length) { Y.cuePlaylist({ listType: 'playlist', list: LISTA, index: fallos }); return; }
          var k = Y.getPlaylistIndex(), li = ol.children[k]; if (li) li.classList.add('sin'); pinta(); if (quiere && k + 1 < ids.length) Y.playVideoAt(k + 1);
        }
      } });
    }
    if (window.YT && YT.Player) { crea(); return; } window.onYouTubeIframeAPIReady = crea; var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { quita(); ol.innerHTML = '<li class="lista-no">No se ha podido cargar YouTube. Prueba otra vez en un rato.</li>'; s.remove(); caja.innerHTML = ''; Y = null; montado = false; }; document.head.appendChild(s);
  }
  var montado = false;
  function abre(on) {
    if (on) { antes = !!(window.JJMusic && JJMusic.isPlaying()); if (!montado) { montado = true; monta(); } }
    p.hidden = !on; p.closest('.fin-end').classList.toggle('lis', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) { if (listo) Y.pauseVideo(); pausada = puesta = false; lista(false); estado = listo ? 2 : estado; if (antes) web(true); setTimeout(function () { if (p.hidden) pausada = puesta = false; boton(); }, 400); }
  }
  b.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); abre(p.hidden); });
  x.addEventListener('click', function () { abre(false); b.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden && !sala && p.contains(document.activeElement)) { abre(false); b.focus(); } });
  window.JJLista = { suena: suena, puesta: function () { return puesta; }, dron: function () { return suena() && !ios; }, volumen: function () { return listo ? Y.getVolume() : null; } };
})();
