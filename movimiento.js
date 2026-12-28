/* Movimiento del móvil: convierte el giro del teléfono en «desde dónde se mira la pantalla» (x a la derecha, y hacia arriba, de -1 a 1)
   y lo reparte con el evento «jjmueve». La postura de reposo es la que tengas: si la cambias, en unos segundos pasa a ser la nueva.
   El iPhone solo deja leer el sensor si se le da permiso con un toque: lo pide el botón de La banda o el primer toque en esa sección. */
(function () {
  var D = window.DeviceOrientationEvent;
  if (!D || !matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var GIRO = 3, VUELVE = 9000; // 20° llevan el efecto al máximo; ms que tarda en acostumbrarse a una postura nueva
  var X = null, Y = null, antes = 0, rad = Math.PI / 180;
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function hacia(a, b, k) { var v = [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * k; }), n = Math.sqrt(dot(v, v)) || 1; return v.map(function (c) { return c / n; }); }
  function tope(v) { return Math.max(-1, Math.min(1, v)); }
  function lee(e) {
    if (e.beta === null || e.gamma === null || document.hidden) return;
    // ejes de la pantalla en el mundo (con ángulos sueltos el efecto daría saltos al poner el móvil vertical)
    var a = (e.alpha || 0) * rad, b = e.beta * rad, g = e.gamma * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    var x = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], y = [-sa * cb, ca * cb, sb], z = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg];
    var now = performance.now(), dt = now - antes; antes = now;
    if (!X || dt > 1500) { X = x; Y = y; } else { var k = Math.min(1, dt / VUELVE); X = hacia(X, x, k); Y = hacia(Y, y, k); }
    var nx = -dot(X, z) * GIRO, ny = -dot(Y, z) * GIRO, o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * rad, co = Math.cos(o), so = Math.sin(o);
    dispatchEvent(new CustomEvent('jjmueve', { detail: { x: tope(nx * co - ny * so), y: tope(nx * so + ny * co), gx: -(x[2] * co - y[2] * so) } })); // gx: hacia qué lado de la pantalla tira la gravedad
  }
  // Sacudidas: aceleración del móvil sin la gravedad. Lo suelto se queda atrás, así que el tirón va al contrario
  function sacude(e) {
    var a = e.acceleration; if (!a || a.x === null || document.hidden) return; var m = Math.abs(a.x) + Math.abs(a.y); if (m < .8) return;
    var o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * rad, co = Math.cos(o), so = Math.sin(o);
    dispatchEvent(new CustomEvent('jjsacude', { detail: { x: -(a.x * co - a.y * so) * .11, y: (a.x * so + a.y * co) * .08 } }));
  }
  var puesto = false, bt = null, sec = document.getElementById('personajes');
  function pon() { if (!puesto) { puesto = true; addEventListener('deviceorientation', lee); addEventListener('devicemotion', sacude); } if (bt) { bt.remove(); bt = null; } }
  if (typeof D.requestPermission === 'function') {
    var pide = function () { sec.removeEventListener('click', pide); D.requestPermission().then(function (r) { if (r === 'granted') pon(); else if (bt) { bt.remove(); bt = null; } }).catch(function () {}); };
    bt = document.createElement('button'); bt.type = 'button'; bt.className = 'mueve';
    bt.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="8" y="4" width="8" height="16" rx="2" transform="rotate(12 12 12)"/><path d="M4 9.5c-.8 1.7-.8 3.3 0 5M20 9.5c.8 1.7.8 3.3 0 5"/></svg>Activar movimiento';
    sec.querySelector('.banda-mask').parentNode.appendChild(bt); sec.addEventListener('click', pide);
    D.requestPermission().then(function (r) { if (r === 'granted') { sec.removeEventListener('click', pide); pon(); } }).catch(function () {}); // si ya se aceptó antes, no hace falta tocar nada
  } else pon();

  // Las capas de La banda (paisaje, anillo y personaje) se separan un poco, como con el ratón
  var art = sec.querySelector('.sel-art'), tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function capas() {
    raf = 0; if (sec.classList.contains('lejos')) return; cx += (tx - cx) * .1; cy += (ty - cy) * .1;
    art.style.setProperty('--ax', cx.toFixed(3)); art.style.setProperty('--ay', cy.toFixed(3));
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > .008) raf = requestAnimationFrame(capas);
  }
  addEventListener('jjmueve', function (e) { tx = e.detail.x; ty = -e.detail.y; if (!raf && Math.abs(tx - cx) + Math.abs(ty - cy) > .012) raf = requestAnimationFrame(capas); });
})();
