/* La playlist del capítulo, con el reproductor de YouTube (solo se carga al abrirla). Spotify no deja tocar el volumen desde fuera; YouTube sí.
   Al entrar en la vista detallada de un personaje (evento «jjsala» de audio.js) la canción baja hasta FONDO y vuelve al salir. En iPhone y iPad Apple no deja cambiar el volumen. */
(function () {
  var LISTA = 'PLdofRgeecOGQ', FONDO = 13, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var b = document.querySelector('.lista-b'), p = document.getElementById('listaP'), x = document.querySelector('.lista-x'), ol = p && p.querySelector('.lista-c'), mb = document.getElementById('soundBtn'); if (!b || !p) return;
  var Y = null, listo = false, estado = -1, base = 100, sala = false, habla = false, meta = 0, tm = 0, antes = false, pausada = false, ids = [], fallos = 0, quiere = false, cortada = false;
  function suena() { return listo && !cortada && (estado === 1 || estado === 3); }
  function web(on) { if (window.JJMusic && JJMusic.isPlaying() !== on) JJMusic.toggle(); }
  function boton() { // mientras hay playlist, el botón «Música» de la barra es suyo
    if (!mb) return; var on = suena() || (!pausada && window.JJMusic && JJMusic.isPlaying()); mb.setAttribute('aria-pressed', on ? 'true' : 'false'); mb.setAttribute('aria-label', on ? 'Silenciar música' : 'Activar música'); mb.classList.remove('waiting'); b.classList.toggle('suena', suena()); rotulo();
  }
  var rot = mb && mb.querySelector('.sound-label'), normal = rot && rot.textContent;
  function rotulo() { // con una canción de la playlist, el botón dice «Ahora sonando...» y cuál es
    if (!rot || cortada) return; var on = suena(), li = on && ol.children[Y.getPlaylistIndex()], t = li ? li.querySelector('b').textContent : ''; mb.classList.toggle('lista', on); if (!on) { rot.textContent = normal; return; }
    rot.textContent = 'Ahora sonando...'; if (t) { var n = document.createElement('b'); n.textContent = t; rot.appendChild(n); mb.setAttribute('aria-label', 'Ahora sonando: ' + t + '. Pausar'); }
  }
  if (mb) mb.addEventListener('click', function (e) { if (!suena() && !pausada) return; e.stopImmediatePropagation(); if (suena()) { pausada = true; Y.pauseVideo(); } else { pausada = false; Y.playVideo(); } }, true);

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
      fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then(function (r) { return r.json(); }).then(function (j) { var n = limpia(j.title), u = j.author_name.replace(/ - Topic$/, ''); if (n.toLowerCase().indexOf(u.toLowerCase() + ' - ') === 0) n = n.slice(u.length + 3); t.textContent = n; a.textContent = u; rotulo(); }).catch(function () {});
    }); marca();
  }
  function marca() { var k = Y.getPlaylistIndex(); [].forEach.call(ol.children, function (li, i) { var on = i === k && estado !== 5 && estado !== -1; li.classList.toggle('on', on); if (on) li.firstChild.setAttribute('aria-current', 'true'); else li.firstChild.removeAttribute('aria-current'); }); }
  function monta() {
    var caja = p.querySelector('.lista-v'), d = document.createElement('div'), quita = window.JJCarga ? JJCarga(caja, '60px') : function () {}; caja.appendChild(d); setTimeout(quita, 12000);
    function crea() {
      Y = new YT.Player(d, { width: '100%', height: '100%', playerVars: { listType: 'playlist', list: LISTA, playsinline: 1, rel: 0, color: 'white', origin: location.origin }, events: {
        onReady: function () { listo = true; quita(); var v = 0; try { v = +localStorage.getItem('jjvol'); } catch (e) {} if (v) { Y.setVolume(v); guarda(); } Y.getIframe().title = 'Playlist de John Johnson 5 en YouTube'; canciones(); },
        onStateChange: function (e) { estado = e.data; if (estado === 1) { fallos = 0; quiere = true; pausada = false; web(false); } if (estado === 2 && !cortada) pausada = true; canciones(); marca(); boton(); },
        onError: function () { // canción no disponible en ese país o fuera de YouTube: se salta. Si es la primera, YouTube no da ni la lista, y hay que pedirla empezando por la siguiente
          if (++fallos > 9) return; if (!(Y.getPlaylist() || []).length) { Y.cuePlaylist({ listType: 'playlist', list: LISTA, index: fallos }); return; }
          var k = Y.getPlaylistIndex(), li = ol.children[k]; if (li) li.classList.add('sin'); if (quiere && k + 1 < ids.length) Y.playVideoAt(k + 1);
        }
      } });
    }
    if (window.YT && YT.Player) { crea(); return; } window.onYouTubeIframeAPIReady = crea; var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { quita(); ol.innerHTML = '<li class="lista-no">No se ha podido cargar YouTube. Prueba otra vez en un rato.</li>'; s.remove(); caja.innerHTML = ''; Y = null; montado = false; }; document.head.appendChild(s);
  }
  var montado = false;
  function abre(on) {
    if (on) { antes = !!(window.JJMusic && JJMusic.isPlaying()); if (!montado) { montado = true; monta(); } }
    p.hidden = !on; p.closest('.fin-end').classList.toggle('lis', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) { if (listo) Y.pauseVideo(); pausada = false; estado = listo ? 2 : estado; if (antes) web(true); setTimeout(function () { pausada = false; boton(); }, 400); }
  }
  b.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); abre(p.hidden); });
  x.addEventListener('click', function () { abre(false); b.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden && !sala && p.contains(document.activeElement)) { abre(false); b.focus(); } });
  window.JJLista = { suena: suena, dron: function () { return suena() && !ios; }, volumen: function () { return listo ? Y.getVolume() : null; } };
})();
