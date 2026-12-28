/* El arma de cada personaje, en 3D: sale de la ilustración que mandó Malpa (img/arma-NOMBRE.webp, hecha con piezas.py: dibujo, grosor y grosor ensanchado).
   No hay malla: la tarjeta gráfica recorre el volumen píxel a píxel, así que se puede girar entera. Se gira con el dedo o el ratón y se amplía con un clic.
   La imagen solo se pide cuando toca verla, y solo se dibuja mientras algo se mueve. ARMAS dice las medidas que imprime piezas.py. */
(function () {
  var ARMAS = {
    jj: { n: 'Dan Wesson', d: 'Revólver de 8 pulgadas', a: .4393, g: .0507, b: [.0085, .0606, .0092, .0493], t: [.150, .060, .275, .0895] },
    tomas: { n: 'MK18', d: 'Fusil de asalto', a: .4714, g: .0647, b: [.0108, .1286, .0081, .054], t: [.364, .1755, .417, .2205] },
    shima: { n: 'Katana', d: 'Espada japonesa', a: .15, g: .0643, b: [-1, 0, 0, 0], r: -.3 },
    kaia: { n: 'M4 Ronin', d: 'Fusil de asalto', a: .5036, g: .0512, b: [.0057, .1358, .0071, -.0427], t: [.398, .1815, .476, .2045], m: .42 }
  }; // a: alto entre ancho; g: grosor; b: boca del cañón; r: ladeada; m: hacia dónde mira en reposo; t: recuadro con letras, que por el otro lado saldrían al revés y se dejan lisas
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, movil = window.matchMedia('(pointer: coarse)').matches, PI = Math.PI, RX = .13; // postura de reposo
  var gc = null, gl = null, U = {}, roto = false, tx = {};
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D m;uniform mat3 R;uniform vec3 k;uniform vec4 b,tx;uniform vec2 px;' + // k: alto, grosor máximo, zoom
    'float T(float x,float y){return texture2D(m,vec2(clamp(x,.001,.999),y)).g;}' +
    'float H(vec2 p){if(p.x<0.||p.y<0.||p.x>1.||p.y>k.x)return -.004;return T(p.x,.4+clamp(p.y/k.x,.003,.997)*.4)*k.y*1.012-.0009;}float A(vec2 p){return T(p.x,.8+clamp(p.y/k.x,.004,.996)*.2)*k.y;}float L(vec2 p){return T(p.x,clamp(p.y/k.x,.003,.997)*.4);}' +
    'float F(vec3 p){float d=abs(p.z)-H(p.xy),x=b.w<0.?1.-p.x:p.x;if(x<b.x+abs(b.w))d=max(d,b.z-length(vec2(p.y-b.y,p.z)));return d;}' + // volumen, con el hueco de la boca del cañón
    // la sala: un panel de luz arriba, otro a un lado y contraluz verde agua
    'vec3 E(vec3 r,float q){float a=smoothstep(.80-q,.93+q*.3,r.y*.86+r.z*.42-abs(r.x)*.10),s=smoothstep(.22+q,.02,abs(r.x+.62))*smoothstep(-.35-q,.25,r.z),t=smoothstep(.16+q,.02,abs(r.x-.80))*smoothstep(-.7,.2,r.y+.4);return vec3(.90,1.,.98)*a*2.1+vec3(.55,.95,.88)*s*.95+vec3(.10,.85,.70)*t*1.15+vec3(.02,.12,.105)*(r.y*.5+.5)+vec3(.02,.20,.17)*smoothstep(.1,-1.,r.y)*.6;}' +
    'void main(){vec3 o=R*vec3(0.,0.,2.6),d=R*normalize(vec3(v*k.z,-2.6));o.y=-o.y;d.y=-d.y;vec3 c=vec3(.5,k.x*.5,0.);o+=c;' +
    'vec3 i=1./(abs(d)+1e-5)*sign(d+1e-7),lo=(vec3(0.,0.,-k.y)-o)*i,hi=(vec3(1.,k.x,k.y)-o)*i,mn=min(lo,hi),mx=max(lo,hi);float t=max(max(mn.x,mn.y),mn.z),e=min(min(mx.x,mx.y),mx.z);if(t>=e){gl_FragColor=vec4(0.);return;}' +
    'float s,z=0.,w=t;bool ok=false;for(int j=0;j<180;j++){vec3 p=o+d*t;if(F(p)<0.){ok=true;break;}w=t;float f=abs(p.z)-A(p.xy);s=clamp((A(p.xy)+f*step(0.,f))*.36,.0013,.0032);t+=f>0.?max(s,min(.0185,f+s)):s;if(t>e)break;}' + // lejos del arma da pasos largos
    'if(!ok){gl_FragColor=vec4(0.);return;}for(int j=0;j<7;j++){z=(t+w)*.5;if(F(o+d*z)<0.)t=z;else w=z;}vec3 p=o+d*t;' +
    'float h=.0022;vec3 n=normalize(vec3(F(p+vec3(h,0,0))-F(p-vec3(h,0,0)),F(p+vec3(0,h,0))-F(p-vec3(0,h,0)),F(p+vec3(0,0,h))-F(p-vec3(0,0,h))));' +
    'if(p.z<0.&&p.x>tx.x&&p.x<tx.z&&p.y>tx.y&&p.y<tx.w)p.y=tx.y-.002;float l=L(p.xy),u=.0011;vec2 g=vec2(L(p.xy+vec2(u,0))-L(p.xy-vec2(u,0)),L(p.xy+vec2(0,u))-L(p.xy-vec2(0,u)));float pl=smoothstep(.35,.9,abs(n.z));n=normalize(n-vec3(g,0.)*.55*pl);' + // el trazo del dibujo, en relieve
    'vec3 N=n,V=-d;N.y=-N.y;V.y=-V.y;vec3 r=reflect(-V,N);' + 'vec3 rv=r*R,nv=N*R;' + // las luces están quietas en la sala: al girar, corren por el metal
    'float bx=b.w<0.?1.-p.x:p.x,bw=abs(b.w),hueco=bx<b.x+bw&&length(vec2(p.y-b.y,p.z))<b.z*1.12?smoothstep(b.x+bw*.45,b.x-.004,bx)*.5:1.;' +
    'float x=pow(clamp(l*1.12,0.,1.),.82);vec3 al=mix(vec3(.008,.022,.021),vec3(.034,.125,.114),smoothstep(.03,.34,x));al=mix(al,vec3(.17,.50,.44),smoothstep(.30,.66,x));al=mix(al,vec3(.86,1.,.97),smoothstep(.62,.95,x));' +
    'float q=.20-.12*smoothstep(.2,.8,x),fr=pow(1.-max(dot(N,V),0.),4.);float df=max(dot(nv,normalize(vec3(-.35,.75,.62))),0.),d2=max(dot(nv,normalize(vec3(.85,.1,.25))),0.);' +
    'vec3 co=al*(.30+1.30*df+.30*d2)+E(rv,q)*(.055+.20*smoothstep(.05,.5,x)+.45*fr)*(.35+.65*smoothstep(.015,.13,l));co+=vec3(.12,.80,.68)*pow(1.-max(dot(N,V),0.),3.)*.22;' +
    'co*=hueco;co=co*(1.+co*.10)/(1.+co*.42);gl_FragColor=vec4(pow(clamp(co,0.,1.),vec3(1./2.2)),1.);}';
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function abre() {
    if (gl) return true; if (roto) return false; roto = true; gc = document.createElement('canvas'); gl = gc.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;uniform float as,ro;void main(){v=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*vec2(q.x*.5,q.y*.5*as);gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    ['R', 'k', 'b', 'as', 'm', 'tx', 'ro'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; tx = {}; [].forEach.call(document.querySelectorAll('.sf-arma'), function (c) { c.hidden = true; }); cierra(); }); roto = false; return true;
  }
  function pide(id, f) { // la imagen, una sola vez; en la gráfica solo queda la del arma que se está viendo
    if (tx[id]) return f(); var im = new Image(); im.onload = function () {
      if (!abre()) return f(true); if (tx[id]) return f(); for (var o in tx) { gl.deleteTexture(tx[o]); delete tx[o]; }
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); } catch (e) { return f(true); }
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); tx[id] = t; f();
    }; im.onerror = function () { f(true); }; im.src = 'img/arma-' + id + '.webp?v=1';
  }
  function pinta(id, W, Hh, ry, rx, zoom) {
    var A = ARMAS[id], a = Math.cos(ry), s = Math.sin(ry), c = Math.cos(rx), e = Math.sin(rx); if (gc.width !== W || gc.height !== Hh) { gc.width = W; gc.height = Hh; } gl.viewport(0, 0, W, Hh); gl.bindTexture(gl.TEXTURE_2D, tx[id]);
    gl.uniformMatrix3fv(U.R, false, [a, 0, s, s * e, c, -a * e, -s * c, e, a * c]); var ro = Math.abs(A.r || 0); zoom = Math.max(zoom, (A.a * Math.cos(ro) + Math.sin(ro)) * 1.07 * W / Hh); gl.uniform3f(U.k, A.a, A.g, zoom); /* que quepa entera también a lo alto */ gl.uniform4fv(U.b, A.b); gl.uniform1f(U.as, Hh / W); gl.uniform1f(U.ro, A.r || 0); gl.uniform4fv(U.tx, A.t || [0, 0, 0, 0]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function visor(caja, id, op) { // un lienzo que se gira: inercia y, al rato, vuelve a su postura
    var RY = ARMAS[id].m || -.42, cv = document.createElement('canvas'), cx = cv.getContext('2d'), raf = 0, prev = 0, ry = RY, rx = RX, vy = 0, vx = 0, mx = 0, my = 0, sx = 0, sy = 0, coge = null, suelta = 0, listo = false, W = 0, H = 0, esc = 1, lento = 0, vivo = true, movido = 0, sucio = true;
    cv.setAttribute('aria-hidden', 'true'); caja.appendChild(cv);
    function mide() { var w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; var d = Math.min(2, Math.max(1.6, devicePixelRatio || 1)) * esc; d = Math.min(d, (movil ? 900 : 1500) / w); W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H; sucio = true; kick(); }
    function frame(now) {
      raf = 0; if (!vivo || !listo || !gl || !W || document.hidden || !op.activa()) { prev = 0; return; } var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016;
      if (prev && now - prev > 60 && now - prev < 500) { if (++lento > 12 && esc > .55) { esc = .55; lento = 0; mide(); } } else lento = Math.max(0, lento - .2); prev = now; sx += (mx - sx) * Math.min(1, dt * 6); sy += (my - sy) * Math.min(1, dt * 6);
      if (!coge) { var casa = RY + Math.round((ry + vy * .35 - RY) / (2 * PI)) * 2 * PI, k = Math.max(0, Math.min(1, (now - suelta) / 1100)); k *= k; vy += ((casa - ry) * 13 * k - vy * (.9 + 4.6 * k)) * dt; vx += ((RX - rx) * 22 * k - vx * (2 + 5 * k)) * dt; ry += vy * dt; rx = Math.max(-1.35, Math.min(1.35, rx + vx * dt)); }
      pinta(id, W, H, ry + sx * .28, rx + sy * .14, op.zoom); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); sucio = false;
      if (coge || now - suelta < 1300 || Math.abs(vy) + Math.abs(vx) > .004 || Math.abs(mx - sx) + Math.abs(my - sy) > .004) kick(); else prev = 0; // quieta, no gasta nada
    }
    function kick() { if (!raf && vivo) raf = requestAnimationFrame(frame); }
    caja.addEventListener('pointerdown', function (e) { if (e.button) return; coge = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; movido = 0; vy = vx = 0; if (e.pointerType === 'mouse') e.preventDefault(); caja.classList.add('coge'); kick(); });
    function mueve(e) {
      if (!coge || e.pointerId !== coge.id) return; var now = performance.now(), dt = Math.max(.004, (now - coge.t) / 1000), K = 3.6 / caja.clientWidth, dx = (e.clientX - coge.x) * K, dy = op.libre || e.pointerType === 'mouse' ? (e.clientY - coge.y) * K : 0;
      movido += Math.abs(e.clientX - coge.x) + Math.abs(e.clientY - coge.y); ry += dx; rx = Math.max(-1.35, Math.min(1.35, rx + dy)); vy += (Math.max(-14, Math.min(14, dx / dt)) - vy) * .4; vx += (Math.max(-6, Math.min(6, dy / dt)) - vx) * .4; coge.x = e.clientX; coge.y = e.clientY; coge.t = now;
    }
    function deja(e) { if (!coge || e.pointerId !== coge.id) return; if (performance.now() - coge.t > 90) vy = vx = 0; coge = null; suelta = performance.now(); caja.classList.remove('coge'); kick(); }
    function pasa(e) { if (e.pointerType !== 'mouse' || !op.activa()) return; mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; if (listo) kick(); } function gira(e) { if (!op.activa()) return; mx = e.detail.x; my = -e.detail.y; if (listo && Math.abs(mx - sx) + Math.abs(my - sy) > .01) kick(); }
    addEventListener('pointermove', mueve, { passive: true }); addEventListener('pointerup', deja); addEventListener('pointercancel', deja); addEventListener('pointermove', pasa, { passive: true }); addEventListener('jjmueve', gira); var ro = window.ResizeObserver ? new ResizeObserver(mide) : null; if (ro) ro.observe(caja); else addEventListener('resize', mide);
    return {
      entra: function () { if (!vivo) return; var quita = !listo && window.JJCarga ? JJCarga(caja, op.carga) : null; pide(id, function (mal) { if (quita) quita(); if (!vivo) return; if (mal) { if (op.mal) op.mal(); return; } listo = true; mide(); if (!calmo) { ry = RY - 2.2; vy = 5.5; suelta = performance.now() - 300; } kick(); }); }, // al aparecer llega girando
      gira: function (a, b) { vy += a; vx += b; suelta = performance.now(); kick(); }, kick: kick, clic: function () { return movido < 8; }, pon: function (a, b) { ry = a; rx = b; vy = vx = 0; suelta = performance.now() + 1e9; sx = sy = mx = my = 0; pinta(id, W, H, ry, rx, op.zoom); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); return cv; },
      fuera: function () { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); else removeEventListener('resize', mide); removeEventListener('pointermove', mueve); removeEventListener('pointerup', deja); removeEventListener('pointercancel', deja); removeEventListener('pointermove', pasa); removeEventListener('jjmueve', gira); cv.remove(); }
    };
  }

  /* ---- ampliada, a toda la pantalla ---- */
  var D = null, dv = null, foco = null;
  function amplia(id, chica) {
    if (D) return; var A = ARMAS[id]; foco = document.activeElement; D = document.createElement('div'); D.className = 'ar-g'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-label', A.n);
    D.innerHTML = '<div class="ar-v" tabindex="0" aria-label="Gira el arma con las flechas"></div><div class="ar-t"><h3></h3><p></p></div><button class="ar-x" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>';
    D.querySelector('h3').textContent = A.n; D.querySelector('p').textContent = A.d; document.body.appendChild(D); document.documentElement.classList.add('ar-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true); if (window.JJSonido) JJSonido('sala');
    dv = visor(D.querySelector('.ar-v'), id, { zoom: 1.12, libre: true, carga: '84px', activa: function () { return !!D; }, mal: cierra }); dv.entra(); requestAnimationFrame(function () { if (D) D.classList.add('on'); });
    D.querySelector('.ar-x').addEventListener('click', cierra); D.querySelector('.ar-x').focus({ preventScroll: true }); addEventListener('keydown', tecla, true); D.vuelve = chica;
  }
  function cierra() { if (!D) return; var d = D, c = d.vuelve; D = null; dv.fuera(); dv = null; removeEventListener('keydown', tecla, true); d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); document.documentElement.classList.remove('ar-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (foco && foco.focus) foco.focus({ preventScroll: true }); if (c) c.kick(); }
  function tecla(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(); return; } var m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); dv.gira(m[0], m[1]); return; }
    if (e.key === 'Tab') { e.preventDefault(); var L = [D.querySelector('.ar-x'), D.querySelector('.ar-v')]; L[document.activeElement === L[0] ? 1 : 0].focus(); }
  }

  /* ---- en la ficha de cada personaje ---- */
  var sec = document.getElementById('personajes'), cerca = false; if (!sec || !window.IntersectionObserver) return;
  var F = Object.keys(ARMAS).map(function (id) {
    var sf = document.getElementById('sf-' + id), r = sf && sf.querySelector('.sf-r'); if (!r) return null; var A = ARMAS[id], c = document.createElement('button'); c.type = 'button'; c.className = 'sf-arma'; c.setAttribute('aria-label', 'Su arma: ' + A.n + ', ' + A.d + '. Ampliar');
    c.innerHTML = '<span class="ar-c"></span><span class="ar-n"><b></b><small></small></span>'; c.querySelector('b').textContent = A.n; c.querySelector('small').textContent = A.d; r.insertBefore(c, r.firstChild);
    var f = { id: id, sf: sf, c: c, dentro: false }; f.v = visor(c.querySelector('.ar-c'), id, { zoom: 1.06, carga: '46px', activa: function () { return f.dentro && !D; }, mal: function () { c.hidden = true; } }); c.addEventListener('click', function (e) { if (e.detail && !f.v.clic()) return; amplia(id, f.v); }); return f;
  }).filter(Boolean);
  function mira() { F.forEach(function (f) { var d = cerca && !f.sf.hidden && f.c.offsetWidth > 0; if (d && !f.dentro) { f.dentro = true; f.v.entra(); } else if (!d) f.dentro = false; }); }
  new IntersectionObserver(function (e) { cerca = e[e.length - 1].isIntersecting; mira(); }, { rootMargin: '-10% 0px' }).observe(sec);
  F.forEach(function (f) { new MutationObserver(mira).observe(f.sf, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); });
  window.JJArmas = { F: F, amplia: amplia, cierra: cierra, prueba: function (id) { var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:660px;height:400px;z-index:999'; document.body.appendChild(d); var v = visor(d, id, { zoom: 1.06, carga: '46px', activa: function () { return true; } }); v.entra(); return v; } }; // prueba: para las capturas de comprobación
})();
