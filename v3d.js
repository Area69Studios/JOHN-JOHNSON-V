/* La V en 3D: el mismo sólido de la intro, dibujado en vivo. Se coge con el dedo o el ratón y se gira (con inercia; luego vuelve sola a su sitio),
   y se inclina con el ratón o al mover el móvil («jjmueve»). Las luces están quietas en la sala: al girar, corren por el metal.
   La del cierre es de metal líquido: el ratón la atrae y le hace ondas, y vuelve sola a su forma.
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

  function tupida(d, max) { // la misma pieza con muchos más triángulos, para que se pueda ondular; se parte siempre el lado más largo, así no quedan grietas
    var P = [], out = [], i, k; for (i = 0; i < d.length; i += 24) P.push([0, 8, 16].map(function (o) { return Array.prototype.slice.call(d, i + o, i + o + 8); }));
    while (P.length) { var t = P.pop(), m = 0, c = 0; for (i = 0; i < 3; i++) { var a = t[i], b = t[(i + 1) % 3], l = (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]); if (l > m + 1e-6) { m = l; c = i; } }
      if (m < max * max) { for (i = 0; i < 3; i++) for (k = 0; k < 8; k++) out.push(t[i][k]); continue; }
      var x = t[c], y = t[(c + 1) % 3], w = t[(c + 2) % 3], h = x.map(function (v, j) { return (v + y[j]) / 2; }); P.push([x, h, w], [h, y, w]); }
    return new Float32Array(out);
  }

  /* ---- la sala: paneles de luz [centro, ancho, alto, color, fuerza], como en la intro ---- */
  var LUCES = [[0, 9, 2, 14, 2.2, .90, 1, .98, 5], [-9, 2, 4, 1.1, 11, .6, .92, .85, 7], [-7.4, 2, 6.4, .35, 11, 1, 1, 1, 9], [9, 1, 3, 1.6, 9, .08, .60, .50, 9], [7, 3, 7.5, .3, 9, 1, 1, 1, 6], [0, -3, 11, 16, .5, .03, .34, .26, 4], [2, 4.6, 11, 9, .35, .72, .96, .9, 5], [-3, 2.4, 12, 3.6, 7, .35, .80, .70, .34]];
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map(function (c) { return c / l; }); }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function v3(a) { return 'vec3(' + a.map(function (c) { return c.toFixed(4); }).join() + ')'; }
  var PAN = LUCES.map(function (l) { var c = l.slice(0, 3), z = norm(c.map(function (x) { return -x; })), x = norm(cruz([0, 1, 0], z)), y = cruz(z, x); return 'o+=P(p,r,q,' + [v3(c), v3(z), v3(x), v3(y)].join() + ',vec2(' + (l[3] / 2).toFixed(3) + ',' + (l[4] / 2).toFixed(3) + '))*' + v3(l.slice(5, 8).map(function (c) { return c * l[8]; })) + ';'; }).join('');
  var VS = 'attribute vec3 a,n;attribute vec2 e;uniform mat3 R;uniform vec4 cam;varying vec3 w,N,o,on;varying vec2 f;void main(){w=R*a;N=R*n;o=a;on=n;f=e;vec3 z=normalize(vec3(-.9,-.2,14.5)),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x),q=w-vec3(-.9,-.2,14.5);vec3 v=vec3(dot(q,x),dot(q,y),dot(q,z));gl_Position=vec4(v.x*cam.x,v.y*cam.y,-v.z*.6-6.,-v.z);}';
  // el metal líquido: cuánto se mueve cada punto (gotas que dejan anillos, un tirón hacia el dedo y un vaivén general); la normal sale de cómo cambia ese movimiento
  var ONDA = 'uniform vec4 g[8];uniform vec3 pu;uniform float li,t;vec3 D(vec3 o){vec3 d=vec3(0.);float s=clamp(o.z*2.2,-1.,1.);' +
    'for(int i=0;i<8;i++){vec4 q=g[i];if(q.w<=0.)continue;vec2 v=o.xy-q.xy;float r=length(v)+.001,f=r-2.9*q.z,e=q.w*exp(-1.9*q.z)*exp(-f*f*2.6)*smoothstep(0.,.35,r+q.z);float h=e*cos(f*4.3);d+=vec3(v/r*h*.55,h*s);}' +
    'vec2 v=pu.xy-o.xy;float a=pu.z*exp(-dot(v,v)*.85);d+=vec3(v*a*.42,a*.30*s);' +
    'd.xy+=li*.085*vec2(sin(o.y*1.9+t*2.3)+.6*sin(o.y*3.7-t*3.1+o.x),.7*sin(o.x*2.6+t*2.)+.4*sin(o.x*4.3-o.y*1.3+t*2.7));d.z+=li*.07*s*sin(o.x*2.3+o.y*1.7-t*2.6);return d;}';
  var VL = VS.replace('void main(){w=R*a;N=R*n;', ONDA + 'void main(){vec3 d0=D(a),ex=D(a+vec3(.03,0,0))-d0,ey=D(a+vec3(0,.03,0))-d0,ez=D(a+vec3(0,0,.03))-d0;w=R*(a+d0);N=R*normalize(n-vec3(dot(ex,n),dot(ey,n),dot(ez,n))/.03);');
  var FS = 'precision highp float;varying vec3 w,N,o,on;varying vec2 f;uniform float t,gi,br,al,me;uniform vec3 tq;' +
    'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    // un panel de luz visto en el reflejo: dónde corta el rayo al rectángulo, con el borde más blando cuanto más áspero el metal
    'float P(vec3 p,vec3 r,float q,vec3 c,vec3 n,vec3 x,vec3 y,vec2 s){float d=dot(r,n);if(d>-.001)return 0.;float k=dot(c-p,n)/d;if(k<0.)return 0.;vec3 h=p+r*k-c;vec2 u=abs(vec2(dot(h,x),dot(h,y))),b=vec2(q*k)+.02;vec2 m=smoothstep(s+b,s-min(b,s),u);return m.x*m.y*min(1.,min(s.x/(b.x*.6),1.)*min(s.y/(b.y*.6),1.));}' +
    'vec3 E(vec3 p,vec3 r,float q){vec3 o=vec3(.002,.010,.009)+vec3(.05,.25,.22)*smoothstep(-.2,1.,r.y)*.35+vec3(.02,.12,.10)*smoothstep(-.2,-1.,r.z);' + PAN + 'return o;}' +
    'void main(){vec3 V=normalize(vec3(-.9,-.2,14.5)-w),n=normalize(N);float g1=vn(vec3(o.x*2.,o.y*70.,o.z*2.)),g2=vn(o*1.7)*.6+vn(o*4.1+3.)*.4;' + // cepillado fino y manchas del metal
    'n=normalize(n+(g1-.5)*.012*vec3(0.,1.,0.)+(g2-.5)*.014*vec3(1.,.6,0.));vec3 r=reflect(-V,n);float nv=max(dot(n,V),0.),F=pow(1.-nv,5.),q=(.05+.07*g2)*(1.-.55*me);' +
    'float gy=smoothstep(-3.3,3.3,o.y);vec3 ga=mix(vec3(.022,.16,.145),vec3(.10,.60,.52),smoothstep(0.,.55,gy));ga=mix(ga,vec3(.72,.98,.93),smoothstep(.5,1.,gy));' +
    'float dentro=step(abs(o.x),.62)*step(-2.3,o.y)*step(.3,abs(on.x)+max(on.y,0.)),ao=mix(1.,smoothstep(-2.4,2.6,o.y)*.8+.12,dentro*step(1.5,f.y));' + // entre los dos brazos llega menos luz
    'vec3 e1=E(w,r,q),e2=E(w,r,.012);vec3 c=e1*(ga*(1.-F)+F)*(.62+.2*g1)+e2*(.045+.55*F+me*.20);' +
    'c+=ga*ga*.42*step(.9,abs(on.z))+ga*.03;float bi=step(.5,f.y)*step(f.y,1.5);' +
    'c+=(vec3(.80,1.,.96)*pow(max(dot(n,normalize(vec3(-.15,.9,.45))),0.),5.)*1.1+vec3(.05,.72,.60)*pow(max(dot(n,normalize(vec3(.92,-.1,.45))),0.),4.)*(.25+.75*gy)*1.25+vec3(.10,.60,.52)*pow(max(dot(n,normalize(vec3(-.9,.15,.4))),0.),4.)*(.1+.9*gy)*.55)*(.35+.65*bi);' + // las aristas recogen la luz de arriba y de los lados
    'float bd=mix(-4.6,4.6,.5-.5*cos(t*.52)),dy=(o.x*.12+o.y-bd)/1.25;c+=(ga*.55+vec3(.05,.20,.17))*exp(-dy*dy)*(.34+.45*bi);' + // el calor que sube y baja
    'c+=vec3(.30,1.,.86)*f.x*gi*.9;' + // al girarla deprisa se encienden los biseles
    'float dt=length(w-tq)-br*9.;c+=vec3(.45,1.,.9)*exp(-dt*dt*5.)*step(.001,br)*pow(1.-br,1.5)*1.6;' + // onda desde donde se toca
    'c*=ao;c=max(c-vec3(.016,.020,.019),0.)*1.06;c=c*(1.+c*.12)/(1.+c*.55);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}';

  var gc = document.createElement('canvas'), gl = null, U = {}, nv = 0, S = null, Q = null, act = null, listo = 0, dead = false;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function init() {
    if (listo) return listo > 0; listo = -1;
    gl = gc.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false;
    S = prog(VS, solido()); if (!S) return false; gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; V.forEach(function (v) { v.fuera(); }); }); listo = 1; return true;
  }
  function prog(vs, d) {
    var p = gl.createProgram(), u = {}, b = gl.createBuffer(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); ['a', 'n', 'e'].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); ['R', 'cam', 't', 'gi', 'br', 'tq', 'me', 'g', 'pu', 'li'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); return { p: p, b: b, u: u, n: d.length / 8 };
  }
  function usa(q) { if (act === q) return; act = q; U = q.u; nv = q.n; gl.useProgram(q.p); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); [3, 3, 2].forEach(function (n, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, [0, 12, 24][i]); }); }
  function giro(ry, rx) { var a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; } // primero en vertical, luego inclinada
  function pinta(w, h, ry, rx, t, gi, br, tq, lq) { // lq: el metal líquido {g: gotas, pu: tirón, li: vaivén, me: cuánto brilla}
    if (lq && Q === null) Q = prog(VL, tupida(solido(), movil ? .17 : .12)) || false; usa(lq && Q || S); gl.uniform1f(U.me, lq ? lq.me : 0); if (lq && Q) { gl.uniform4fv(U.g, lq.g); gl.uniform3fv(U.pu, lq.pu); gl.uniform1f(U.li, lq.li); }
    if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var f = 14.5 / 3.75 / PAD * (1 - .12 * Math.abs(Math.sin(ry))) * (1 - .10 * Math.abs(Math.sin(rx))); /* de canto queda más cerca: se compensa para que no tape lo de alrededor */ gl.uniform4f(U.cam, f * h / w, f, 0, 0); gl.uniformMatrix3fv(U.R, false, giro(ry, rx)); gl.uniform1f(U.t, t); gl.uniform1f(U.gi, gi); gl.uniform1f(U.br, br); gl.uniform3fv(U.tq, tq); gl.drawArrays(gl.TRIANGLES, 0, nv);
  }
  window.JJV = { init: init, pinta: pinta, canvas: gc };

  var mx = 0, my = 0, V = [];
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; } }, { passive: true });
  addEventListener('jjmueve', function (e) { mx = e.detail.x; my = -e.detail.y; });

  function monta(vm, zona, activa, liquida) {
    var cv = document.createElement('canvas'), cx = cv.getContext('2d'), raf = 0, vista = false, prev = 0, lento = 0, esc = 1, W = 0, H = 0;
    var ry = 0, rx = 0, vy = 0, vx = 0, sx = 0, sy = 0, cogida = null, suelta = 0, gi = 0, br = 0, saludo = 0, tq = [0, 0, 0], lq = null, qx = 0, qy = 0, qn = 0, qt = 0, ng = 0;
    if (liquida) { lq = { g: new Float32Array(32), pu: [0, 0, 0], li: 0, me: .35, tira: 0, x: 0, y: 0 }; for (var gi0 = 0; gi0 < 8; gi0++) lq.g[gi0 * 4 + 2] = 9; }
    function gota(x, y, a) { var i = ng++ % 8 * 4; lq.g[i] = x; lq.g[i + 1] = y; lq.g[i + 2] = 0; lq.g[i + 3] = a; }
    function sobre(e) { var b = vm.getBoundingClientRect(); return [((e.clientX - b.left) / b.width - .5) * 4.4 * (Math.cos(ry) < 0 ? -1 : 1), -((e.clientY - b.top) / b.height - .5) * 6.6]; }
    cv.className = 'v3-c'; cv.style.width = 'calc(.6847em*' + PAD + ')'; cv.style.height = 'calc(.8715em*' + PAD + ')'; vm.appendChild(cv); vm.classList.add('v3');
    function mide() { var h = vm.offsetHeight / .78 * .8715 * PAD, d = Math.min(devicePixelRatio || 1, movil ? 2 : 2) * esc; H = Math.max(200, Math.min(movil ? 1000 : 1400, Math.round(h * d))); W = Math.round(H * .6847 / .8715); cv.width = W; cv.height = H; pinta(W, H, ry, rx, 0, 0, 0, tq, lq); cx.drawImage(gc, 0, 0); }
    function frame(now) {
      raf = 0; if (dead || !vista || document.hidden || !activa()) { prev = 0; return; }
      var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016, quieta = !cogida && Math.abs(vy) + Math.abs(vx) < .02 && gi < .02 && br === 0 && Math.abs(mx - sx) + Math.abs(my - sy) < .01;
      if (quieta && prev && now - prev < 30) { kick(); return; } // en reposo, 30 imágenes por segundo
      if (prev && now - prev > 60 && now - prev < 500) { if (++lento > 20 && esc > .5) { esc = .5; lento = 0; mide(); } } else lento = Math.max(0, lento - .2); prev = now;
      if (!saludo) { saludo = 1; if (scrollY < 40 || zona !== lk) { vy = 11.5; suelta = now + 350; if (lq) { lq.li = 2.4; gota(0, -2.6, .5); } } } // al aparecer da una vuelta entera
      sx += (mx - sx) * Math.min(1, dt * 5); sy += (my - sy) * Math.min(1, dt * 5);
      if (!cogida) { // inercia y, al rato, un muelle la devuelve a la vuelta entera más cercana
        var casa = Math.round((ry + vy * .35) / 6.28318) * 6.28318, k = Math.max(0, Math.min(1, (now - suelta) / 900)); k *= k;
        vy += ((casa - ry) * 16 * k - vy * (1.1 + 4.4 * k)) * dt; vx += (-rx * 26 - vx * 7) * dt; ry += vy * dt; rx += vx * dt;
      }
      gi += (Math.min(1, Math.max(0, Math.abs(vy) - 1.2) / 9) - gi) * Math.min(1, dt * 7); if (br) { br += dt * .95; if (br >= 1) br = 0; }
      if (lq) { // las gotas envejecen, el tirón sigue al ratón con algo de retraso y el vaivén se calma solo
        for (var i = 0; i < 8; i++) { lq.g[i * 4 + 2] += dt; if (lq.g[i * 4 + 2] > 2.6) lq.g[i * 4 + 3] = 0; } var f = Math.min(1, dt * 9); lq.x += (qx - lq.x) * f; lq.y += (qy - lq.y) * f; lq.tira += ((qn ? 1 : 0) - lq.tira) * Math.min(1, dt * (qn ? 6 : 3));
        lq.pu = [lq.x, lq.y, lq.tira]; lq.li *= Math.exp(-dt * 1.25); if (lq.li < .003) lq.li = 0; lq.me += (.35 + .65 * Math.min(1, lq.tira + lq.li) - lq.me) * Math.min(1, dt * 4); if (lq.tira > .01 || lq.li || lq.g.some(function (v, i) { return i % 4 === 3 && v > 0; })) quieta = false;
      }
      pinta(W, H, ry + sx * .30, rx + sy * .16, now / 1000, gi, br, tq, lq); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); kick();
    }
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
    function dentro(e) { var b = vm.getBoundingClientRect(); return e.clientX > b.left - 10 && e.clientX < b.right + 10 && e.clientY > b.top && e.clientY < b.bottom && !(e.target.closest && e.target.closest('a,button')); }
    zona.style.touchAction = 'pan-y'; // en vertical el dedo sigue bajando la página
    zona.addEventListener('pointerdown', function (e) {
      if (dead || e.button || !dentro(e)) return; var b = vm.getBoundingClientRect(), now = performance.now(); cogida = { id: e.pointerId, x: e.clientX, y: e.clientY, k: 3.4 / b.width, t: now }; vy = vx = 0;
      tq = [((e.clientX - b.left) / b.width - .5) * 4.4, -((e.clientY - b.top) / b.height - .5) * 6.6, .7]; br = .001; if (lq) { var z = sobre(e); gota(z[0], z[1], .42); lq.li = Math.min(1.6, lq.li + .7); } if (window.JJSonido) JJSonido('metal');
      if (e.pointerType === 'mouse') { e.preventDefault(); root.classList.add('v-coge'); } kick();
    });
    if (lq) addEventListener('pointermove', function (e) { // al pasar por encima (o arrastrar el dedo) deja ondas a su paso
      if (!vista || !activa()) { qn = 0; return; } var en = dentro(e) || cogida && e.pointerId === cogida.id; if (!en) { if (qn) { qn = 0; lq.li = Math.min(1.6, lq.li + .35); kick(); } return; }
      var z = sobre(e), now = performance.now(), d = Math.hypot(z[0] - qx, z[1] - qy); if (!qn) { lq.x = z[0]; lq.y = z[1]; } else if (d < .001) return; var v = qn ? d / Math.max(.008, (now - qt) / 1000) : 0; qx = z[0]; qy = z[1]; qt = now; lq.li = Math.min(1.2, lq.li + Math.min(.05, v * .002));
      if (!qn || Math.hypot(z[0] - qn[0], z[1] - qn[1]) > .75) { qn = z; gota(z[0], z[1], Math.min(.20, .09 + v * .006)); } kick();
    }, { passive: true });
    if (lq) document.documentElement.addEventListener('pointerleave', function () { qn = 0; }); if (lq) addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') qn = 0; }); if (lq) addEventListener('pointercancel', function () { qn = 0; });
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
  if (fin) { var o = monta(fin, document.querySelector('.fin-title'), function () { return sec.classList.contains('end'); }, true); new MutationObserver(o.kick).observe(sec, { attributes: true, attributeFilter: ['class'] }); }
})();
