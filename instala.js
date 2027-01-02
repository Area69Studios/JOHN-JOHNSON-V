/* La web se puede guardar como una app (app.webmanifest). El botón del pie solo sale donde se puede: en Chrome, Edge y Android abre la instalación del navegador; en iPhone y iPad, que no deja hacerlo desde la web, dice cómo. */
(function () {
  var b = document.getElementById('instala'), t = document.getElementById('instalaT'); if (!b) return;
  var ya = navigator.standalone || matchMedia('(display-mode: standalone)').matches, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ev = null;
  if (ya) return; if (ios) b.hidden = false;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; b.hidden = false; });
  addEventListener('appinstalled', function () { b.hidden = true; t.hidden = true; });
  b.addEventListener('click', function () {
    if (ev) { ev.prompt(); ev.userChoice.then(function (r) { ev = null; if (r.outcome === 'accepted') b.hidden = true; }); return; }
    t.hidden = !t.hidden; b.setAttribute('aria-expanded', t.hidden ? 'false' : 'true');
  });
})();
