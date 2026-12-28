/* Sala oscura. Clic derecho (o mantener pulsado) sobre un personaje de La banda abre un menú de cristal, «Ver en detalle»,
   que lleva a una sala a oscuras con la ilustración entera, de cintura para arriba, en alta resolución (img/c4-*.webp; c4m- en móvil).
   La luz es una linterna que sigue al ratón o al dedo y proyecta la sombra del personaje en la pared. Rueda o pellizco: acercar. Arrastrar: moverse.
   Mapas: 3×2 (relieve, normal x, normal y / color, sombra de contacto, recorte), hechos con sala.py. */
(function () {
  var sec = document.getElementById('personajes'), lc = sec && sec.querySelector('.sa-lc'), art = sec && sec.querySelector('.sel-art'); if (!lc) return;
  var tabs = [].slice.call(sec.querySelectorAll('.st')), IDS = [].map.call(sec.querySelectorAll('.sa img'), function (e) { return e.getAttribute('data-p'); }), root = document.documentElement;
  var movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // por personaje: grosor del relieve y centro de la cara (en tanto por uno del cuadro)
  var P = {
    jj: { z: .25, x: .496, y: .35, c: .50 }, tomas: { z: .305, x: .443, y: .22, c: .49 }, emilio: { z: .279, x: .575, y: .26, c: .52 }, shima: { z: .26, x: .496, y: .28, c: .49 },
    kaia: { z: .318, x: .574, y: .30, c: .50 }, mere: { z: .326, x: .523, y: .28, c: .52 }, yen: { z: .254, x: .469, y: .32, c: .49 }
  };
  function crea(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function actual() { for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('aria-selected') === 'true') return i; return 0; }

  function nombre(i) { return (tabs[i].getAttribute('aria-label') || '').split(',')[0]; }

  /* ---------- menú de cristal ---------- */
  var menu = null, quien = 0, vuelve = null;
  function abreMenu(i, x, y) {
    cierraMenu(); quien = i; vuelve = document.activeElement; menu = crea('div', 'cm', '<button type="button" role="menuitem"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.500A1.5 1.5 0 0 1 20 5.500V9M20 15v3.500a1.5 1.5 0 0 1-1.5 1.500H15M9 20H5.500A1.5 1.5 0 0 1 4 18.500V15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg><span><b>Ver en detalle</b><small></small></span></button>');
    menu.setAttribute('role', 'menu'); menu.querySelector('small').textContent = nombre(i); document.body.appendChild(menu);
    var w = menu.offsetWidth, h = menu.offsetHeight, l = Math.max(12, Math.min(innerWidth - w - 12, movil ? x - w / 2 : x + 4)), t = movil ? y - h - 26 : y + 4; if (t + h > innerHeight - 12) t = y - h - 4; t = Math.max(12, t);
    menu.style.left = l + 'px'; menu.style.top = t + 'px'; menu.style.transformOrigin = (x - l) + 'px ' + (y - t) + 'px'; void menu.offsetWidth; menu.classList.add('on'); suena('abrir');
    var b = menu.firstChild; b.addEventListener('click', function () { var n = quien; cierraMenu(); entra(n); }); if (!movil) b.focus({ preventScroll: true });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); menu.style.setProperty('--gx', (e.clientX - r.left) + 'px'); menu.style.setProperty('--gy', (e.clientY - r.top) + 'px'); });
  }
  function cierraMenu() { if (!menu) return; var m = menu; menu = null; m.classList.remove('on'); setTimeout(function () { m.remove(); }, 260); }
  function sobre(e) { // sobre qué personaje está el puntero: un nombre de la lista o la figura
    var t = e.target.closest && e.target.closest('.st'); if (t) return tabs.indexOf(t); if (!(e.target.closest && e.target.closest('.sel-art'))) return -1;
    var r = lc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return x > .1 && x < .9 && y > .02 && y < 1 ? actual() : -1;
  }
  var largo = false;
  sec.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('.sel-art, .st')) e.preventDefault(); if (movil) return; var i = sobre(e); if (i < 0) { cierraMenu(); return; }
    var x = e.clientX, y = e.clientY; if (!x && !y) { var r = tabs[i].getBoundingClientRect(); x = r.left; y = r.top - 90; } abreMenu(i, x, y); // con el teclado no hay puntero
  });
  var dedo = 0, px = 0, py = 0;
  sec.addEventListener('pointerdown', function (e) { largo = false; clearTimeout(dedo); if (e.pointerType === 'mouse') return; var i = sobre(e); if (i < 0) return; px = e.clientX; py = e.clientY; dedo = setTimeout(function () { largo = true; if (navigator.vibrate) navigator.vibrate(18); abreMenu(i, px, py); }, 480); });
  sec.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - px) + Math.abs(e.clientY - py) > 12) clearTimeout(dedo); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { sec.addEventListener(n, function () { clearTimeout(dedo); }); });
  sec.addEventListener('click', function (e) { if (largo) { largo = false; e.preventDefault(); e.stopPropagation(); } }, true); // el toque largo no cambia de personaje ni dispara su efecto
  addEventListener('pointerdown', function (e) { if (menu && !menu.contains(e.target)) cierraMenu(); }, true);
  addEventListener('scroll', function () { clearTimeout(dedo); cierraMenu(); }, { passive: true }); addEventListener('blur', cierraMenu); addEventListener('resize', cierraMenu);
  addEventListener('keydown', function (e) { if (menu && (e.key === 'Escape' || e.key === 'Tab')) { cierraMenu(); if (vuelve && vuelve.focus) vuelve.focus({ preventScroll: true }); } });

  /* ---------- la pista: una sola vez por visita ---------- */
  var pista = null, pt = 0;
  function avisa() {
    if (pista) return; pista = crea('p', 'cm-pi', movil ? 'Mantén pulsado para ver en detalle' : 'Clic derecho para ver en detalle'); pista.setAttribute('role', 'status'); art.parentNode.appendChild(pista); void pista.offsetWidth; pista.classList.add('on'); setTimeout(function () { pista.classList.remove('on'); }, 4200);
  }
  new IntersectionObserver(function (e, o) { clearTimeout(pt); if (e[0].isIntersecting) pt = setTimeout(function () { o.disconnect(); if (!D) avisa(); }, 1800); }, { threshold: .75 }).observe(lc);

  /* ---------- la sala ---------- */
  var VS = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
  var FS = 'precision highp float;uniform sampler2D t;uniform vec2 res,a,lp;uniform vec4 f;uniform float z,on,w,lz,mv,fr;' + // f = x, y y lado de la figura en píxeles; lp = linterna (en coordenadas de la figura); on = lo encendida que está
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'float C(vec2 p,float i,float j){p=clamp(p,.0015,.9985);return texture2D(t,vec2((p.x+i)/3.,(p.y+j)/2.)).r;}float H(vec2 p){return C(p,0.,0.);}' +
    'float A(vec2 p){return p.x<.002||p.x>.998||p.y<.002||p.y>.998?0.:C(p,2.,1.);}' +
    'float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}' +
    'void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),v=(fc-f.xy)/f.z,pan=fc/res;float j=hs(gl_FragCoord.xy);' +
    // la pared del fondo: hormigón oscuro que solo se ve donde llega la linterna, con la sombra del personaje
    'vec2 pw=v*vec2(1.)-a*.10;vec2 dw=v-lp;float r2=dot(dw,dw);float gr=N(pw*9.)*.5+N(pw*31.)*.3+N(pw*120.)*.2;float cae=1./(1.+r2*8.5);cae*=cae;' +
    'float so=0.;vec2 des=dw*.13+vec2(.0,.012);for(int i=0;i<12;i++){float q=(float(i)+j)*.5236,k=.010+.030*fract(float(i)*.618+j);so+=A(v-des+vec2(cos(q),sin(q))*k);}so/=12.;' +
    'vec3 col=vec3(.005,.034,.030)*cae*(.45+.95*gr)*(1.-.93*so)*on*1.25+vec3(.0006,.0018,.0018);' +
    'col*=mix(.72,1.,S(.0,.006,abs(fract(pw.x*.62+.19)-.5)))*mix(.8,1.,S(.0,.005,abs(fract(pw.y*.72+.3)-.5)));' + // juntas de las placas
    // la figura, en relieve
    'if(v.x>-.03&&v.x<1.03&&v.y>-.03&&v.y<1.){vec2 u=v;float br=sin(w*1.35)*mv;u.y+=br*(.0010+.0030*S(.55,1.,v.y));u.x-=(v.x-.5)*br*.008*S(.55,1.,v.y);' +
    'vec2 o=tan(a)*z;float d=1.,h=0.;vec2 p=u;for(int i=0;i<32;i++){p=u-o*(d-.5);h=H(p);if(h>=d)break;d-=1./32.;}float d2=d+1./32.;vec2 p2=u-o*(d2-.5);float h2=H(p2);p=mix(p,p2,clamp((h-d)/max((h-d)+(d2-h2),1e-3),0.,1.));' +
    'float ap=A(p),e1=.0016;float am=min(min(A(p+vec2(e1,0.)),A(p-vec2(e1,0.))),min(A(p+vec2(0.,e1)),A(p-vec2(0.,e1))));float al=S(.30,.92,ap)*(1.-S(.05,.14,h-d));float bd=S(.35,.95,am);if(al>.01){h=H(p);' +
    'vec3 n=vec3(C(p,1.,0.),C(p,2.,0.),0.)*2.-1.;n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));n=normalize(n);float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y);n=vec3(n.x*cx+n.z*sx,n.y,n.z*cx-n.x*sx);n=vec3(n.x,n.y*cy+n.z*sy,n.z*cy-n.y*sy);' +
    'float c=C(p,0.,1.);c=mix(c*c*1.25,c,S(.16,.60,c));float ao=C(p,1.,1.)/.8;vec3 L=vec3(lp-p,lz-h*z);float ds=length(L);L/=ds;vec3 V=vec3(0.,0.,1.);' +
    'float sh=0.;for(int i=0;i<20;i++){float q=(float(i)+.4+j);q=(2.+q*q*.75)/1100.;vec2 e=p+L.xy*q;sh=max(sh,clamp((H(e)*z-(h*z+L.z*q+.0012))/(.002+q*.10),0.,1.));}sh=1.-.90*sh;' +
    'float nv=clamp(n.z,0.,1.),k=pow(clamp((dot(n,L)+.08)/1.08,0.,1.),1.2)*sh,at=1.75/(1.+ds*ds*ds*4.2);ao*=.35+.65*bd;float rl=bd*pow(max(dot(n,normalize(vec3(.96,-.10,.02))),0.),2.),rb=pow(max(dot(n,normalize(vec3(-.95,-.16,.0))),0.),2.4),up=pow(max(-n.y,0.),2.);' +
    'vec3 b=vec3(.25,.60,.54)*pow(c,1.75)*1.25+vec3(.70,.74,.72)*c*c*c*.80+vec3(.004,.012,.011);' +
    'vec3 li=vec3(1.,1.08,1.05)*3.1*k*at*on+vec3(.05,.85,.70)*(2.1*rl+.9*rb)*(.35+.65*on)+vec3(.05,.22,.20)*up*.4+vec3(.007,.030,.027)*(.35+.65*on);' +
    'float sp=max(dot(n,normalize(L+V)),0.);vec3 q=b*li*pow(ao,1.3)+(pow(sp,46.)*.8+pow(sp,10.)*.09)*sh*ao*at*on*vec3(.8,1.,.96)*(.015+.80*c);q+=bd*pow(1.-nv,4.)*vec3(.03,.30,.25)*ao*.35;' +
    'q=max(q-.004,0.);col=mix(col,q,al);}}' +
    'col*=1.-.5*S(.45,1.05,length((pan-.5)*vec2(1.,.86))*1.35);col=col*(1.+col*.10)/(1.+col*.62);col=pow(clamp(col,0.,1.),vec3(1./2.2))*fr;gl_FragColor=vec4(col+(j-.5)/200.,1.);}';

  var D = null, cv, gl = null, U = {}, tx = null, cur = 0, raf = 0, antes = null, turno = 0, W = 0, HH = 0, dpr = 1, esc = 1, lento = 0, prev = 0, t0 = 0;
  var zo = 1, zt = 1, ox = 0, oy = 0, oxt = 0, oyt = 0, lx = .5, ly = .3, lxt = .5, lyt = .3, ax = 0, ay = 0, on = 0, ont = 0, tocada = 0, B = [0, 0, 1];
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function init() {
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['res', 'a', 'lp', 'f', 'z', 'on', 'w', 'lz', 'mv', 'fr'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); return true;
  }
  function mide() {
    if (!D) return; W = innerWidth; HH = D.clientHeight; dpr = Math.min(devicePixelRatio || 1, movil ? 2 : 2); var mp = (movil ? 1.6e6 : 3.2e6) * esc; dpr = Math.min(dpr, Math.sqrt(mp / (W * HH))); cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr);
    var m = W <= 900 && HH > W, l = m ? Math.min(W * 1.30, HH * .80) : Math.min(HH * 1.0, W * .74); // en vertical, algo recortada por los lados
    var c = m ? .5 : W > 1100 ? .51 : .54; B = [W * c - l * (P[IDS[cur]] ? P[IDS[cur]].c : .5), HH - l * (m ? 1.02 : .995), l]; if (m) B[1] = HH - l - HH * .16;
  }
  function limita() { // que la figura no se pierda de vista
    zt = Math.max(1, Math.min(movil ? 3.6 : 4.2, zt)); var s = (zt - 1); oxt = Math.max(-B[2] * s * .5, Math.min(B[2] * s * .5, oxt)); oyt = Math.max(-B[2] * s * .62, Math.min(B[2] * s * .5, oyt));
  }
  function caja() { var cx = W / 2, cy = HH / 2, l = B[2] * zo; return [cx + (B[0] - cx) * zo + ox, cy + (B[1] - cy) * zo + oy, l]; }
  function paso(now) {
    raf = 0; if (!D || document.hidden) { prev = 0; return; } var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016;
    if (prev && now - prev < 500) { lento = now - prev > 48 ? lento + 1 : Math.max(0, lento - .5); if (lento > 14 && esc > .4) { esc *= .62; lento = 0; mide(); } } prev = now; // si el equipo va justo, baja la resolución
    var k = 1 - Math.exp(-dt * 9), kl = 1 - Math.exp(-dt * 7); zo += (zt - zo) * k; ox += (oxt - ox) * k; oy += (oyt - oy) * k;
    if (now - tocada > 2600 && !calmo) { var t = now / 1000, c = P[IDS[cur]]; lxt = c.x - .30 * Math.cos(t * .42); lyt = c.y - .12 + .13 * Math.sin(t * .55); } // si nadie la toca, la linterna pasea despacio
    lx += (lxt - lx) * kl; ly += (lyt - ly) * kl; on += (ont - on) * (1 - Math.exp(-dt * (ont ? 2.2 : 8)));
    if (tx) {
      var f = caja(), e = Math.min(1, (now - t0) / 1600), par = Math.max(-1, Math.min(1, (lx - .5) * 1.6)), pay = Math.max(-1, Math.min(1, (ly - .4) * 1.6)); ax = par * .13 - .16 * Math.pow(1 - e, 3); ay = -pay * .05;
      var pestanea = calmo || e >= .42 ? 1 : (now - t0 < 90 ? .2 : now - t0 < 170 ? .9 : now - t0 < 330 ? .12 : now - t0 < 420 ? 1 : now - t0 < 520 ? .55 : 1); // la luz da un par de parpadeos al encenderse
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform4f(U.f, f[0] * dpr, f[1] * dpr, f[2] * dpr, 1); gl.uniform2f(U.a, ax, ay); gl.uniform2f(U.lp, lx, ly); gl.uniform1f(U.z, P[IDS[cur]].z); gl.uniform1f(U.on, on * pestanea); gl.uniform1f(U.w, now / 1000 % 1000); gl.uniform1f(U.lz, .62); gl.uniform1f(U.mv, IDS[cur] === 'mere' || calmo ? 0 : 1); gl.uniform1f(U.fr, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.classList.contains('on')) cv.classList.add('on');
    }
    raf = requestAnimationFrame(paso);
  }
  function carga(i) {
    var n = ++turno, u = 'img/' + (movil ? 'c4m-' : 'c4-') + IDS[i] + '.webp?v=1'; D.classList.add('car');
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (im) {
      if (n !== turno || !D) { im.close(); return; } if (tx) gl.deleteTexture(tx); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); im.close();
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
      cur = i; mide(); zo = zt = 1; ox = oy = oxt = oyt = 0; on = 0; ont = 1; t0 = performance.now(); D.classList.remove('car'); D.classList.add('luz'); suena('foco');
    }).catch(function () { if (n === turno && D) { D.classList.remove('car'); fijo(i); } });
  }
  function fijo(i) { cv.style.display = 'none'; var im = D.querySelector('.sl-fi') || D.insertBefore(crea('img', 'sl-fi'), D.firstChild); im.alt = ''; im.src = 'img/p3-' + IDS[i] + '.webp?v=2'; D.classList.add('luz'); } // sin WebGL, el render fijo
  function rotulo(i) {
    var s = sec.querySelectorAll('.sf')[i], g = s.querySelector('.sf-tag span'), r = D.querySelector('.sl-ro'), nm = nombre(i).replace(/-/g, '\u2011'); r.innerHTML = '<p></p><h2></h2>'; r.firstChild.textContent = g ? g.textContent : ''; r.lastChild.textContent = nm; D.setAttribute('aria-label', nm + ', en detalle'); r.classList.remove('va'); void r.offsetWidth; r.classList.add('va');
  }
  function elige(i) { if (actual() !== i) tabs[i].dispatchEvent(new CustomEvent('jjelige')); } // al salir, La banda está en el mismo personaje
  function entra(i) {
    if (D) return; antes = tabs[i]; elige(i);
    var X = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; };
    D = crea('div', 'sl', '<div class="sl-ro"></div><button type="button" class="sl-x" aria-label="Salir de la sala">' + X('M6 6l12 12M18 6L6 18') + '</button><div class="sl-ba"><button type="button" data-n="-1" aria-label="Personaje anterior">' + X('M15 5l-7 7 7 7') + '</button><button type="button" data-z="-1" aria-label="Alejar">' + X('M5 12h14') + '</button><button type="button" data-z="1" aria-label="Acercar">' + X('M5 12h14M12 5v14') + '</button><button type="button" data-n="1" aria-label="Personaje siguiente">' + X('M9 5l7 7-7 7') + '</button></div><p class="sl-ay">' + (movil ? 'Mueve el dedo para iluminar · Pellizca para acercar' : 'Mueve el ratón para iluminar · Rueda para acercar · Arrastra para moverte') + '</p>');
    D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); cv = crea('canvas', 'sl-c'); D.insertBefore(cv, D.firstChild); document.body.appendChild(D); root.classList.add('sl-ab'); tx = null; cur = i; esc = 1; lento = 0; prev = 0; rotulo(i); void D.offsetWidth; D.classList.add('on'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true);
    if (window.JJMusic && JJMusic.sala) JJMusic.sala(true); suena('sala'); mide(); var c = P[IDS[i]]; lx = lxt = c.x - .3; ly = lyt = c.y - .15; tocada = 0;
    var bien = init(); D.querySelector('.sl-x').focus({ preventScroll: true }); if (bien && window.createImageBitmap && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= (movil ? 3000 : 6000)) { cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (D) { tx = null; fijo(cur); } }); setTimeout(function () { if (D) carga(i); }, calmo ? 0 : 500); raf = requestAnimationFrame(paso); } else fijo(i);
    manos();
  }
  function cambia(d) { // se apaga la luz y, al volver, hay otro
    var i = (cur + d + IDS.length) % IDS.length, n = ++turno; cur = i; ont = on = 0; D.classList.remove('luz', 'cerca'); antes = tabs[i]; elige(i); rotulo(i); suena('clic');
    if (!gl || cv.style.display === 'none') { fijo(i); return; }
    if (tx) { gl.deleteTexture(tx); tx = null; } cv.classList.remove('on'); setTimeout(function () { if (D && n === turno) carga(i); }, 180);
  }
  function sale() {
    if (!D) return; var d = D, g = gl; D = null; turno++; cancelAnimationFrame(raf); raf = 0; d.classList.remove('on'); root.classList.remove('sl-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (window.JJMusic && JJMusic.sala) JJMusic.sala(false); suena('cerrar');
    setTimeout(function () { d.remove(); var x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, 520); gl = null; tx = null; // suelta toda la memoria
    if (antes) antes.focus({ preventScroll: true });
  }
  function manos() {
    var T = {}, n = 0, dist = 0, mx = 0, my = 0, d = D;
    function luz(x, y) { var f = caja(); lxt = Math.max(-.6, Math.min(1.6, (x - f[0]) / f[2])); lyt = Math.max(-.3, Math.min(1.1, (y - f[1]) / f[2])); tocada = performance.now() + (movil ? 0 : 6000); }
    function zoom(q, x, y) { var a = zt; zt = Math.max(1, Math.min(movil ? 3.6 : 4.2, zt * q)); var r = zt / a, cx = x - W / 2, cy = y - HH / 2; oxt = cx - (cx - oxt) * r; oyt = cy - (cy - oyt) * r; if (zt === 1) oxt = oyt = 0; limita(); d.classList.toggle('cerca', zt > 1.02); }
    d.addEventListener('wheel', function (e) { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, { passive: false });
    d.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || e.button) return; T[e.pointerId] = [e.clientX, e.clientY]; n = Object.keys(T).length; dist = 0; mx = e.clientX; my = e.clientY; if (e.pointerType === 'mouse') d.classList.add('coge'); luz(e.clientX, e.clientY - (movil ? 40 : 0)); try { d.setPointerCapture(e.pointerId); } catch (x) {} });
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && !e.buttons) { luz(e.clientX, e.clientY); return; } if (!T[e.pointerId]) return; T[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(T);
      if (k.length > 1) { var a = T[k[0]], b = T[k[1]], q = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (dist) { zoom(q / dist, x, y); oxt += x - mx; oyt += y - my; limita(); } dist = q; mx = x; my = y; return; }
      if (zt > 1.02) { oxt += e.clientX - mx; oyt += e.clientY - my; limita(); } mx = e.clientX; my = e.clientY; luz(e.clientX, e.clientY - (movil ? 40 : 0));
    });
    ['pointerup', 'pointercancel'].forEach(function (v) { d.addEventListener(v, function (e) { delete T[e.pointerId]; dist = 0; var k = Object.keys(T); if (k.length) { mx = T[k[0]][0]; my = T[k[0]][1]; } d.classList.remove('coge'); }); });
    d.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) zoom(zt > 1.5 ? .01 : 2.4, e.clientX, e.clientY); }); d.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.classList.contains('sl-x')) sale(); else if (b.dataset.n) cambia(+b.dataset.n); else if (b.dataset.z) { var c = P[IDS[cur]], f = caja(); zoom(b.dataset.z > 0 ? 1.5 : 1 / 1.5, zt > 1.05 ? W / 2 : f[0] + c.x * f[2], zt > 1.05 ? HH / 2 : f[1] + c.y * f[2]); suena('clic'); } });
    addEventListener('keydown', function tecla(e) { // en la ventana: al arrastrar, el foco se va de los botones
      if (D !== d) { removeEventListener('keydown', tecla, true); return; }
      if (e.key === 'Escape') sale(); else if (e.key === 'ArrowLeft') cambia(-1); else if (e.key === 'ArrowRight') cambia(1); else if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1.4 : 1 / 1.4, W / 2, HH / 2);
      else if (e.key === 'Tab') { var q = d.querySelectorAll('button'), a = q[0], z = q[q.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } else if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); } return; } else return; e.preventDefault(); e.stopPropagation();
    }, true);
  }
  addEventListener('resize', function () { if (D) { mide(); limita(); } }); document.addEventListener('visibilitychange', function () { if (D && !document.hidden && !raf) { prev = 0; raf = requestAnimationFrame(paso); } });
  addEventListener('jjmueve', function (e) { if (!D || performance.now() - tocada < 1800) return; var c = P[IDS[cur]]; lxt = c.x + e.detail.x * .5; lyt = c.y - .1 + e.detail.y * .3; tocada = performance.now() - 1800; }); // con el móvil inclinado, la luz va detrás
  window.JJSala = { entra: entra, sale: sale };
})();
