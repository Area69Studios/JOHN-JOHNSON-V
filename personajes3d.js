/* La banda: los personajes son volúmenes en 3D (relieve, normales, color y sombras de contacto).
   Cada uno son dos capas: el cuerpo (img/c3b-*.webp, con lo que hay detrás del pelo reconstruido) y el pelo y los cordones (img/c3h-*.webp).
   Solo se mueve la segunda, así la piel y la ropa no se estiran nunca. Meregildo va en una sola (img/c3-mere.webp).
   Giran y cambia su luz al elegirlos, al bajar y con el ratón. Mientras se ven, respiran, se les mece el pelo y les cambia el reflejo de las gafas
   (zonas en img/c3-vivo.webp); Meregildo no, porque es un esqueleto y en la serie nunca se mueve. Fuera de la vista no dibuja nada; sin WebGL se ve el render fijo (img/p3-*.webp). */
(function () {
  // En móviles y tabletas la memoria es poca (el iPhone cerraba la página): mapas de 800 px (c3bm-, c3hm-, c3m-) en vez de 1200,
  // solo los del personaje a la vista y sus dos vecinos, y un único lienzo.
  var movil = window.matchMedia('(pointer: coarse)').matches;
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 a;uniform float z,lx,w,n0,al0,ca;uniform sampler2D k,o2,cc;uniform vec3 T0,T1,T2;uniform vec2 F[6];' + // a = giro (horizontal, vertical); z = grosor del volumen
    'float C(vec2 p,float i,float j){p=clamp(p,.002,.998);return texture2D(t,vec2((p.x+i)/3.,(p.y+j)/2.)).r;}float H(vec2 p){return C(p,0.,0.);}' + // ca: 0 = una sola capa, 1 = cuerpo, 2 = pelo; o2 = la otra capa
    'float O(vec2 p,float m){p=clamp(p,.002,.998);float r=texture2D(o2,vec2(p.x/3.,p.y/2.)).r;return r>m&&texture2D(o2,vec2((p.x+2.)/3.,(p.y+1.)/2.)).r>.4?r:0.;}' +
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'vec3 env(vec3 r,float o){float y=-r.y,s=.10+o*.9,az=atan(r.x,r.z),g=1./(1.+o*1.6);' +
    'float L=S(.18+s,.18-s*.4,abs(az+1.-lx*.6))*S(-.8-o,-.2,y),Q=S(.22+s,.22-s*.4,abs(az-1.5))*S(-.9-o,-.3,y),T=S(.35-o*.6,1.,y);' +
    'return L*T0*2.6*g+Q*T1*2.6*g+T*mix(T0,T2,.5)*.7+T2*.045*(1.+y);}' +
    'float M(vec2 p,float j){p=clamp(p,.004,.996);return texture2D(k,vec2((p.x+n0)/7.,(p.y+j)/4.)).r;}' +
    // cada mechón u objeto cuelga de tres muelles (ver «Física»): el gris del mapa dice a qué distancia de la raíz está el punto, y la curva es suave
    'vec2 Q(vec2 a,vec2 b,vec2 c,float m){float i=1.-m;return 3.*i*i*m*a+3.*i*m*m*b+m*m*m*c;}' +
    'vec2 W(vec2 v){float h=M(v,0.),o=M(v,2.);return h*al0*vec2(sin(w*1.05+v.y*5.)*.0050+sin(w*2.2+v.y*7.)*.0010,cos(w*.85+v.x*5.)*.0018)+o*al0*vec2(sin(w*.9+v.y*4.)*.0045,0.)-Q(F[0],F[1],F[2],h)-Q(F[3],F[4],F[5],o);}' +
    'void main(){if(ca>1.5&&M(v,0.)+M(v,2.)<.006)discard;float br=sin(w*1.45)*al0;vec2 u=v,D=vec2(0.);' +
    'u.y+=br*(.0014+.0042*S(.58,.92,v.y));u.x-=(v.x-.5)*br*.011*S(.60,.92,v.y);u.x+=al0*sin(w*.62)*.0016*S(.8,.3,v.y);' + // el pecho sube y se ensancha; la cabeza apenas
    'if(ca>1.5){D=W(u);u+=D;}' + // solo se desplaza la capa del pelo
    'vec2 o=tan(a)*z;float d=1.,h=0.;vec2 p=u;for(int i=0;i<24;i++){p=u-o*(d-.5);h=H(p);if(h>=d)break;d-=1./24.;}' +
    'float d2=d+1./24.;vec2 p2=u-o*(d2-.5);float h2=H(p2);p=mix(p,p2,clamp((h-d)/max((h-d)+(d2-h2),1e-3),0.,1.));' +
    'float canto=step(.10,h-d)*step(C(p2,2.,1.),.45);' + // canto de la silueta: ahí no hay superficie, solo fondo
    'float al=C(p,2.,1.)*(1.-canto);if(ca>1.5)al*=1.-M(p-D,3.)*S(.0006,.005,length(D));if(al<.01){gl_FragColor=vec4(0.);return;}h=H(p);' +
    'vec3 n=vec3(C(p,1.,0.),C(p,2.,0.),0.)*2.-1.;n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));n=normalize(n);' +
    'float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y);n=vec3(n.x*cx+n.z*sx,n.y,n.z*cx-n.x*sx);n=vec3(n.x,n.y*cy+n.z*sy,n.z*cy-n.y*sy);' +
    'float al2=C(p,0.,1.),ao=C(p,1.,1.)/.8;vec3 K=normalize(vec3(-.62+lx,-.52,.60)),V=vec3(0.,0.,1.);' +
    // sombra arrojada: se camina hacia la luz por encima del relieve
    'vec2 E=ca>1.5?-D:ca>.5?W(p):vec2(0.);float sh=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<14;i++){float q=(float(i)+.4+j);q=(2.+q*q*1.25)/1024.;vec2 e=p+K.xy*q;float hs=H(e);if(ca>1.5&&hs>h&&C(e,2.,1.)<.4)hs=0.;if(ca>.5)hs=max(hs,O(p+K.xy*q+E,h+K.z*q/z));sh=max(sh,clamp((hs*z-(h*z+K.z*q+.0015))/(.0025+q*.12),0.,1.));}sh=1.-.86*sh;' +
    'float nv=clamp(n.z,0.,1.),fr=pow(1.-nv,4.),b=pow(al2,1.45),dk=S(.42,.12,al2);vec3 r=2.*nv*n-V;' +
    'vec3 cr=pow(texture2D(cc,clamp(p,.004,.996)).rgb*2.,vec3(2.5));vec3 c=cr*(b*.62+al2*al2*al2*.42)+vec3(.005);' + // el color natural de la ilustración, sobre su claridad +
    'float k=pow(clamp((dot(n,K)+.12)/1.12,0.,1.),1.25)*sh,rm=pow(max(dot(n,normalize(vec3(.94,-.12,.10))),0.),1.6),bk=pow(max(dot(n,normalize(vec3(-.90,.10,-.10))),0.),2.);' +
    'vec3 li=T0*2.2*k+T1*2.5*rm+T2*1.3*bk+(T2*.10+.03)*(.6-.4*n.y);' +
    'float sp=max(dot(n,normalize(K+V)),0.);vec3 q=c*li*pow(ao,1.3)+(pow(sp,38.)+pow(sp,9.)*.07)*sh*ao*T0*(.30+.5*al2-.06*dk);' +
    'float gl=ca>1.5?0.:M(p,1.);if(gl>.01){float jj=step(n0,.5),e=(p.x-.5-.03*jj)+(p.y-.38)*.55-lx*.30-a.x*.45-mix(.13*sin(w*.6),.17*sin(w*.85),jj)*al0;q+=gl*(1.+1.1*jj)*(S(.055,.015,abs(e))*.34+S(.014,.004,abs(e-.085))*.26+S(.42,.33,p.y)*.03)*mix(T0,T2,.6);}' + // reflejo que cruza los cristales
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
    ['a', 'z', 'lx', 'w', 'n0', 'al0', 'k', 'F', 'ca', 'o2', 'cc', 'T0', 'T1', 'T2'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(U.o2, 2); gl.uniform1i(U.cc, 3); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  /* Cada uno tiene su mundo de color: luz principal, contraluz y relleno. El color de la piel, la ropa y el pelo sale de su ilustración (img/c3c-*.webp, muy pequeña). */
  var TONO = window.JJTONO = {
    jj: [[1.06, 1, .95], [1, .36, .62], [.62, .42, .95]], tomas: [[1.06, 1, .93], [.98, .80, .42], [.52, .58, .36]], emilio: [[1.08, .99, .86], [1.05, .60, .16], [.75, .50, .28]], shima: [[1.08, .97, .88], [1.1, .34, .12], [.80, .30, .24]],
    kaia: [[1.04, .99, .97], [.60, .40, 1.15], [.42, .36, .95]], mere: [[1, 1.03, .90], [.52, .95, .22], [.35, .62, .40]], yen: [[.94, 1, 1.08], [.14, .62, 1.12], [.30, .50, 1]]
  };
  function croma(im) { // va en su propia unidad de textura, a color
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); if (im.close) im.close();
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); gl.activeTexture(gl.TEXTURE0); return t;
  }
  function tex(im) {
    var c = im; if (!im.close) { c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); } // 3 × 2 mapas
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, c); if (c === im) im.close(); else c.width = c.height = 0; // se suelta ya, sin esperar al navegador
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t;
  }
  var CERO = new Float32Array(12);
  function draw(t, z, ax, ay, lx, s, n, w, vida, fis) { // t = [cuerpo, pelo] o [todo]; t.c = su color y t.id = quién es
    var T = TONO[t.id] || TONO.jj; gl.uniform3fv(U.T0, T[0]); gl.uniform3fv(U.T1, T[1]); gl.uniform3fv(U.T2, T[2]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t.c);
    gl.uniform2fv(U.F, fis || CERO); if (gc.width !== s) gc.width = gc.height = s; gl.viewport(0, 0, s, s);
    gl.uniform2f(U.a, ax, ay); gl.uniform1f(U.z, z); gl.uniform1f(U.lx, lx); gl.uniform1f(U.w, w || 0); gl.uniform1f(U.n0, n || 0); gl.uniform1f(U.al0, vida ? 1 : 0);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t[1] || t[0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t[0]);
    gl.disable(gl.BLEND); gl.uniform1f(U.ca, t[1] ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!t[1]) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t[0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t[1]);
    gl.enable(gl.BLEND); gl.uniform1f(U.ca, 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function vivo(im) { // mapa de zonas que se mueven, en la segunda unidad de textura
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.uniform1i(U.k, 1); gl.activeTexture(gl.TEXTURE0);
  }
  window.JJ3D = { init: init, tex: tex, vivo: vivo, draw: draw, croma: croma, canvas: gc, Z: Z }; // para sacar los renders fijos

  var sec = document.getElementById('personajes'); if (!sec || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var P = [].slice.call(sec.querySelectorAll('.sa')).map(function (e) { var im = e.querySelector('img'); if (movil) im.decoding = 'sync'; return { e: e, im: im, id: im.getAttribute('data-p'), t: null, cv: null, k: '' }; });
  var raf = 0, near = false, dead = false, cur = 0, t0 = 0, mx = 0, my = 0, sx = 0, sy = 0, prev = 0, slow = 0, low = 1, vida = false, quieto = false, last = 0, movido = 0;
  function fit() { // el lienzo tiene los píxeles reales de la pantalla, para que se vea nítido
    var an = sec.querySelector('.sa-lc').offsetWidth; if (!an) return; // capa suelta por estar lejos
    var w = an * Math.max(1.35, Math.min(devicePixelRatio || 1, 3)) * low, antes = side; side = Math.max(560, Math.min(movil ? 960 : 1400, Math.round(w / 20) * 20)); if (side === antes) return; P.forEach(function (p) { p.k = ''; if (p.cv) p.cv.width = p.cv.height = side; });
  }
  function suelta(p) { if (p.cv) { p.cv.width = p.cv.height = 0; p.cv.remove(); p.cv = null; } p.k = ''; p.im.style.visibility = ''; }
  function stop() { dead = true; P.forEach(function (p) { suelta(p); tira(p); }); }
  function tira(p) { if (p.t) { p.t.concat(p.t.c).forEach(function (t) { gl.deleteTexture(t); }); p.t = null; } }
  gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });
  /* Física. Cada personaje tiene dos cadenas de tres muelles: el pelo (ligero) y los objetos que cuelgan (pesados, tardan más en pararse).
     La raíz va pegada a la cabeza: cuando gira por el ratón, el móvil, el scroll o al entrar, los tramos se quedan atrás, la adelantan y rebotan. */
  var FIS = { // [rigidez, freno, cuánto se nota] del pelo y de los objetos
    jj: [[105, 8.4, 1.05], [48, 4.4, 1.15]], tomas: [[280, 12, .9], [90, 6, 0]], emilio: [[55, 5.6, 1.15], [80, 6, 1]],
    shima: [[72, 6.8, 1.15], [70, 5.6, 1]], kaia: [[135, 9.4, 1.05], [130, 6, 1]], yen: [[90, 7.6, 1.15], [70, 5.6, 1]] };
  var Y = new Float32Array(12), VY = new Float32Array(12), OF = new Float32Array(12), rx = 0, ry = 0, tf = 0, nerv = 0, gx = 0, emx = 0, emy = 0, sy0 = 0, vs = 0;
  function calma() { Y.fill(0); VY.fill(0); OF.fill(0); tf = 0; nerv = 0; emx = emy = 0; }
  function fisica(p, ax, ay, now) {
    var f = FIS[p.id]; if (!f) return CERO;
    var nx = ax * .20 + mx * .018, ny = ay * .22 + my * .012, dt = tf ? Math.min(.05, (now - tf) / 1000) : 0, sc = window.scrollY;
    if (!tf) { rx = nx; ry = ny; sy0 = sc; for (var q = 0; q < 6; q++) { Y[q * 2] = nx; Y[q * 2 + 1] = ny; } } tf = now;
    if (dt) vs += (Math.max(-1, Math.min(1, (sc - sy0) / innerHeight / dt / 2.5)) - vs) * .3; sy0 = sc;
    var n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, x0 = rx, y0 = ry; nerv = 0;
    for (var s = 1; s <= n && h; s++) { // pasos cortos y fijos: el muelle no se descontrola aunque el móvil vaya lento
      var kx = x0 + (nx - x0) * s / n, ky = y0 + (ny - y0) * s / n;
      for (var c = 0; c < 2; c++) for (var j = 0; j < 3; j++) {
        var i = c * 6 + j * 2, ax0 = j ? Y[i - 2] : kx, ay0 = j ? Y[i - 1] : ky, K = f[c][0], C = f[c][1], peso = K * (c ? .017 : .010);
        VY[i] += ((ax0 - Y[i]) * K - VY[i] * C + gx * peso + emx * (c ? 1.3 : 1)) * h; // peso: con el móvil inclinado cuelgan hacia abajo
        VY[i + 1] += ((ay0 - Y[i + 1]) * K * 1.25 - VY[i + 1] * C + vs * .55 + emy * (c ? 1.3 : 1)) * h;
        Y[i] += VY[i] * h; Y[i + 1] += VY[i + 1] * h;
      }
    }
    emx *= Math.pow(.02, dt); emy *= Math.pow(.02, dt); rx = nx; ry = ny;
    for (var g = 0; g < 12; g++) { var top = g % 2 ? .02 : g < 6 ? .037 : .04, d = (Y[g] - (g % 2 ? ry : rx)) * f[g < 6 ? 0 : 1][2]; OF[g] = top * Math.tanh(d / top); nerv = Math.max(nerv, Math.abs(VY[g])); }
    return OF;
  }
  window.JJ3D.fisica = function (id, ax, ay, now, x, y) { mx = x; my = y; return fisica({ id: id }, ax, ay, now); }; window.JJ3D.calma = calma; // la sala oscura usa los mismos muelles (mientras, esta sección está en pausa)
  var mero = null; // modo Meregildo: todos los personajes son él
  function piel(p) { return mero && mero.t ? mero : p; }
  function paint(p, ax, ay, lx) {
    if (!side) { fit(); if (!side) return false; }
    var f = piel(p), i = P.indexOf(f), w = vida && !quieto && f.id !== 'mere' ? performance.now() / 1000 : 0, k = [ax.toFixed(3), ay.toFixed(3), lx.toFixed(2), w, f.id].join(); if (k === p.k) return false; p.k = k; draw(f.t, Z[f.id], ax, ay, lx, side, i, w, w > 0, w ? fisica(p, ax, ay, performance.now()) : CERO);
    if (!p.cv) { p.cv = document.createElement('canvas'); p.cv.width = p.cv.height = side; p.cv.style.objectPosition = p.im.style.objectPosition; p.e.appendChild(p.cv); p.im.style.visibility = 'hidden'; }
    var x = p.cv.getContext('2d'); x.clearRect(0, 0, side, side); x.drawImage(gc, 0, 0); return true;
  }
  function frame(now) {
    raf = 0; if (!near || dead || pausado || document.hidden) { prev = 0; return; }
    var p = P[cur]; if (!piel(p).t) return; if (!t0) t0 = now;
    var anda = now - t0 < 1500 || Math.abs(mx - sx) + Math.abs(my - sy) > .004 || now - movido < 200 || nerv > .02; // también mientras el pelo siga en marcha
    if (!anda && now - last < 30) { kick(); return; } last = now; // en reposo, 30 imágenes por segundo
    sx += (mx - sx) * .08; sy += (my - sy) * .08;
    var s = Math.min(1, (now - t0) / 1500), e = Math.pow(1 - s, 3), b = sec.getBoundingClientRect(), c = Math.max(-1, Math.min(1, (b.top + b.height / 2) / innerHeight - .5)); // al elegirlo llega girando
    var visto = b.top < innerHeight && b.bottom > 0;
    var vivoya = vida && !quieto && piel(p).id !== 'mere', bx = vivoya ? (Math.sin(now * .00055) * .6 + Math.sin(now * .00131 + 1) * .4) * .05 * s : 0, by = vivoya ? Math.sin(now * .00083 + 2) * .022 * s : 0; // en reposo mueve un poco la cabeza
    var did = paint(p, Math.max(-.26, Math.min(.26, bx - .25 * e + c * .20 + sx * (movil ? .17 : .20))), sy * .08 + by, .55 * e - c * .35 + sx * .45);
    // si el equipo va justo, primero baja la resolución, luego deja de respirar; si aun así no llega, se quedan los renders fijos
    if (did && prev && now - prev < 500) { slow = now - prev > 55 ? slow + (now - prev > 120 ? 3 : 1) : Math.max(0, slow - 1); if (slow > 16) { if (quieto) { stop(); return; } if (low < 1) quieto = true; else { low = .6; fit(); } slow = 0; did = false; } } prev = did ? now : 0;
    if (s < 1 || Math.abs(mx - sx) + Math.abs(my - sy) > .004 || (vida && !quieto && visto && piel(p).id !== 'mere')) kick();
  }
  function kick() { if (!raf && near && !dead) raf = requestAnimationFrame(frame); }
  window.JJ3D.pick = function (i) { cur = i; t0 = 0; quieto = false; slow = 0; calma(); if (movil) { P.forEach(function (p, j) { if (j !== i) suelta(p); }); if (started) cerca(); } if (!dead && piel(P[i]).t) paint(P[i], -.25, sy * .08, .55); kick(); }; // el primer cuadro se pinta en el mismo clic: el cambio es instantáneo
  window.JJ3D.todos = function (on) { mero = on ? P.filter(function (p) { return p.id === 'mere'; })[0] : null; if (movil && started) cerca(); P[cur].k = ''; t0 = 0; kick(); };
  var pausado = false; window.JJ3D.pausa = function (on) { pausado = on; prev = 0; if (!on) { P[cur].k = ''; calma(); kick(); } }; // mientras la sala oscura tapa la página
  var started = false, pidiendo = false;
  function carga(p, fin) { // las capas de un personaje, una detrás de otra; no se enseña hasta tenerlas todas
    var m = movil ? 'm-' : '-', q = p.id === 'mere' ? ['c3' + m + 'mere.webp?v=' + (movil ? 1 : 2)] : ['c3b' + m + p.id + '.webp?v=' + (p.id === 'tomas' ? 3 : 1), 'c3h' + m + p.id + '.webp?v=' + (p.id === 'tomas' ? 3 : 1)], ts = []; q.unshift('c3c-' + p.id + '.webp?v=1'); // primero su color, que pesa muy poco
    ts.id = p.id;
    function mal() { p.mal = true; ts.concat(ts.c || []).forEach(function (t) { gl.deleteTexture(t); }); fin(); }
    function pon(im) {
      try { if (ts.c) ts.push(tex(im)); else ts.c = croma(im); } catch (x) { dead = true; } if (dead) { fin(); return; }
      if (ts.length + 1 < q.length) { sig(); return; }
      p.t = ts; if (P[cur] === p && movil) t0 = performance.now() - 1500; kick(); fin(); // en móvil entra ya de frente, en la misma postura que el render fijo
    }
    function sig() {
      var u = 'img/' + q[ts.c ? ts.length + 1 : 0];
      if (window.createImageBitmap && window.fetch) { // así la imagen descomprimida se suelta en cuanto está en la gráfica
        fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(pon, mal); return;
      }
      var im = new Image(); im.onload = function () { im.onload = im.onerror = null; pon(im); im.removeAttribute('src'); }; im.onerror = function () { im.onload = im.onerror = null; mal(); }; im.src = u;
    }
    sig();
  }
  var zo = false; function zonas() { if (zo) return; zo = true; var mv = new Image(); mv.onload = function () { vivo(mv); vida = true; kick(); }; mv.src = 'img/c3-vivo.webp?v=8'; }
  // un personaje suelto en otro lienzo, con el mismo render y las mismas físicas (duelo y test); mientras, esta sección debe estar en pausa
  window.JJ3D.suelto = function (id, cv, lado) {
    if (dead || (!gl && !init())) return null; zonas(); var p = { id: id }, n = P.map(function (q) { return q.id; }).indexOf(id), cx = cv.getContext('2d'), viva = true; cv.width = cv.height = lado; calma(); carga(p, function () { if (!viva) tira(p); });
    return {
      pinta: function (ax, ay, lx, now) { if (dead || !p.t) return false; var w = vida && id !== 'mere' ? now / 1000 : 0; draw(p.t, Z[id], ax, ay, lx, lado, n, w, w > 0, w ? fisica(p, ax, ay, now) : CERO); cx.clearRect(0, 0, lado, lado); cx.drawImage(gc, 0, 0); return true; },
      mal: function () { return dead || p.mal; }, fin: function () { viva = false; if (!dead) tira(p); cv.width = cv.height = 0; }
    };
  };
  function cerca() { // móvil: el elegido y sus vecinos, de uno en uno; los demás se sueltan, y todos cuando la sección queda lejos
    if (!near) { if (!pidiendo) P.forEach(function (p) { suelta(p); tira(p); }); return; }
    var n = P.length, q = [cur, (cur + 1) % n, (cur + n - 1) % n].map(function (i) { return P[i]; }); if (mero) q = [mero];
    q.forEach(function (p) { if (p.im.decode) p.im.decode().catch(function () {}); });
    if (dead || pidiendo) return; P.forEach(function (p) { if (q.indexOf(p) < 0) tira(p); });
    var p = q.filter(function (p) { return !p.t && !p.mal; })[0]; if (!p) return;
    pidiendo = true; carga(p, function () { setTimeout(function () { pidiendo = false; cerca(); }, 250); });
  }
  new IntersectionObserver(function (e) {
    near = e[0].isIntersecting; if (!near) { if (movil && started && !dead) cerca(); return; } sec.classList.remove('lejos'); // al saltar desde el menú, las capas tienen que existir antes de medir
    if (started) { if (movil && !dead) { fit(); cerca(); } kick(); return; } kick();
     started = true;
    if (movil) try { // si la página se cerró sola con el 3D en marcha, al volver se quedan los renders fijos
      if (sessionStorage.getItem('jj3d')) { dead = true; return; }
      var marca = function () { if (document.hidden) sessionStorage.removeItem('jj3d'); else sessionStorage.setItem('jj3d', '1'); };
      marca(); document.addEventListener('visibilitychange', marca); addEventListener('pagehide', function () { sessionStorage.removeItem('jj3d'); });
    } catch (x) {}
    if (!gl && !init()) { dead = true; return; } fit(); addEventListener('resize', function () { fit(); kick(); });
    zonas();
    if (movil) { cerca(); return; }
    var cola = P.slice(cur).concat(P.slice(0, cur)); (function sig() { var p = cola.shift(); if (p && !dead) carga(p, sig); })(); // uno detrás de otro, empezando por el que se ve
  }, { rootMargin: '80% 0px' }).observe(sec);
  addEventListener('scroll', function () { movido = performance.now(); kick(); }, { passive: true });
  addEventListener('jjmueve', function (e) { mx = e.detail.x; my = -e.detail.y; gx = e.detail.gx || 0; if (Math.abs(mx - sx) + Math.abs(my - sy) > .008) kick(); }); // al mover el móvil, el personaje se vuelve hacia quien mira
  addEventListener('jjsacude', function (e) { emx = Math.max(-1.6, Math.min(1.6, emx * .7 + e.detail.x)); emy = Math.max(-1.2, Math.min(1.2, emy * .7 + e.detail.y)); kick(); }); // tirón o sacudida del móvil
  sec.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; mx = (e.clientX / innerWidth - .5) * 2; my = -(e.clientY / innerHeight - .5) * 2; kick(); }, { passive: true });
})();
