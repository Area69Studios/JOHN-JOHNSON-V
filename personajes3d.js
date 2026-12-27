/* La banda: los personajes son volúmenes en 3D (relieve, normales, color y sombras de contacto en img/c3-*.webp).
   Giran y cambia su luz al elegirlos, al bajar y con el ratón. Mientras se ven, respiran, se les mece el pelo y les cambia el reflejo de las gafas
   (zonas en img/c3-vivo.webp); Meregildo no, porque es un esqueleto y en la serie nunca se mueve. Fuera de la vista no dibuja nada; sin WebGL se ve el render fijo (img/p3-*.webp). */
(function () {
  // En móviles y tabletas la memoria es poca (el iPhone cerraba la página): mapas de 800 px (img/c3m-*.webp) en vez de 1200,
  // solo los del personaje a la vista y sus dos vecinos, y un único lienzo.
  var movil = window.matchMedia('(pointer: coarse)').matches;
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 a;uniform float z,lx,w,n0,al0;uniform sampler2D k;' + // a = giro (horizontal, vertical); z = grosor del volumen
    'float C(vec2 p,float i,float j){p=clamp(p,.002,.998);return texture2D(t,vec2((p.x+i)/3.,(p.y+j)/2.)).r;}float H(vec2 p){return C(p,0.,0.);}' +
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'vec3 env(vec3 r,float o){float y=-r.y,s=.10+o*.9,az=atan(r.x,r.z),g=1./(1.+o*1.6);' +
    'float L=S(.18+s,.18-s*.4,abs(az+1.-lx*.6))*S(-.8-o,-.2,y),Q=S(.22+s,.22-s*.4,abs(az-1.5))*S(-.9-o,-.3,y),T=S(.35-o*.6,1.,y);' +
    'return L*vec3(.86,1.,.97)*2.7*g+Q*vec3(.12,.98,.80)*3.*g+T*vec3(.42,.86,.8)*.9+vec3(.010,.055,.050)*(1.+y);}' +
    'float M(vec2 p,float j){p=clamp(p,.004,.996);return texture2D(k,vec2((p.x+n0)/7.,(p.y+j)/2.)).r;}' +
    'void main(){float br=sin(w*1.45)*al0,hm=M(v,0.);vec2 u=v;' +
    'u.y+=br*(.0014+.0042*S(.58,.92,v.y));u.x-=(v.x-.5)*br*.011*S(.60,.92,v.y);u.x+=al0*sin(w*.62)*.0016*S(.8,.3,v.y);' + // el pecho sube y se ensancha; la cabeza apenas
    'u+=hm*vec2(sin(w*1.05+v.y*8.+v.x*3.)*.0062+sin(w*2.2+v.y*19.)*.0018,cos(w*.85+v.x*10.)*.0024);' +
    'vec2 o=tan(a)*z;float d=1.,h=0.;vec2 p=u;for(int i=0;i<24;i++){p=u-o*(d-.5);h=H(p);if(h>=d)break;d-=1./24.;}' +
    'float d2=d+1./24.;vec2 p2=u-o*(d2-.5);float h2=H(p2);p=mix(p,p2,clamp((h-d)/max((h-d)+(d2-h2),1e-3),0.,1.));' +
    'float canto=step(.10,h-d)*step(C(p2,2.,1.),.45);' + // canto de la silueta: ahí no hay superficie, solo fondo
    'float al=C(p,2.,1.)*(1.-canto);if(al<.01){gl_FragColor=vec4(0.);return;}h=H(p);' +
    'vec3 n=vec3(C(p,1.,0.),C(p,2.,0.),0.)*2.-1.;n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));n=normalize(n);' +
    'float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y);n=vec3(n.x*cx+n.z*sx,n.y,n.z*cx-n.x*sx);n=vec3(n.x,n.y*cy+n.z*sy,n.z*cy-n.y*sy);' +
    'float al2=C(p,0.,1.),ao=C(p,1.,1.)/.8;vec3 K=normalize(vec3(-.62+lx,-.52,.60)),V=vec3(0.,0.,1.);' +
    // sombra arrojada: se camina hacia la luz por encima del relieve
    'float sh=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<14;i++){float q=(float(i)+.4+j);q=(2.+q*q*1.25)/1024.;sh=max(sh,clamp((H(p+K.xy*q)*z-(h*z+K.z*q+.0015))/(.0025+q*.12),0.,1.));}sh=1.-.86*sh;' +
    'float nv=clamp(n.z,0.,1.),fr=pow(1.-nv,4.),b=pow(al2,1.45),dk=S(.42,.12,al2);vec3 r=2.*nv*n-V;' +
    'vec3 c=vec3(.27,.60,.54)*b*1.15+vec3(.62,.66,.64)*al2*al2*al2*.55+vec3(.004,.013,.012);' +
    'float k=pow(clamp((dot(n,K)+.12)/1.12,0.,1.),1.25)*sh,rm=pow(max(dot(n,normalize(vec3(.94,-.12,.10))),0.),1.6),bk=pow(max(dot(n,normalize(vec3(-.90,.10,-.10))),0.),2.);' +
    'vec3 li=vec3(1.,1.1,1.07)*2.*k+vec3(.08,.95,.78)*2.7*rm+vec3(.35,.9,.85)*1.4*bk+vec3(.03,.12,.11)*(.6-.4*n.y);' +
    'float sp=max(dot(n,normalize(K+V)),0.);vec3 q=c*li*pow(ao,1.3)+(pow(sp,38.)+pow(sp,9.)*.07)*sh*ao*vec3(.8,1.,.96)*(.30+.5*al2-.06*dk);' +
    'float gl=M(p,1.);if(gl>.01){float jj=step(n0,.5),e=(p.x-.5-.03*jj)+(p.y-.38)*.55-lx*.30-a.x*.45-mix(.13*sin(w*.6),.17*sin(w*.85),jj)*al0;q+=gl*(1.+1.1*jj)*(S(.055,.015,abs(e))*.34+S(.014,.004,abs(e-.085))*.26+S(.42,.33,p.y)*.03)*vec3(.42,1.,.90);}' + // reflejo que cruza los cristales
    'q+=(env(r,.42)*(1.-dk)+env(r,.12)*dk)*(.022+.02*dk+.5*fr)*pow(ao,1.2);q=max(q-.010,0.)*1.12;q=q*(1.+q*.10)/(1.+q*.62)*(1.06-.55*pow(v.y,2.2));' +
    'gl_FragColor=vec4(pow(clamp(q,0.,1.),vec3(1./2.2))*al,al);}';
  var Z = { jj: .184, tomas: .326, emilio: .288, shima: .26, kaia: .322, mere: .313, yen: .253 };
  var gc = document.createElement('canvas'), gl = null, U = {}, side = 0;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function init() {
    gl = gc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var q = gl.getAttribLocation(pr, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    ['a', 'z', 'lx', 'w', 'n0', 'al0', 'k'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); return true;
  }
  function tex(im) {
    var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); // 3 × 2 mapas
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, c); c.width = c.height = 0; // se suelta ya, sin esperar al navegador
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t;
  }
  function draw(t, z, ax, ay, lx, s, n, w, vida) { if (gc.width !== s) gc.width = gc.height = s; gl.viewport(0, 0, s, s); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform2f(U.a, ax, ay); gl.uniform1f(U.z, z); gl.uniform1f(U.lx, lx); gl.uniform1f(U.w, w || 0); gl.uniform1f(U.n0, n || 0); gl.uniform1f(U.al0, vida ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function vivo(im) { // mapa de zonas que se mueven, en la segunda unidad de textura
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.uniform1i(U.k, 1); gl.activeTexture(gl.TEXTURE0);
  }
  window.JJ3D = { init: init, tex: tex, vivo: vivo, draw: draw, canvas: gc, Z: Z }; // para sacar los renders fijos

  var sec = document.getElementById('personajes'); if (!sec || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var P = [].slice.call(sec.querySelectorAll('.sa')).map(function (e) { var im = e.querySelector('img'); if (movil) im.decoding = 'sync'; return { e: e, im: im, id: im.getAttribute('data-p'), t: null, cv: null, k: '' }; });
  var raf = 0, near = false, dead = false, cur = 0, t0 = 0, mx = 0, my = 0, sx = 0, sy = 0, prev = 0, slow = 0, low = 1, vida = false, quieto = false, last = 0, movido = 0;
  function fit() { // el lienzo tiene los píxeles reales de la pantalla, para que se vea nítido
    var an = sec.querySelector('.sa-lc').offsetWidth; if (!an) return; // capa suelta por estar lejos
    var w = an * Math.max(1.35, Math.min(devicePixelRatio || 1, 3)) * low, antes = side; side = Math.max(560, Math.min(movil ? 960 : 1400, Math.round(w / 20) * 20)); if (side === antes) return; P.forEach(function (p) { p.k = ''; if (p.cv) p.cv.width = p.cv.height = side; });
  }
  function suelta(p) { if (p.cv) { p.cv.width = p.cv.height = 0; p.cv.remove(); p.cv = null; } p.k = ''; p.im.style.visibility = ''; }
  function stop() { dead = true; P.forEach(function (p) { suelta(p); if (p.t) { gl.deleteTexture(p.t); p.t = null; } }); }
  gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });
  function paint(p, ax, ay, lx) {
    if (!side) { fit(); if (!side) return false; }
    var i = P.indexOf(p), w = vida && !quieto && p.id !== 'mere' ? performance.now() / 1000 : 0, k = [ax.toFixed(3), ay.toFixed(3), lx.toFixed(2), w].join(); if (k === p.k) return false; p.k = k; draw(p.t, Z[p.id], ax, ay, lx, side, i, w, w > 0);
    if (!p.cv) { p.cv = document.createElement('canvas'); p.cv.width = p.cv.height = side; p.cv.style.objectPosition = p.im.style.objectPosition; p.e.appendChild(p.cv); p.im.style.visibility = 'hidden'; }
    var x = p.cv.getContext('2d'); x.clearRect(0, 0, side, side); x.drawImage(gc, 0, 0); return true;
  }
  function frame(now) {
    raf = 0; if (!near || dead || document.hidden) { prev = 0; return; }
    var p = P[cur]; if (!p.t) return; if (!t0) t0 = now;
    var anda = now - t0 < 1500 || Math.abs(mx - sx) + Math.abs(my - sy) > .004 || now - movido < 200;
    if (!anda && now - last < 30) { kick(); return; } last = now; // en reposo, 30 imágenes por segundo
    sx += (mx - sx) * .08; sy += (my - sy) * .08;
    var s = Math.min(1, (now - t0) / 1500), e = Math.pow(1 - s, 3), b = sec.getBoundingClientRect(), c = Math.max(-1, Math.min(1, (b.top + b.height / 2) / innerHeight - .5)); // al elegirlo llega girando
    var visto = b.top < innerHeight && b.bottom > 0;
    var did = paint(p, Math.max(-.26, Math.min(.26, -.25 * e + c * .20 + sx * (movil ? .17 : .20))), sy * .08, .55 * e - c * .35 + sx * .45);
    // si el equipo va justo, primero baja la resolución, luego deja de respirar; si aun así no llega, se quedan los renders fijos
    if (did && prev && now - prev < 500) { slow = now - prev > 55 ? slow + (now - prev > 120 ? 3 : 1) : Math.max(0, slow - 1); if (slow > 16) { if (quieto) { stop(); return; } if (low < 1) quieto = true; else { low = .6; fit(); } slow = 0; did = false; } } prev = did ? now : 0;
    if (s < 1 || Math.abs(mx - sx) + Math.abs(my - sy) > .004 || (vida && !quieto && visto && p.id !== 'mere')) kick();
  }
  function kick() { if (!raf && near && !dead) raf = requestAnimationFrame(frame); }
  window.JJ3D.pick = function (i) { cur = i; t0 = 0; quieto = false; slow = 0; if (movil) { P.forEach(function (p, j) { if (j !== i) suelta(p); }); if (started) cerca(); } if (!dead && P[i].t) paint(P[i], -.25, sy * .08, .55); kick(); }; // el primer cuadro se pinta en el mismo clic: el cambio es instantáneo
  var started = false, pidiendo = false;
  function carga(p, fin) {
    var im = new Image(), listo = function () { im.onload = im.onerror = null; im.removeAttribute('src'); fin(); };
    im.onload = function () { try { p.t = tex(im); if (P[cur] === p && movil) t0 = performance.now() - 1500; kick(); } catch (x) { dead = true; } listo(); }; // en móvil entra ya de frente, en la misma postura que el render fijo
    im.onerror = function () { p.mal = true; listo(); }; im.src = 'img/' + (movil ? 'c3m-' : 'c3-') + p.id + '.webp?v=' + (movil ? (p.id === 'jj' ? 2 : 1) : p.id === 'yen' || p.id === 'jj' ? 3 : 2);
  }
  function cerca() { // móvil: el elegido y sus vecinos, de uno en uno; los demás se sueltan
    var n = P.length, q = [cur, (cur + 1) % n, (cur + n - 1) % n].map(function (i) { return P[i]; });
    q.forEach(function (p) { if (p.im.decode) p.im.decode().catch(function () {}); });
    if (dead || pidiendo) return; P.forEach(function (p) { if (p.t && q.indexOf(p) < 0) { gl.deleteTexture(p.t); p.t = null; } });
    var p = q.filter(function (p) { return !p.t && !p.mal; })[0]; if (!p) return;
    pidiendo = true; carga(p, function () { setTimeout(function () { pidiendo = false; cerca(); }, 250); });
  }
  new IntersectionObserver(function (e) {
    near = e[0].isIntersecting; if (!near) return; sec.classList.remove('lejos'); // al saltar desde el menú, las capas tienen que existir antes de medir
    if (started) { if (movil && !dead) fit(); kick(); return; } kick();
     started = true;
    if (movil) try { // si la página se cerró sola con el 3D en marcha, al volver se quedan los renders fijos
      if (sessionStorage.getItem('jj3d')) { dead = true; return; }
      var marca = function () { if (document.hidden) sessionStorage.removeItem('jj3d'); else sessionStorage.setItem('jj3d', '1'); };
      marca(); document.addEventListener('visibilitychange', marca); addEventListener('pagehide', function () { sessionStorage.removeItem('jj3d'); });
    } catch (x) {}
    if (!init()) { dead = true; return; } fit(); addEventListener('resize', function () { fit(); kick(); });
    var mv = new Image(); mv.onload = function () { vivo(mv); vida = true; kick(); }; mv.src = 'img/c3-vivo.webp?v=4';
    if (movil) { cerca(); return; }
    var cola = P.slice(cur).concat(P.slice(0, cur)); (function sig() { var p = cola.shift(); if (p && !dead) carga(p, sig); })(); // uno detrás de otro, empezando por el que se ve
  }, { rootMargin: '80% 0px' }).observe(sec);
  addEventListener('scroll', function () { movido = performance.now(); kick(); }, { passive: true });
  addEventListener('jjmueve', function (e) { mx = e.detail.x; my = -e.detail.y; if (Math.abs(mx - sx) + Math.abs(my - sy) > .008) kick(); }); // al mover el móvil, el personaje se vuelve hacia quien mira
  sec.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; mx = (e.clientX / innerWidth - .5) * 2; my = -(e.clientY / innerHeight - .5) * 2; kick(); }, { passive: true });
})();
