/* Portada con profundidad: la foto de Johnson se convierte en relieve (con un mapa de profundidad) y la luz
   sigue al ratón. En vertical hay otra foto, con su propio mapa. Solo dibuja cuando algo se mueve: parado no gasta nada. */
(function () {
  var img = document.querySelector('.photo img'), root = document.documentElement;
  if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  cv.className = 'deep'; cv.setAttribute('aria-hidden', 'true');
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D a,d;uniform vec2 o,l;uniform float k;uniform vec2 m;' +
    'float D(vec2 p){return texture2D(d,p).r;}float L(vec2 p){return dot(texture2D(a,p).rgb,vec3(.3,.5,.2));}' +
    'void main(){vec2 e=smoothstep(vec2(0.),vec2(.06,.10),v)*smoothstep(vec2(0.),vec2(.06,.10),1.-v);vec2 of=o*e.x*e.y;' +
    // relieve: se recorre el mapa de profundidad de cerca a lejos hasta tocar la superficie
    'float z=1.,h=0.;vec2 p=v;for(int i=0;i<28;i++){p=v-of*(z-.45);h=D(p);if(h>=z)break;z-=1./28.;}' +
    'float z2=z+1./28.;vec2 p2=v-of*(z2-.45);float h2=D(p2);float w=clamp((h-z)/max((h-z)+(z2-h2),1e-3),0.,1.);p=mix(p,p2,w);' +
    'vec3 c=texture2D(a,p).rgb;' +
    // normales: forma general + textura fina (la paja del sombrero, las cuerdas)
    'float as=m.x/m.y;vec2 t=1./m,f=.5/m;' +
    'vec2 g=vec2(D(p+t*3.*vec2(1,0))-D(p-t*3.*vec2(1,0)),D(p+t*3.*vec2(0,1))-D(p-t*3.*vec2(0,1)))*2.4+vec2(L(p+f*vec2(1.5,0))-L(p-f*vec2(1.5,0)),L(p+f*vec2(0,1.5))-L(p-f*vec2(0,1.5)))*1.1;' +
    'vec3 n=normalize(vec3(-g,.42));vec3 P=vec3(p*vec2(as,1.),D(p)*.35),Q=vec3(l*vec2(as,1.),.62),r=Q-P;float q=dot(r,r);r=normalize(r);' +
    'float at=1./(1.+q*5.),df=max(dot(n,r),0.),sp=pow(max(dot(n,normalize(r+vec3(0,0,1))),0.),26.),fg=smoothstep(.30,.46,D(p)),lu=dot(c,vec3(.3,.5,.2));' +
    'float rim=pow(1.-n.z,2.2)*max(dot(normalize(vec3(-g,.001)),normalize(vec3(r.xy,.001))),0.);' +
    'vec3 li=vec3(1.,.80,.52);c+=k*at*(c*li*df*1.15*(.35+.65*fg)+li*sp*(.03+lu*.5)*fg+li*rim*.40*fg*(.25+lu));' +
    'gl_FragColor=vec4(c,1.);}';
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var q = gl.getAttribLocation(pr, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['a', 'd', 'o', 'l', 'k', 'm'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  function tex(unit, src, w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0 + unit); TX.push(gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, TX[TX.length - 1]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); c.width = c.height = 0;
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  }
  var small = innerWidth < 900, W = 0, H = 0, A = [0, 0], alta = matchMedia('(max-aspect-ratio: 1/1)'), dead = false, raf = 0, t0 = 0, prev = 0, slow = 0;
  var tx = 0, ty = 0, x = 0, y = 0, k = 0, tk = 0, lx = .32, ly = .3; // destino y posición suavizada del ratón, fuerza de la luz
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; cv.remove(); });
  function visible() { return !dead && !document.hidden && !root.classList.contains('past') && !root.classList.contains('intro-on'); }
  function frame(now) {
    raf = 0; if (!visible()) return;
    // si el equipo no puede con el relieve (varios cuadros seguidos lentos), se queda la foto normal
    if (prev && now - prev < 400 && t0 && now - t0 > 3400) { slow = now - prev > 45 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14) { dead = true; cv.remove(); return; } }
    prev = now; if (!t0) t0 = now; var s = Math.min(1, (now - t0) / 3200), e = Math.pow(1 - s, 3); // al abrirse la portada, la cámara llega girando
    x += (tx - x) * .07; y += (ty - y) * .07; k += (tk - k) * .06;
    var swp = s < 1 ? Math.sin(s * Math.PI) : 0; // y una luz recorre a Johnson una vez
    gl.viewport(0, 0, W, H); gl.uniform1i(U.a, 0); gl.uniform1i(U.d, 1); gl.uniform2f(U.m, A[0], A[1]);
    gl.uniform2f(U.o, x * .034 + e * .05, y * .034 - Math.min(1, scrollY / innerHeight) * .05); gl.uniform1f(U.k, Math.max(k, swp * 1.1));
    gl.uniform2f(U.l, s < 1 && k < swp ? .12 + s * .75 : lx, s < 1 && k < swp ? .30 : ly); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (s < 1 || Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tk - k) > .003) kick();
  }
  function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  var TX = [];
  function sube(dep) { // la foto y su relieve, a la gráfica
    var v = alta.matches; TX.forEach(function (t) { gl.deleteTexture(t); }); TX = []; W = v ? 880 : small ? 1440 : 2048; H = Math.round(v ? W * 2532 / 1170 : W * 1317 / 2880); A = v ? [420, 909] : [960, 439];
    cv.width = W; cv.height = H; tex(0, img, W, H); tex(1, dep, A[0], A[1]);
  }
  function start(dep) {
    try { sube(dep); } catch (e) { return; } // abierta como archivo local no se puede leer la foto
    img.parentNode.insertBefore(cv, img.nextSibling);
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || scrollY > innerHeight) return;
      tx = -(e.clientX / innerWidth - .5) * 2; ty = -(e.clientY / innerHeight - .5) * 2; tk = 1;
      var b = cv.getBoundingClientRect(), z = Math.max(b.width / W, b.height / H); lx = (e.clientX - b.left) / (W * z); ly = (e.clientY - b.top - (b.height - H * z) / 2) / (H * z); kick();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { tx = ty = tk = 0; kick(); });
    addEventListener('jjmueve', function (e) { if (!visible()) return; tx = -e.detail.x; ty = e.detail.y; lx = .38 - tx * .18; ly = .35; tk = .7; if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tk - k) > .008) kick(); }); // giro del móvil (movimiento.js)
    addEventListener('scroll', function () { if (visible()) kick(); }, { passive: true });
    document.addEventListener('visibilitychange', kick); new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });
    kick();
  }
  function mapa(fin) { var dep = new Image(); dep.onload = function () { if (img.complete && img.naturalWidth) fin(dep); else img.addEventListener('load', function () { fin(dep); }, { once: true }); }; dep.src = 'img/portada-' + (alta.matches ? 'v' : 'h') + '-prof.webp?v=1'; }
  mapa(start);
  if (alta.addEventListener) alta.addEventListener('change', function () { cv.style.visibility = 'hidden'; setTimeout(function () { mapa(function (dep) { if (dead) return; try { sube(dep); cv.style.visibility = ''; kick(); } catch (e) {} }); }, 60); }); // al girar el móvil cambia la foto
})();
