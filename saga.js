/* La saga en relieve: cada captura va en dos capas (la gente y el fondo que tapaban) con su mapa de profundidad (img/capN-r.webp, se hacen con capas.py).
   La cámara se mueve con el ratón, al bajar por la página y al girar el móvil («jjmueve»); al pasar por encima, el fondo se desenfoca. Parado no gasta nada.
   Un solo WebGL para las cuatro; si no hay, se quedan las capturas normales. */
(function () {
  var sec = document.getElementById('previamente'); if (!sec || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var movil = window.matchMedia('(pointer: coarse)').matches, FUERZA = .045, gc = null, gl = null, U = {}, L = [], raf = 0, prev = 0, lento = 0, muerto = false, gx = 0, gy = 0;
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D a,r;uniform vec2 o,px;uniform float z,b;' +
    'vec3 F(vec2 p){return texture2D(r,vec2(p.x,clamp(p.y,.003,.995)*.4)).rgb;}float A(vec2 p){return texture2D(r,vec2(p.x,.4+clamp(p.y,.005,.995)*.4)).g;}' +
    'float D(vec2 p,float k){p=clamp(p,vec2(.004),vec2(.996,.99));return texture2D(r,vec2((p.x+k)*.5,.8+p.y*.2)).g;}' + // relieve: 0 la gente, 1 el fondo
    'void main(){vec2 q=(v-.5)*.93+.5;vec2 p=q,f=q;' +
    // cada capa busca el punto que se ve desde la cámara movida: lo cercano se desplaza y crece más que lo lejano
    'for(int i=0;i<7;i++){float d=D(p,0.)-.42;p=mix(p,q-o*d-(q-.5)*z*d,.8);d=D(f,1.)-.42;f=mix(f,q-o*d-(q-.5)*z*d,.8);}' +
    'float al=smoothstep(.1,.9,A(p));' +
    'vec3 c=F(f);if(b>.02){vec2 e=px*b*3.2;vec3 s=c;float w=1.;for(int i=0;i<18;i++){float k=float(i),g=k*2.39996,h=sqrt((k+.5)/18.);s+=F(f+vec2(cos(g),sin(g))*h*e);w+=1.;}c=s/w;}' +
    'c=mix(c,texture2D(a,p).rgb,al);gl_FragColor=vec4(c,1.);}';
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function abre() {
    gc = document.createElement('canvas'); gl = gc.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    ['a', 'r', 'o', 'z', 'b', 'px'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.uniform1i(U.a, 0); gl.uniform1i(U.r, 1);
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cierra(); }); return true;
  }
  function cierra() { muerto = true; L.forEach(function (s) { s.cv.remove(); s.a.classList.remove('rel'); }); }
  function tex(src) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t;
  }
  function carga(s) {
    if (s.pide) return; s.pide = true; var m = new Image(), n = 2, im = s.img;
    function ya() { if (--n || muerto || !s.pide || s.listo) return; if (!gl && !abre()) { muerto = true; return; } try { gl.activeTexture(gl.TEXTURE0); s.ta = tex(im); s.tr = tex(m); } catch (e) { muerto = true; return; } // abierta como archivo local no se pueden leer las fotos
      mide(s); im.parentNode.insertBefore(s.cv, im.nextSibling); s.a.classList.add('rel'); s.listo = true; kick(); }
    m.onload = ya; m.src = 'img/cap' + s.n + '-r.webp?v=1'; if (im.complete && im.naturalWidth) ya(); else im.addEventListener('load', ya, { once: true });
  }
  function suelta(s) { // en el móvil, lejos de la pantalla no ocupa memoria: vuelve la captura normal
    s.pide = s.listo = false; s.cv.remove(); s.cv.width = s.cv.height = 1; s.a.classList.remove('rel'); if (gl && s.ta) { gl.deleteTexture(s.ta); gl.deleteTexture(s.tr); } s.ta = s.tr = null;
  }
  function mide(s) { var w = Math.min(movil ? 900 : 1200, Math.round(s.a.offsetHeight * s.img.naturalWidth / s.img.naturalHeight * Math.max(1.5, Math.min(2, devicePixelRatio || 1)))); s.cv.width = Math.max(320, w); s.cv.height = Math.round(s.cv.width * s.img.naturalHeight / s.img.naturalWidth); s.ox = 9; }
  function frame(now) {
    raf = 0; if (muerto || document.hidden) { prev = 0; return; } var dt = prev && now - prev < 200 ? (now - prev) / 1000 : .016, sigue = false;
    if (prev && now - prev > 70 && now - prev < 500) { if (++lento > 25) { cierra(); return; } } else lento = Math.max(0, lento - .25); prev = now;
    L.forEach(function (s) {
      if (!s.listo || !s.vista) return; var r = s.li.getBoundingClientRect(), c = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / (innerHeight * .62)));
      if (!s.t0 && s.li.classList.contains('in')) s.t0 = now; var e = s.t0 ? Math.pow(1 - Math.min(1, (now - s.t0) / 2200), 3) : 1; // al aparecer, la cámara llega de lado
      var tx = s.on ? s.mx : gx * .8, ty = (s.on ? s.my * .7 : gy * .6) + c * .85, tz = (1 - Math.abs(c)) * .05 + (s.on ? .07 : 0) - .03, k = 1 - Math.exp(-dt * 7);
      s.x += (tx - s.x) * k; s.y += (ty - s.y) * k; s.z += (tz - s.z) * k * .7; s.b += ((s.on ? 1 : 0) - s.b) * k * .7;
      var X = (s.x + e * s.lado * 1.7) * FUERZA, Y = s.y * FUERZA; if (Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(tz - s.z) * 5 + Math.abs((s.on ? 1 : 0) - s.b) > .006 || (s.t0 && e > 0)) sigue = true;
      if (Math.abs(X - s.ox) + Math.abs(Y - s.oy) + Math.abs(s.z - s.oz) + Math.abs(s.b - s.ob) * .02 < .00008) return; s.ox = X; s.oy = Y; s.oz = s.z; s.ob = s.b;
      var W = s.cv.width, H = s.cv.height; if (gc.width !== W || gc.height !== H) { gc.width = W; gc.height = H; } gl.viewport(0, 0, W, H);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.ta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.tr);
      gl.uniform2f(U.o, X, Y * W / H); gl.uniform1f(U.z, s.z); gl.uniform1f(U.b, s.b); gl.uniform2f(U.px, 1 / 800, W / H / 800); gl.drawArrays(gl.TRIANGLES, 0, 3); s.cx.drawImage(gc, 0, 0);
    });
    if (sigue) kick(); else prev = 0;
  }
  function kick() { if (!raf && !muerto) raf = requestAnimationFrame(frame); }

  [].forEach.call(sec.querySelectorAll('.pv-shot'), function (a) {
    var img = a.querySelector('img'), m = img && /cap(\d)\.webp/.exec(img.getAttribute('src')); if (!m) return;
    var s = { a: a, li: a.parentNode, img: img, n: m[1], lado: L.length % 2 ? 1 : -1, x: 0, y: 0, z: 0, b: 0, ox: 9, oy: 9, oz: 9, ob: 9, mx: 0, my: 0, on: false, vista: false }; s.cv = document.createElement('canvas'); s.cv.className = 'pv-rel'; s.cv.setAttribute('aria-hidden', 'true'); s.cx = s.cv.getContext('2d'); L.push(s);
    if (!movil) {
      a.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = s.li.getBoundingClientRect(); s.mx = -((e.clientX - b.left - a.offsetLeft) / a.offsetWidth - .5) * 2; s.my = -((e.clientY - b.top - a.offsetTop) / a.offsetHeight - .5) * 2; s.on = true; kick(); }, { passive: true });
      a.addEventListener('pointerleave', function () { s.on = false; kick(); });
    }
    new IntersectionObserver(function (e) { s.vista = e[e.length - 1].isIntersecting; if (s.vista) kick(); }).observe(s.li);
    new IntersectionObserver(function (e) { if (muerto) return; if (e[e.length - 1].isIntersecting) carga(s); else if (movil && s.pide) suelta(s); }, { rootMargin: '110% 0px' }).observe(s.li);
    new MutationObserver(kick).observe(s.li, { attributes: true, attributeFilter: ['class'] });
  });
  if (!movil) addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; gx = -(e.clientX / innerWidth - .5) * 2; gy = -(e.clientY / innerHeight - .5) * 2; if (L.some(function (s) { return s.vista; })) kick(); }, { passive: true });
  addEventListener('jjmueve', function (e) { var x = -e.detail.x * 1.2, y = e.detail.y; if (Math.abs(x - gx) + Math.abs(y - gy) < .01) return; gx = x; gy = y; if (L.some(function (s) { return s.vista; })) kick(); }); // giro del móvil (movimiento.js)
  addEventListener('scroll', function () { if (L.some(function (s) { return s.vista; })) kick(); }, { passive: true });
  addEventListener('resize', function () { L.forEach(function (s) { if (s.listo) mide(s); }); kick(); }); document.addEventListener('visibilitychange', kick);
  window.JJSaga = { L: L, frame: frame };
})();
