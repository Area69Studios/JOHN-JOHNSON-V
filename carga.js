/* La V de carga: la misma V en 3D de la portada, girando (img/v-carga.webp: 36 posturas de media vuelta; la letra es simétrica, así que el giro no tiene costura).
   Va en imagen y no en vivo para que salga al instante y no gaste gráfica. Solo se ve si la espera pasa de un cuarto de segundo. Estilos: .vc en index.html.
   JJCarga(caja, tamaño) la pone y devuelve la función que la quita. La de la intro y la de la sala oscura van escritas en su sitio. */
(function () {
  function pon(caja, px) {
    var e = document.createElement('span'); e.className = 'vc'; e.setAttribute('aria-hidden', 'true'); if (px) e.style.setProperty('--vc', px); e.appendChild(document.createElement('i')); caja.appendChild(e); var ya = false;
    return function () { if (ya) return; ya = true; e.classList.add('no'); setTimeout(function () { e.remove(); }, 320); };
  }
  window.JJCarga = pon;
  function espera(caja, ims, px) { // mientras falten imágenes de esa caja, y solo cuando está cerca de la pantalla
    ims = [].filter.call(ims, function (im) { return !im.complete; }); if (!caja || !ims.length || !window.IntersectionObserver) return;
    var falta = ims.length, quita = null, ob = new IntersectionObserver(function (e) { if (e[0].isIntersecting && falta && !quita) quita = pon(caja, px); }, { rootMargin: '10% 0px' });
    function una() { if (--falta) return; ob.disconnect(); if (quita) quita(); }
    ims.forEach(function (im) { im.addEventListener('load', una, { once: true }); im.addEventListener('error', una, { once: true }); }); ob.observe(caja);
  }
  window.JJCarga.espera = espera;
  [].forEach.call(document.querySelectorAll('.pv-shot'), function (a) { espera(a, [a.querySelector('img')], '54px'); }); // capturas de la saga
  [].forEach.call(document.querySelectorAll('#personajes .sa'), function (a) { espera(a, a.querySelectorAll('img'), '84px'); }); // La banda
  [].forEach.call(document.querySelectorAll('.ot-i'), function (a) { espera(a, a.querySelectorAll('img'), '64px'); }); // Los aliados
  espera(document.querySelector('.kr-pin'), document.querySelectorAll('.kr-cam img:not(.mg img)'), '84px'); // Los Krüger
})();
