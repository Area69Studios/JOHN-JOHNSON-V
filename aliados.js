/* Los aliados: cada tarjeta son dos capas (img/ot-NOMBRE-fondo y -pj, hechas con foto.py). Al pasar por encima se inclina hacia el ratón, el fondo se queda atrás,
   la persona sale del marco y una luz sigue al cursor. En el móvil se activa la que está en el centro de la pantalla y se inclina con el propio móvil. */
(function () {
  var ul = document.querySelector('.ot-fs'); if (!ul) return;
  var L = [].slice.call(ul.children).map(function (li) { return { li: li, m: li.querySelector('.ot-i'), x: 0, y: 0, tx: 0, ty: 0 }; }), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, raf = 0, viva = null;
  function paso() { // todo llega con un poco de retraso, para que pese
    raf = 0; var sigue = false; L.forEach(function (c) { var dx = c.tx - c.x, dy = c.ty - c.y; if (Math.abs(dx) + Math.abs(dy) < .002) return; c.x += dx * .11; c.y += dy * .11; c.m.style.setProperty('--x', c.x.toFixed(4)); c.m.style.setProperty('--y', c.y.toFixed(4)); sigue = true; }); if (sigue) raf = requestAnimationFrame(paso);
  }
  function va(c, x, y) { c.tx = x; c.ty = y; if (!raf) raf = requestAnimationFrame(paso); }
  function elige(c) { if (viva === c) return; if (viva) { viva.li.classList.remove('viva'); va(viva, 0, 0); } viva = c; ul.classList.toggle('mira', !!c); if (c) c.li.classList.add('viva'); }
  L.forEach(function (c) {
    c.m.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; elige(c); if (window.JJSonido) JJSonido('pasar'); });
    c.m.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = c.m.getBoundingClientRect(); va(c, Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)), Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2))); });
    c.m.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && viva === c) elige(null); });
  });
  if (!matchMedia('(hover: hover)').matches && window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var c = L.filter(function (c) { return c.m === e.target; })[0]; if (e.isIntersecting) elige(c); else if (viva === c) elige(null); }); }, { rootMargin: '-42% 0px -42% 0px' }); L.forEach(function (c) { io.observe(c.m); });
    if (!calmo) addEventListener('jjmueve', function (e) { if (viva) va(viva, Math.max(-1, Math.min(1, e.detail.x)), Math.max(-1, Math.min(1, e.detail.y))); });
  }
})();
