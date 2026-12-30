/* Meregildo anda escondido por la web. Hay cinco sitios (portada, sinopsis, saga, Los Krüger y créditos); nunca se le ve moverse:
   cambia de rincón cuando deja de estar a la vista. Al pulsarlo cuenta como encontrado (se recuerda en localStorage «jjmere»);
   con los cinco se abre el secreto: fondo de pantalla y «modo Meregildo» (toda la banda pasa a ser él). */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $ = function (s) { return document.querySelector(s); }, N = 5, vistos = {}, modo = false;
  try { vistos = JSON.parse(localStorage.getItem('jjmere')) || {}; } catch (e) {}
  function guarda() { try { localStorage.setItem('jjmere', JSON.stringify(vistos)); } catch (e) {} }
  function cuenta() { var n = 0; for (var i = 0; i < N; i++) if (vistos[i]) n++; return n; }

  // cada sitio: dónde se mete (padre, delante de quién) y las clases de sus rincones
  var S = [
    [['.v-move', '.v', 'v1'], ['.v-move', '.v', 'v2']],
    [['.sino-vw', '.sino-v', 'v1'], ['.sino-vw', '.sino-v', 'v2']],
    [2, 3, 4].map(function (n) { return ['.pv:nth-child(' + n + ')', '.pv-shot', n % 2 ? 'c1' : 'c2']; }),
    [['.kr-cam', 'img:nth-of-type(4)', 'k1'], ['.kr-cam', 'img:nth-of-type(4)', 'k2']],
    [['#finRoll', null, 'f1'], ['#finRoll > div:nth-child(5)', null, 'f2']].slice(0, innerWidth > 900 ? 2 : 1)
  ];
  var H = S.map(function (r, i) { // una sola figura por sitio, que cambia de rincón
    var e = document.createElement('span'), im = new Image(); e.className = 'mg'; e.setAttribute('aria-hidden', 'true'); im.src = 'img/mere-busto.webp?v=1'; im.alt = ''; im.decoding = 'async'; im.draggable = false; e.appendChild(im);
    return { e: e, im: im, i: i, r: -1, dentro: false };
  });
  function pon(h) {
    var L = S[h.i], n = h.r; if (L.length > 1) while (n === h.r) n = Math.random() * L.length | 0; else n = 0; var q = L[n], p = $(q[0]); if (!p) return;
    if (h.i === 2 && h.r >= 0) { var b = p.getBoundingClientRect(); if (b.bottom > -80 && b.top < innerHeight + 80) return; } // ese rincón está a la vista: no se le puede ver llegar
    h.r = n;
    h.e.className = 'mg mg-' + q[2]; h.e.style.cssText = ''; p.insertBefore(h.e, q[1] ? p.querySelector(q[1]) : null); if (h.i === 3) kr(); quita(h);
  }
  function quita(h) { h.e.classList.toggle('fuera', !!vistos[h.i] && !modo); }

  // entre los Krüger: va pegado a la capa de siluetas, así que sigue a la cámara
  var K = { k1: [.572, .36, .13], k2: [.432, .375, .12] }, cam = null, sk = $('#kruger');
  function kr() { if (!cam) return; var q = K[S[3][H[3].r][2]], a = q[2] * cam[3], o = cam[4](.9); H[3].e.style.cssText = 'width:' + (a * .86).toFixed(1) + 'px;height:' + a.toFixed(1) + 'px;transform:translate3d(' + (cam[0] + q[0] * cam[2] + o[0] - a * .43).toFixed(1) + 'px,' + (cam[1] + q[1] * cam[3] + o[1]).toFixed(1) + 'px,0)'; }
  if (sk) sk.mira = function (X, Y, W, Hh, off) { cam = [X, Y, W, Hh, off]; if (H[3].r >= 0) kr(); };

  H.forEach(pon);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { var h = H.filter(function (h) { return h.e === x.target; })[0]; if (x.isIntersecting) { h.dentro = true; return; } if (h.dentro) { h.dentro = false; setTimeout(function () { if (!h.dentro) pon(h); }, 60); } }); // ya no se le ve: cambia de sitio
  }, { rootMargin: '10% 0px' });
  H.forEach(function (h) { io.observe(h.e); });

  /* ---- encontrarlo ---- */
  function tocado(e) {
    if (e.target.closest && e.target.closest('a, button, summary, .mg-sec')) return null;
    for (var i = 0; i < N; i++) { var h = H[i]; if (vistos[i]) continue; var b = h.im.getBoundingClientRect(), v = h.e.getBoundingClientRect(), m = 6; // solo la parte que asoma
      if (b.width && e.clientX > Math.max(b.left, v.left) - m && e.clientX < Math.min(b.right, v.right) + m && e.clientY > Math.max(b.top, v.top) - m && e.clientY < Math.min(b.top + b.height * .72, v.bottom) + m && visible(h)) return h; }
    return null;
  }
  function visible(h) { return h.i === 3 ? sk.classList.contains('on') : h.i === 4 ? !$('#final').classList.contains('end') : h.i ? true : !document.documentElement.classList.contains('past'); }
  var dx = 0, dy = 0;
  addEventListener('pointerdown', function (e) { dx = e.clientX; dy = e.clientY; }, true);
  addEventListener('click', function (e) { if (Math.abs(e.clientX - dx) + Math.abs(e.clientY - dy) > 12) return; var h = tocado(e); if (h) halla(h); });
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !e.buttons) document.documentElement.classList.toggle('mg-mano', !!tocado(e)); }, { passive: true });

  var FR = ['No estaba ahí hace un momento.', 'Él te había visto antes a ti.', 'Nadie sabe cómo ha llegado hasta aquí.', 'Queda uno. Y sabe que lo buscas.', 'Ya no le quedan sitios.'], av = null, tm = 0;
  function halla(h) {
    vistos[h.i] = 1; guarda(); var n = cuenta(); if (window.JJSonido) JJSonido('hallazgo', n); if (window.JJGlitch) JJGlitch({ full: true, dur: 320 }); if (navigator.vibrate) navigator.vibrate([20, 60, 40]);
    document.documentElement.classList.remove('mg-mano'); setTimeout(function () { quita(h); }, 130); // se va en mitad del glitch
    if (!av) { av = document.createElement('div'); av.className = 'mg-av'; av.setAttribute('role', 'status'); document.body.appendChild(av); }
    av.innerHTML = '<span class="mg-ca"><img src="img/mere-icono.webp?v=1" alt=""></span><span><b>Meregildo encontrado</b><small>' + FR[n - 1] + '</small></span><em>' + n + '<i>/' + N + '</i></em>'; void av.offsetWidth; av.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { av.classList.remove('on'); }, n < N ? 4200 : 1500);
    linea(); if (n === N) setTimeout(abre, 1500);
  }

  /* ---- la pista, en su ficha de La banda ---- */
  var li = document.createElement('p'), bt = null; li.className = 'mg-li'; var fi = $('#sf-mere .sf-l'); if (fi) fi.appendChild(li);
  function linea() {
    var n = cuenta(); li.textContent = ''; if (n < N) { li.innerHTML = 'Anda suelto por la web. Lo has pillado <b>' + n + ' de ' + N + '</b> veces.'; return; }
    bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'Abrir su secreto'; bt.addEventListener('click', abre); li.appendChild(bt);
    if (modo) { var q = document.createElement('button'); q.type = 'button'; q.textContent = 'Devolver a la banda'; q.addEventListener('click', function () { pasa(false); }); li.appendChild(q); }
  }
  linea();

  /* ---- el secreto ---- */
  var D = null, antes = null;
  function abre() {
    if (D) return; antes = document.activeElement; if (av) av.classList.remove('on');
    var m = innerHeight > innerWidth; D = document.createElement('div'); D.className = 'mg-sec'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-labelledby', 'mgT');
    D.innerHTML = '<div class="mg-fi" aria-hidden="true"><img class="mg-an" src="img/anillo.webp?v=1" alt=""><img class="mg-me" src="img/p3-mere.webp?v=5" alt=""></div><div class="mg-tx"><p class="mg-et">Cinco de cinco</p><h2 id="mgT">Ahora te busca <em>él</em></h2><p>Lo has encontrado en toda la web y en ningún momento lo has visto moverse. Meregildo no piensa dar explicaciones, pero te deja quedarte con esto.</p><div class="mg-bo"><button type="button" class="mg-1">' + (modo ? 'Devolver a la banda' : 'Activar modo Meregildo') + '</button><a href="img/mere-fondo-' + (m ? 'movil' : 'pc') + '.jpg?v=1" download="meregildo-' + (m ? 'movil' : 'pc') + '.jpg">Descargar fondo de pantalla</a></div></div><button type="button" class="mg-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';
    document.body.appendChild(D); document.documentElement.classList.add('mg-ab'); if (window.JJCarga) JJCarga.espera(D.querySelector('.mg-fi'), D.querySelectorAll('.mg-me'), '84px'); void D.offsetWidth; D.classList.add('on'); if (window.JJSonido) JJSonido('secreto'); D.querySelector('.mg-1').focus({ preventScroll: true });
    D.querySelector('.mg-x').addEventListener('click', cierra); D.querySelector('.mg-1').addEventListener('click', function () { var on = !modo; cierra(); pasa(on); if (on) $('#personajes').scrollIntoView({ behavior: 'smooth' }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cierra(); return; } if (e.key !== 'Tab') return; var f = D.querySelectorAll('button, a'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  }
  function cierra() { if (!D) return; var d = D; D = null; d.classList.remove('on'); document.documentElement.classList.remove('mg-ab'); setTimeout(function () { d.remove(); }, 450); if (antes && antes.focus) antes.focus({ preventScroll: true }); }
  function pasa(on) { // toda la banda es Meregildo, y él vuelve a estar en todos sus escondites
    modo = on; [].forEach.call(document.querySelectorAll('#personajes .sa img'), function (im) { if (!im.dataset.o) im.dataset.o = im.getAttribute('src'); im.src = on ? 'img/p3-mere.webp?v=5' : im.dataset.o; });
    if (window.JJ3D && JJ3D.todos) JJ3D.todos(on); H.forEach(quita); linea(); if (window.JJGlitch) JJGlitch({ full: true, dur: 500 });
  }
})();
