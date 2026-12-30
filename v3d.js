/* La V en 3D: el mismo sólido de la intro, dibujado en vivo. Se coge con el dedo o el ratón y se gira (con inercia; luego vuelve sola a su sitio),
   y se inclina con el ratón o al mover el móvil («jjmueve»). Las luces están quietas en la sala: al girar, corren por el metal.
   Sustituye a las imágenes v-metal/v-luz en la portada y en el cierre; si no hay WebGL se quedan ellas. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var movil = window.matchMedia('(pointer: coarse)').matches, root = document.documentElement;
  var PAD = 1.3; // el lienzo es algo mayor que la imagen, para que la V no se corte al girar

  /* ---- geometría: contorno de la letra, biselado y con grosor (las medidas de la intro) ---- */
  function solido() {
    var K = 6.6 / 800, C = [[368, 0], [126, 0], [10, -800], [165, -800], [224, -399], [233, -132], [261, -132], [270, -399], [329, -800], [484, -800]].map(function (p) { return [(p[0] - 247) * K, -(p[1] + 400) * K]; });
    var n = C.length, area = 0, i; for (i = 0; i < n; i++) { var a = C[i], b = C[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } if (area < 0) C.reverse();
    function normal(a, b) { var x = b[1] - a[1], y = a[0] - b[0], l = Math.sqrt(x * x + y * y); return [x / l, y / l]; } // hacia fuera
    var D = 21 * K, I = C.map(function (p, i) { var u = normal(C[(i + n - 1) % n], p), v = normal(p, C[(i + 1) % n]), k = D / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[0] + v[0]) * k, p[1] - (u[1] + v[1]) * k]; });
    var out = [], Zf = .75, Zb = -.8, B = .2;
    function tri(a, b, c, t) { // t: 0 cara, 1 bisel, 2 canto
      var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
      [a, b, c].forEach(function (p) { out.push(p[0], p[1], p[2], m[0] / l, m[1] / l, m[2] / l, p[3], t); });
    }
    function quad(a, b, c, d, t) { tri(a, b, c, t); tri(a, c, d, t); }
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, o = C[i], p = C[j], q = I[i], r = I[j]; // el cuarto valor marca el filo (1) para poder encenderlo
      quad([o[0], o[1], Zf - B, 1], [p[0], p[1], Zf - B, 1], [r[0], r[1], Zf, 1], [q[0], q[1], Zf, 1], 1);
      quad([p[0], p[1], Zb + B, 1], [o[0], o[1], Zb + B, 1], [q[0], q[1], Zb, 1], [r[0], r[1], Zb, 1], 1);
      quad([o[0], o[1], Zb + B, 0], [p[0], p[1], Zb + B, 0], [p[0], p[1], Zf - B, 0], [o[0], o[1], Zf - B, 0], 2);
    }
    // las dos caras: se recorta el polígono oreja a oreja
    var L = I.map(function (p, i) { return i; });
    function cr(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    while (L.length > 2) for (i = 0; i < L.length; i++) {
      var x = I[L[(i + L.length - 1) % L.length]], y = I[L[i]], w = I[L[(i + 1) % L.length]]; if (cr(x, y, w) <= 0) continue;
      if (L.some(function (k) { var s = I[k]; return s !== x && s !== y && s !== w && cr(x, y, s) >= 0 && cr(y, w, s) >= 0 && cr(w, x, s) >= 0; })) continue;
      tri([x[0], x[1], Zf, 0], [y[0], y[1], Zf, 0], [w[0], w[1], Zf, 0], 0); tri([w[0], w[1], Zb, 0], [y[0], y[1], Zb, 0], [x[0], x[1], Zb, 0], 0); L.splice(i, 1); break;
    }
    return new Float32Array(out);
  }

  /* ---- la sala: paneles de luz [centro, ancho, alto, color, fuerza], como en la intro ---- */
  var LUCES = [[0, 9, 2, 14, 2.2, 0.953, 0.978, 0.925, 5], [-9, 2, 4, 1.1, 11, 0.952, 0.864, 0.705, 7], [-7.4, 2, 6.4, .35, 11, 1.000, 1.000, 1.000, 9], [9, 1, 3, 1.6, 9, 0.909, 0.516, 0.120, 9], [7, 3, 7.5, .3, 9, 1.000, 1.000, 1.000, 6], [0, -3, 11, 16, .5, 0.533, 0.209, 0.045, 4], [2, 4.6, 11, 9, .35, 0.972, 0.910, 0.792, 5], [-3, 2.4, 12, 3.6, 7, 0.913, 0.732, 0.449, .34]];
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map(function (c) { return c / l; }); }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function v3(a) { return 'vec3(' + a.map(function (c) { return c.toFixed(4); }).join() + ')'; }
  var PAN = LUCES.map(function (l) { var c = l.slice(0, 3), z = norm(c.map(function (x) { return -x; })), x = norm(cruz([0, 1, 0], z)), y = cruz(z, x); return 'o+=P(p,r,q,' + [v3(c), v3(z), v3(x), v3(y)].join() + ',vec2(' + (l[3] / 2).toFixed(3) + ',' + (l[4] / 2).toFixed(3) + '))*' + v3(l.slice(5, 8).map(function (c) { return c * l[8]; })) + ';'; }).join('');
  var VS = 'attribute vec3 a,n;attribute vec2 e;uniform mat3 R;uniform vec4 cam;varying vec3 w,N,o,on;varying vec2 f;void main(){w=R*a;N=R*n;o=a;on=n;f=e;vec3 z=normalize(vec3(-.9,-.2,14.5)),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x),q=w-vec3(-.9,-.2,14.5);vec3 v=vec3(dot(q,x),dot(q,y),dot(q,z));gl_Position=vec4(v.x*cam.x,v.y*cam.y,-v.z*.6-6.,-v.z);}';
  var FS = 'precision highp float;varying vec3 w,N,o,on;varying vec2 f;uniform float t,gi,br,al;uniform vec3 tq;' +
    'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(1.,.908,.737)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    // un panel de luz visto en el reflejo: dónde corta el rayo al rectángulo, con el borde más blando cuanto más áspero el metal
    'float P(vec3 p,vec3 r,float q,vec3 c,vec3 n,vec3 x,vec3 y,vec2 s){float d=dot(r,n);if(d>-.001)return 0.;float k=dot(c-p,n)/d;if(k<0.)return 0.;vec3 h=p+r*k-c;vec2 u=abs(vec2(dot(h,x),dot(h,y))),b=vec2(q*k)+.02;vec2 m=smoothstep(s+b,s-min(b,s),u);return m.x*m.y*min(1.,min(s.x/(b.x*.6),1.)*min(s.y/(b.y*.6),1.));}' +
    'vec3 E(vec3 p,vec3 r,float q){vec3 o=vec3(.003,.004,.011)+vec3(.358,.141,.05)*smoothstep(-.2,1.,r.y)*.35+vec3(.119,.046,.039)*smoothstep(-.2,-1.,r.z);' + PAN + 'return o;}' +
    'void main(){vec3 V=normalize(vec3(-.9,-.2,14.5)-w),n=normalize(N);float g1=vn(vec3(o.x*2.,o.y*70.,o.z*2.)),g2=vn(o*1.7)*.6+vn(o*4.1+3.)*.4;' + // cepillado fino y manchas del metal
    'n=normalize(n+(g1-.5)*.012*vec3(0.,1.,0.)+(g2-.5)*.014*vec3(1.,.6,0.));vec3 r=reflect(-V,n);float nv=max(dot(n,V),0.),F=pow(1.-nv,5.),q=.05+.07*g2;' +
    'float gy=smoothstep(-3.3,3.3,o.y);vec3 ga=mix(vec3(.198,.066,.036),vec3(.891,.519,.135),smoothstep(0.,.55,gy));ga=mix(ga,vec3(.986,.928,.818),smoothstep(.5,1.,gy));' +
    'float dentro=step(abs(o.x),.62)*step(-2.3,o.y)*step(.3,abs(on.x)+max(on.y,0.)),ao=mix(1.,smoothstep(-2.4,2.6,o.y)*.8+.12,dentro*step(1.5,f.y));' + // entre los dos brazos llega menos luz
    'vec3 e1=E(w,r,q),e2=E(w,r,.012);vec3 c=e1*(ga*(1.-F)+F)*(.62+.2*g1)+e2*(.045+.55*F);' +
    'c+=ga*ga*.42*step(.9,abs(on.z))+ga*.03;float bi=step(.5,f.y)*step(f.y,1.5);' +
    'c+=(vec3(1.,.952,.86)*pow(max(dot(n,normalize(vec3(-.15,.9,.45))),0.),5.)*1.1+vec3(.958,.63,.227)*pow(max(dot(n,normalize(vec3(.92,-.1,.45))),0.),4.)*(.25+.75*gy)*1.25+vec3(.891,.519,.135)*pow(max(dot(n,normalize(vec3(-.9,.15,.4))),0.),4.)*(.1+.9*gy)*.55)*(.35+.65*bi);' + // las aristas recogen la luz de arriba y de los lados
    'float bd=mix(-4.6,4.6,.5-.5*cos(t*.52)),dy=(o.x*.12+o.y-bd)/1.25;c+=(ga*.55+vec3(.26,.108,.053))*exp(-dy*dy)*(.34+.45*bi);' + // el calor que sube y baja
    'c+=vec3(1.,.921,.774)*f.x*gi*.9;' + // al girarla deprisa se encienden los biseles
    'float dt=length(w-tq)-br*9.;c+=vec3(1.,.931,.801)*exp(-dt*dt*5.)*step(.001,br)*pow(1.-br,1.5)*1.6;' + // onda desde donde se toca
    'c*=ao;c=max(c-vec3(.015,.015,.019),0.)*1.06;c=c*(1.+c*.12)/(1.+c*.55);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}';

  var gc = document.createElement('canvas'), gl = null, U = {}, nv = 0, listo = 0, dead = false;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function init() {
    if (listo) return listo > 0; listo = -1;
    gl = gc.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
    var d = solido(); nv = d.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    [['a', 3, 0], ['n', 3, 12], ['e', 2, 24]].forEach(function (v) { var l = gl.getAttribLocation(p, v[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, v[1], gl.FLOAT, false, 32, v[2]); });
    ['R', 'cam', 't', 'gi', 'br', 'tq'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; V.forEach(function (v) { v.fuera(); }); }); listo = 1; return true;
  }
  function giro(ry, rx) { var a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; } // primero en vertical, luego inclinada
  function pinta(w, h, ry, rx, t, gi, br, tq) {
    if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var f = 14.5 / 3.75 / PAD * (1 - .12 * Math.abs(Math.sin(ry))) * (1 - .10 * Math.abs(Math.sin(rx))); /* de canto queda más cerca: se compensa para que no tape lo de alrededor */ gl.uniform4f(U.cam, f * h / w, f, 0, 0); gl.uniformMatrix3fv(U.R, false, giro(ry, rx)); gl.uniform1f(U.t, t); gl.uniform1f(U.gi, gi); gl.uniform1f(U.br, br); gl.uniform3fv(U.tq, tq); gl.drawArrays(gl.TRIANGLES, 0, nv);
  }
  window.JJV = { init: init, pinta: pinta, canvas: gc };

  var mx = 0, my = 0, V = [];
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; } }, { passive: true });
  addEventListener('jjmueve', function (e) { mx = e.detail.x; my = -e.detail.y; });

  function monta(vm, zona, activa) {
    var cv = document.createElement('canvas'), cx = cv.getContext('2d'), raf = 0, vista = false, prev = 0, lento = 0, esc = 1, W = 0, H = 0;
    var ry = 0, rx = 0, vy = 0, vx = 0, sx = 0, sy = 0, cogida = null, suelta = 0, gi = 0, br = 0, saludo = 0, tq = [0, 0, 0];
    cv.className = 'v3-c'; cv.style.width = 'calc(.6847em*' + PAD + ')'; cv.style.height = 'calc(.8715em*' + PAD + ')'; vm.appendChild(cv); vm.classList.add('v3');
    function mide() { var h = vm.offsetHeight / .78 * .8715 * PAD, d = Math.min(devicePixelRatio || 1, movil ? 2 : 2) * esc; H = Math.max(200, Math.min(movil ? 1000 : 1400, Math.round(h * d))); W = Math.round(H * .6847 / .8715); cv.width = W; cv.height = H; pinta(W, H, ry, rx, 0, 0, 0, tq); cx.drawImage(gc, 0, 0); }
    function frame(now) {
      raf = 0; if (dead || !vista || document.hidden || !activa()) { prev = 0; return; }
      var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016, quieta = !cogida && Math.abs(vy) + Math.abs(vx) < .02 && gi < .02 && br === 0 && Math.abs(mx - sx) + Math.abs(my - sy) < .01;
      if (quieta && prev && now - prev < 30) { kick(); return; } // en reposo, 30 imágenes por segundo
      if (prev && now - prev > 60 && now - prev < 500) { if (++lento > 20 && esc > .5) { esc = .5; lento = 0; mide(); } } else lento = Math.max(0, lento - .2); prev = now;
      if (!saludo) { saludo = 1; if (scrollY < 40 || zona !== lk) { vy = 11.5; suelta = now + 350; } } // al aparecer da una vuelta entera
      sx += (mx - sx) * Math.min(1, dt * 5); sy += (my - sy) * Math.min(1, dt * 5);
      if (!cogida) { // inercia y, al rato, un muelle la devuelve a la vuelta entera más cercana
        var casa = Math.round((ry + vy * .35) / 6.28318) * 6.28318, k = Math.max(0, Math.min(1, (now - suelta) / 900)); k *= k;
        vy += ((casa - ry) * 16 * k - vy * (1.1 + 4.4 * k)) * dt; vx += (-rx * 26 - vx * 7) * dt; ry += vy * dt; rx += vx * dt;
      }
      gi += (Math.min(1, Math.max(0, Math.abs(vy) - 1.2) / 9) - gi) * Math.min(1, dt * 7); if (br) { br += dt * .95; if (br >= 1) br = 0; }
      pinta(W, H, ry + sx * .30, rx + sy * .16, now / 1000, gi, br, tq); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); kick();
    }
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
    function dentro(e) { var b = vm.getBoundingClientRect(); return e.clientX > b.left - 10 && e.clientX < b.right + 10 && e.clientY > b.top && e.clientY < b.bottom && !(e.target.closest && e.target.closest('a,button')); }
    zona.style.touchAction = 'pan-y'; // en vertical el dedo sigue bajando la página
    zona.addEventListener('pointerdown', function (e) {
      if (dead || e.button || !dentro(e)) return; var b = vm.getBoundingClientRect(), now = performance.now(); cogida = { id: e.pointerId, x: e.clientX, y: e.clientY, k: 3.4 / b.width, t: now }; vy = vx = 0;
      tq = [((e.clientX - b.left) / b.width - .5) * 4.4, -((e.clientY - b.top) / b.height - .5) * 6.6, .7]; br = .001; if (window.JJSonido) JJSonido('metal');
      if (e.pointerType === 'mouse') { e.preventDefault(); root.classList.add('v-coge'); } kick();
    });
    addEventListener('pointermove', function (e) {
      if (!cogida || e.pointerId !== cogida.id) { if (!cogida && e.pointerType === 'mouse' && vista) zona.classList.toggle('v-mano', activa() && dentro(e)); return; }
      var now = performance.now(), dt = Math.max(.004, (now - cogida.t) / 1000), dx = (e.clientX - cogida.x) * cogida.k, dy = e.pointerType === 'mouse' ? (e.clientY - cogida.y) * cogida.k * .6 : 0;
      ry += dx; rx = Math.max(-.45, Math.min(.45, rx + dy)); vy += (Math.max(-16, Math.min(16, dx / dt)) - vy) * .45; vx = 0; cogida.x = e.clientX; cogida.y = e.clientY; cogida.t = now;
    }, { passive: true });
    function deja(e) { if (!cogida || e.pointerId !== cogida.id) return; if (performance.now() - cogida.t > 90) vy = 0; cogida = null; suelta = performance.now(); root.classList.remove('v-coge'); kick(); }
    addEventListener('pointerup', deja); addEventListener('pointercancel', deja);
    var o = { fuera: function () { cv.remove(); vm.classList.remove('v3'); }, kick: kick }; V.push(o);
    new IntersectionObserver(function (e) { vista = e[0].isIntersecting; kick(); }).observe(vm);
    addEventListener('resize', function () { mide(); kick(); }); document.addEventListener('visibilitychange', kick);
    new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] }); mide(); kick(); return o;
  }

  var lk = document.querySelector('.lockup'), hero = document.querySelector('.hero .vm'), fin = document.querySelector('.fin-v'), sec = document.getElementById('final');
  if (!hero || !init()) return;
  monta(hero, lk, function () { return !root.classList.contains('scrolled') && !root.classList.contains('intro-on'); });
  var sv = document.querySelector('.sino-v'), sn = document.getElementById('sinopsis');
  if (sv && sn) { var os = monta(sv, document.querySelector('.sino-title'), function () { return sn.classList.contains('in'); }); new MutationObserver(os.kick).observe(sn, { attributes: true, attributeFilter: ['class'] }); }
  if (fin) { var o = monta(fin, document.querySelector('.fin-title'), function () { return sec.classList.contains('end'); }); new MutationObserver(o.kick).observe(sec, { attributes: true, attributeFilter: ['class'] }); }
})();
