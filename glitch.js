/* Glitch de fondo: un shader que rompe la imagen de cada sección (cortes, arrastre de píxeles, mosaico y puntos de datos)
   en ráfagas cortas cada pocos segundos. Entre ráfaga y ráfaga no dibuja nada. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var CADA = 6500, VARIA = 2500, DURA = 950; // ms: una ráfaga cada 6,5–9 s
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var cv = document.createElement('canvas'); cv.className = 'gx'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  var FS = 'precision highp float;uniform sampler2D tx;uniform vec2 res,off,siz;uniform float f,amp,u,al,ink;uniform vec2 c1,c2;uniform vec4 dk;' +
    'float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
    'vec4 S(vec2 p){vec2 v=(p-off)/siz;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0.);return texture2D(tx,v);}' +
    'float L(vec4 c){return dot(c.rgb,vec3(.3,.5,.2));}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);' +
    // zona de la ráfaga: una o dos franjas, no toda la pantalla
    'float z=max(1.-smoothstep(.35,1.,abs(p.y-c1.x)/c1.y),1.-smoothstep(.35,1.,abs(p.y-c2.x)/c2.y));float a=amp*z;' +
    // cortes: filas de alto irregular que se desplazan enteras
    'float y1=floor(p.y/(u*22.)+h(vec2(f,1.))*3.),y2=floor(p.y/(u*7.)+h(vec2(f,2.))*3.);' +
    'float r1=h(vec2(y1,f)),r2=h(vec2(y2,f+9.));float m1=step(1.-a*.55,r1),m2=step(1.-a*.30,r2);' +
    'float x0=h(vec2(y1,f+3.))*res.x,w0=(.18+h(vec2(y1,f+4.))*.6)*res.x;float in1=m1*step(x0-w0*.5,p.x)*step(p.x,x0+w0*.5);' +
    'float x2=h(vec2(y2,f+5.))*res.x,w2=(.06+h(vec2(y2,f+6.))*.34)*res.x;float in2=m2*step(x2-w2*.5,p.x)*step(p.x,x2+w2*.5);' +
    'float d=(h(vec2(y1,f+7.))-.5)*u*150.*in1+(h(vec2(y2,f+8.))-.5)*u*230.*in2;' +
    // bloques sueltos
    'vec2 bs=vec2(46.,18.)*u;vec2 b=floor(p/bs);float rb=h(b+f*1.7);float mb=step(1.-a*.30,rb)*step(1.-a*.75,h(vec2(b.y,f+21.)))*.999;d+=(h(b+f)-.5)*u*90.*mb;' +
    'float m=max(max(in1,in2),mb);if(m<.5)discard;' +
    'vec2 q=vec2(p.x+d,p.y);' +
    // arrastre: la fila se estira desde un punto, como un vídeo que pierde datos
    'float sm=in2*step(.52,h(vec2(y2,f+11.)));float st=u*(60.+h(vec2(y2,f+12.))*160.);q.x=mix(q.x,floor(q.x/st)*st+mod(q.x,st)*.06,sm);' +
    // mosaico de compresión
    'float mo=step(.5,h(b+f+13.))*mb+in1*step(.78,h(vec2(floor(p.x/(u*46.)),y1+f)));vec2 k=vec2(u*5.);q=mix(q,(floor(q/k)+.5)*k,min(mo,1.));' +
    // separación de luz: el contorno se desdobla en verde agua a un lado y blanco al otro
    'float s=u*(7.+13.*h(vec2(y1,f+15.)));vec4 c=S(q),cl=S(q-vec2(s,0.)),cr=S(q+vec2(s,0.));float l=L(c)*c.a,ll=L(cl)*cl.a,lr=L(cr)*cr.a;' +
    'float lt=clamp(l*1.25,0.,1.);vec3 ram=mix(vec3(.021,.031,.055),vec3(.455,.275,.22),smoothstep(0.,.45,lt));ram=mix(ram,vec3(1.,.973,.918),smoothstep(.4,1.,lt));vec3 o=mix(c.rgb*c.a,ram*c.a,.7)+vec3(1.,.903,.714)*max(ll-l,0.)*1.35+vec3(1.,.97,.911)*max(lr-l,0.)*.7;float A=max(c.a,max(ll,lr));' +
    // matriz de puntos de datos, como la de la foto de portada
    'vec2 g=p/(u*6.);vec2 gi=floor(g);float dt=(1.-smoothstep(.16,.30,length(fract(g)-.5)))*step(.45,h(gi+floor(f*.5)))*step(.70,h(vec2(y1+31.,f)))*in1;' +
    'o+=vec3(1.,.903,.714)*dt*(.25+.5*h(gi))*ink;A=max(A,dt*.7*ink);' +
    // líneas finas de barrido y filo de luz en el borde del corte
    'o*=.86+.14*step(.5,fract(p.y/(u*3.)));float fy=fract(p.y/(u*22.)+h(vec2(f,1.))*3.);float e=in1*(1.-step(u*1.1/(u*22.),fy))*step(.6,h(vec2(y1,f+17.)));o+=vec3(1.,.957,.871)*e*.45*ink;A=max(A,e*.6*ink);' +
    'vec2 n=p/res;float kd=mix(dk.x,dk.y,smoothstep(0.,.62,mix(n.x,n.y,dk.z)));o*=kd;float af=al*min(A,1.);gl_FragColor=vec4(min(o,vec3(1.))*al,mix(af,al,dk.w));}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['tx', 'res', 'off', 'siz', 'f', 'amp', 'u', 'al', 'ink', 'c1', 'c2', 'dk'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

  var texs = {}, dead = false;
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; cv.remove(); });
  var movil = window.matchMedia('(pointer: coarse)').matches, usadas = [];
  function tex(im) { // una textura por imagen, reducida a 1280 px; en móvil, a 800 px y solo se guardan las dos últimas
    var k = im.currentSrc || im.src; if (texs[k]) return texs[k];
    if (movil) { usadas.push(k); if (usadas.length > 2) { var v = usadas.shift(); gl.deleteTexture(texs[v]); delete texs[v]; } }
    var s = Math.min(1, (movil ? 800 : 1280) / im.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); c.width = c.height = 0;
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    return (texs[k] = t);
  }
  function cover(im, b, px, py) { var k = Math.max(b.width / im.naturalWidth, b.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; return [b.left + (b.width - w) * px, b.top + (b.height - h) * py, w, h]; }
  function pos(im) { var p = getComputedStyle(im).objectPosition.split(' '); return [parseFloat(p[0]) / 100 || 0, parseFloat(p[1]) / 100 || 0]; }
  function load(src) { var i = new Image(); i.src = src; return i; }
  var foto = $('.photo img'), sino = [], port = function () { return innerWidth <= 900 ? 1 : 0; };
  // dónde va el lienzo en cada sección y qué imagen rompe
  var S = [
    { id: '', host: $('.photo'), src: function () { var p = pos(foto); return { im: foto, r: cover(foto, foto.getBoundingClientRect(), p[0], p[1]) }; }, al: 1, amp: 1, ink: 1, dk: [1, 1, 0, 1] },
    { id: 'sinopsis', host: $('.sino-in'), src: function (b) { var q = port(), im = sino[q] = sino[q] || load('img/sino-jj5' + (q ? 'm' : '') + '.webp?v=1'); return { im: im, r: cover(im, b, q ? .5 : .24, 0) }; }, al: 1, amp: .9, ink: .6, dk: function () { return port() ? [.55, .15, 1, 1] : [.62, .16, 0, 1]; } },
    { id: 'previamente', host: $('.prev-glass'), src: function (b) { return { im: foto, r: cover(foto, b, .42, .5) }; }, al: .45, amp: .95, ink: .8, dk: [1, 1, 0, 0] },
    { id: 'personajes', host: $('.sa-lc'), src: function () { var im = $('.sa.on img'), p = pos(im); return { im: im, r: cover(im, im.getBoundingClientRect(), p[0], p[1]) }; }, al: 1, amp: .75, ink: .7, dk: [1, 1, 0, 0] },
    { id: 'kruger', host: $('.kr-pin'), src: function () { var e = $('.kr-cam img:nth-of-type(4)'), r = e.getBoundingClientRect(); return { im: e, r: [r.left, r.top, r.width, r.height] }; }, al: .8, amp: .8, ink: .6, dk: [1, 1, 0, 0] },
    { id: 'final', host: $('.fin-pin'), src: function (b) { var e = $('.fin.end .fin-set'); if (e && e.naturalWidth) { var r = e.getBoundingClientRect(); return { im: e, r: [r.left, r.top, r.width, r.height] }; } return { im: foto, r: cover(foto, b, .42, .5) }; }, al: .48, amp: .95, ink: .8, dk: [1, 1, 0, 0] }
  ];
  S.forEach(function (s) { // hueco para el lienzo: recortado al panel y, si éste es más alto que la pantalla, siguiéndola
    var w = document.createElement('div'); w.className = 'gx-w gx-' + (s.id || 'top'); s.box = w; if (s.id === 'sinopsis' || s.id === 'previamente' || s.id === 'final') s.host.insertBefore(w, s.host.firstChild); else s.host.appendChild(w);
  });
  function now() { var n = 0, y = innerHeight * .55; for (var i = 1; i < S.length; i++) if (document.getElementById(S[i].id).getBoundingClientRect().top < y) n = i; return n; }

  var run = 0, timer = 0;
  function env(k) { // aviso corto, silencio, golpe principal y réplica
    return k < .09 ? .5 : k < .2 ? 0 : k < .62 ? 1 - (k - .2) * .9 : k < .74 ? 0 : k < .86 ? .45 : 0;
  }
  function burst(o) {
    if (dead || document.hidden || root.classList.contains('intro-on')) return;
    o = o || {}; var s = S[now()], dur = o.dur || DURA, id = ++run, t0 = 0, lastF = -1;
    var q = s.src(s.box.getBoundingClientRect()); if (!q.im || !q.im.complete || !q.im.naturalWidth) return;
    var T; try { T = tex(q.im); } catch (e) { dead = true; return; } // sin permiso para leer la imagen (abierta como archivo local)
    if (cv.parentNode !== s.box) s.box.appendChild(cv);
    var seed = Math.random() * 500, z1 = [.15 + Math.random() * .7, .10 + Math.random() * .13], z2 = [Math.random(), .04 + Math.random() * .07];
    if (o.full) { z1 = [.45, .6]; z2 = [.5, .6]; }
    cv.style.visibility = 'visible';
    (function step(t) {
      if (id !== run) return; if (!t0) t0 = t; var k = (t - t0) / dur;
      if (k >= 1 || dead) { cv.style.visibility = 'hidden'; return; }
      requestAnimationFrame(step);
      var fr = Math.floor((t - t0) / 62); if (fr === lastF) return; lastF = fr; // cambia 16 veces por segundo: se lee como vídeo roto, no como ruido
      var a = o.full ? 1 - k : env(k), b = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.5), W = Math.round(b.width * d), H = Math.round(b.height * d);
      if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (a <= 0) return;
      var r = s.src(s.box.getBoundingClientRect()).r, dk = typeof s.dk === 'function' ? s.dk() : s.dk, u = d * Math.max(.7, Math.min(1.25, b.width / 1200));
      gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform2f(U.res, W, H); gl.uniform2f(U.off, (r[0] - b.left) * d, (r[1] - b.top) * d); gl.uniform2f(U.siz, r[2] * d, r[3] * d);
      gl.uniform1f(U.f, Math.floor(seed) + fr); gl.uniform1f(U.amp, a * s.amp * (o.amp || 1)); gl.uniform1f(U.u, u); gl.uniform1f(U.al, s.al); gl.uniform1f(U.ink, s.ink);
      gl.uniform2f(U.c1, z1[0] * H, z1[1] * H); gl.uniform2f(U.c2, z2[0] * H, z2[1] * H); gl.uniform4f(U.dk, dk[0], dk[1], dk[2], dk[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })(performance.now());
  }
  function loop() { clearTimeout(timer); timer = setTimeout(function () { burst(); loop(); }, CADA + Math.random() * VARIA); }
  window.JJGlitch = function (o) { burst(o); loop(); }; // ráfaga a petición (cambio de sección o de personaje): reinicia la cuenta
  loop();
})();
