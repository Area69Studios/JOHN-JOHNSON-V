/* Yen se cuela en la web: si pasas de 10 a 12 segundos sin tocar nada, la pantalla se llena de código, aparece ella dibujada con letras y te deja unos mensajes.
   Con mover el ratón, tocar, bajar o pulsar una tecla, todo vuelve a su sitio. No lee ni guarda nada de quien visita: es solo imagen.
   No salta durante la intro, con una ventana abierta (sala oscura, duelo, test, secreto, playlist, ficha completa) ni en otra pestaña. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement, movil = window.matchMedia('(pointer: coarse)').matches, ultimo = performance.now(), toca = plazo(), D = null, falla = false, turno = 0;
  function plazo() { return 10000 + Math.random() * 2000; }
  function ocupada() {
    if (document.hidden || root.classList.contains('intro-on') || document.querySelector('.sl, .mg-sec, .jg, .cm')) return true;
    var l = document.getElementById('listaP'), a = document.activeElement; return (l && !l.hidden) || !!document.querySelector('.sf:not([hidden]) .sf-mas[open]') || (a && a.tagName === 'IFRAME');
  }
  var FS = 'precision highp float;uniform sampler2D tx,gt;uniform vec2 res;uniform vec4 pj;uniform float k,s,ce,fin;' +
    'float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'vec4 C(vec2 p){vec2 v=(p-pj.xy)/pj.zw;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0.);return texture2D(tx,v)*S(1.,.72,v.y);}' +
    'float G(vec2 f,float n){n=floor(n*32.);return texture2D(gt,vec2((mod(n,8.)+.1+f.x*.8)/8.,(floor(n/8.)+.06+f.y*.88)/4.)).r;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float cl=h1(floor(p.x/(ce*.72))+s),y=p.y/res.y;' +
    'float ve=S(0.,.05,k*1.05-y*.95-.35*cl)*(1.-S(0.,.05,fin*1.6-y*.95-.35*cl));if(ve<.004){gl_FragColor=vec4(0.);return;}' + // el código cae columna a columna y se retira igual
    // de vez en cuando unas filas se van de sitio
    'float fr=floor(k*9.),fi=floor(p.y/(ce*2.)),ro=step(.965,h(vec2(fi,fr)))*step(.72,h1(floor(k*1.3)+s));vec2 q=p+vec2((h(vec2(fi,fr+3.))-.5)*ce*9.*ro,0.);' +
    'vec2 g=vec2(ce*.72,ce),id=floor(q/g),f=fract(q/g);float vl=.35+.75*h1(id.x+s),fa=fract(-(id.y*ce/res.y)*.8+k*vl*.55+h1(id.x*3.+s)),co=pow(fa,5.);float le=G(f,h(id+floor(k*(2.+6.*h(id)))+s));' +
    'float sale=S(.9,2.7,k-.5*h(id+7.));vec4 b=C((id+.5)*g)*sale,n=C(q);float lu=dot(b.rgb,vec3(.3,.5,.2)),ba=mod(k*.16,1.4)-.2,ve2=S(2.6,4.,k)*(.30+.55*S(.16,.0,abs(y-ba)));' + // una franja que pasa y la deja ver sin letras
    'vec3 c=vec3(.10,.80,.68)*le*(co*.34*(1.-b.a*.8)+lu*2.1*b.a)+vec3(.85,1.,.97)*le*(S(.975,1.,fa)*.45*(1.-b.a)+S(.45,.9,lu)*b.a*.75);c=mix(c,n.rgb*.95+c*.16,ve2*n.a);' +
    'c+=vec3(.002,.010,.009);float bo=S(.06,0.,abs(k*1.05-y*.95-.35*cl-.03));c+=vec3(.5,1.,.92)*bo*le*.8;c*=.93+.07*sin(p.y*3.1416/max(1.,ce*.16));gl_FragColor=vec4(min(c,1.)*ve,ve*.975);}';
  function sh(gl, t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function tex(gl, n, im) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); }

  var FR = [['Tanto rato sin tocar nada.', 'He abierto cajas fuertes en menos.', 'Esta web ya es mía.', 'Johnson usa la misma contraseña para todo.', 'Toca algo y te la devuelvo.'],
    ['Otra vez sin hacer nada.', 'Me lo pones demasiado fácil.', 'He cambiado tres cosas. No te diré cuáles.', 'Dos ya las había roto Emilio.', 'Venga, toca algo.'],
    ['Ya ni me molesto en ocultarme.', 'Tomás lo está apuntando todo.', 'Shima lleva un minuto detrás de ti.', 'Es broma. Creo.', 'Toca algo y me voy.']];
  function entra() {
    if (D || falla) return; var im = new Image(), n = ++turno; im.onload = function () { if (n === turno && !D && !ocupada() && performance.now() - ultimo > 9000) monta(im); }; im.src = 'img/p3-yen.webp?v=3';
  }
  function monta(im) {
    var d = document.createElement('div'), cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) { falla = true; return; }
    d.className = 'yh'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<div class="yh-t"><p class="yh-e">Conexión de Yen Tsai</p><p class="yh-m"></p></div>'; d.insertBefore(cv, d.firstChild);
    var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { falla = true; return; } gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['tx', 'gt', 'res', 'pj', 'k', 's', 'ce', 'fin'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex(gl, 0, im);
    var g = document.createElement('canvas'), x; g.width = 256; g.height = 160; x = g.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#fff'; x.font = '700 30px ui-monospace, Menlo, Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; '01{}<>/=;#$%&*+?ABCDEF23456789[]'.split('').forEach(function (c, i) { x.fillText(c, i % 8 * 32 + 16, (i >> 3) * 40 + 21); }); tex(gl, 1, g); gl.uniform1i(U.tx, 0); gl.uniform1i(U.gt, 1); gl.uniform1f(U.s, Math.random() * 40);
    function mide() {
      var W = innerWidth, H = d.clientHeight || innerHeight, q = Math.min(Math.min(devicePixelRatio || 1, 1.5), Math.sqrt((movil ? .9e6 : 1.5e6) / (W * H))), v = W < 900 && H > W, l = v ? Math.min(W * 1.12, H * .68) : Math.min(H * 1.02, W * .66), X = v ? (W - l) / 2 : W * .69 - l / 2, Y = v ? H * .06 : H * .04;
      cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform4f(U.pj, X * q, Y * q, l * q, l * q); gl.uniform1f(U.ce, (v ? 11 : 13) * q);
    }
    document.body.appendChild(d); mide(); D = { d: d, mide: mide, fin: 0 }; var yo = D, m = d.querySelector('.yh-m'), t0 = 0, ant = 0, fr = FR[veces++ % FR.length], linea = -1, letra = 0; if (window.JJSonido) JJSonido('hackeo'); void d.offsetWidth; d.classList.add('on');
    (function paso(t) {
      if (!d.parentNode) return; requestAnimationFrame(paso); if (t - ant < 30) return; ant = t; if (!t0) t0 = t; var k = (t - t0) / 1000, f = yo.fin ? (t - yo.fin) / 420 : 0; if (f > 1) { d.remove(); var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return; }
      gl.uniform1f(U.k, k); gl.uniform1f(U.fin, f); gl.drawArrays(gl.TRIANGLES, 0, 3); if (yo.fin) return;
      var c = Math.max(0, k - 1.9), i = Math.min(fr.length - 1, Math.floor(c / 3.4)), q = c - i * 3.4, n = k < 1.9 ? 0 : Math.min(fr[i].length, Math.floor(q * 26)); // se escribe sola, letra a letra
      if (i !== linea || n !== letra) { if (n > letra && n % 3 === 0 && window.JJSonido) JJSonido('tecla'); linea = i; letra = n; m.textContent = fr[i].slice(0, n); }
    })(performance.now());
  }
  var veces = 0;
  function vuelve() { if (!D) return; D.fin = performance.now(); D.d.classList.remove('on'); D = null; if (window.JJGlitch) JJGlitch({ full: true, dur: 320 }); if (window.JJSonido) JJSonido('cerrar'); }
  var mx = -1, my = -1, traga = 0;
  function vivo(e) {
    if (e.type === 'pointermove') { if (mx >= 0 && Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) < (D ? 5 : 2)) return; mx = e.clientX; my = e.clientY; }
    ultimo = performance.now(); toca = plazo(); turno++; if (D) { if (e.type === 'pointerdown') traga = ultimo; vuelve(); }
  }
  ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchmove', 'scroll'].forEach(function (n) { addEventListener(n, vivo, { passive: true, capture: true }); });
  addEventListener('click', function (e) { if (traga && performance.now() - traga < 700) { e.preventDefault(); e.stopPropagation(); } traga = 0; }, true); // el toque que la echa no pulsa nada de debajo
  document.addEventListener('visibilitychange', function () { ultimo = performance.now(); if (D) vuelve(); }); addEventListener('resize', function () { if (D) D.mide(); });
  setInterval(function () { if (D) return; if (ocupada()) { ultimo = performance.now(); return; } if (performance.now() - ultimo > toca) { ultimo = performance.now() - 9500; toca = 1e9; entra(); } }, 250);
})();
