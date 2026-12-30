/* Sala oscura. Clic derecho (o mantener pulsado) sobre un personaje de La banda abre un menú de cristal, «Ver en detalle»,
   que lleva a una sala a oscuras con la ilustración entera, de cintura para arriba, en alta resolución (img/c4b- cuerpo, c4h- pelo y c4v- zonas que se mueven; con m, las de móvil).
   La luz es una linterna que sigue al ratón o al dedo y proyecta la sombra del personaje en la pared. Rueda o pellizco: acercar. Arrastrar: moverse.
   Mapas: 3×2 (relieve, normal x, normal y / color, sombra de contacto, recorte), hechos con sala.py, capas_s.py y vivo_s.py. */
(function () {
  var sec = document.getElementById('personajes'), lc = sec && sec.querySelector('.sa-lc'), art = sec && sec.querySelector('.sel-art'); if (!lc) return;
  var tabs = [].slice.call(sec.querySelectorAll('.st')), IDS = [].map.call(sec.querySelectorAll('.sa img'), function (e) { return e.getAttribute('data-p'); }), root = document.documentElement;
  var movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // por personaje: grosor del relieve, centro de la cara y de la figura, y dónde cae el encuadre de La banda (escala e, esquina bx, by); todo en tanto por uno del cuadro
  var P = {
    jj: { z: 0.176, x: 0.496, y: 0.35, c: 0.5, e: 0.9293, bx: 0.0318, by: 0.0335 },
    tomas: { z: 0.404, x: 0.493, y: 0.36, c: 0.5, e: 1.2761, bx: -0.1453, by: -0.0344 },
    emilio: { z: 0.180, x: 0.575, y: 0.26, c: 0.52, e: 0.5690, bx: 0.2909, by: 0.0693 },
    shima: { z: 0.242, x: 0.496, y: 0.28, c: 0.49, e: 0.8468, bx: 0.0722, by: -0.0046 },
    kaia: { z: 0.302, x: 0.574, y: 0.3, c: 0.5, e: 0.9139, bx: 0.1169, by: -0.0092 },
    mere: { z: 0.264, x: 0.523, y: 0.28, c: 0.52, e: 0.6582, bx: 0.1936, by: 0.0603 },
    yen: { z: 0.253, x: 0.469, y: 0.32, c: 0.49, e: 0.9719, bx: -0.0165, by: -0.0123 }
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
  // el mismo render de La banda (personajes3d.js): relieve, materiales, reflejos, respiración y pelo con muelles; aquí la luz principal es la linterna
  var FS = 'precision highp float;uniform sampler2D t,o2,k,cc;uniform vec3 T0,T1,T2;uniform vec2 res,a,lp,F[6];uniform vec4 f;uniform vec3 b,su;uniform float z,on,w,lz,mv,pa,n0;' + // f = x, y y lado de la figura en píxeles; b = encuadre de La banda; lp = linterna; pa: -1 pared, 0 una sola capa, 1 cuerpo, 2 pelo; su = susto de Meregildo: boca abierta, luz en las cuencas y 1 si no está
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'float C(vec2 p,float i,float j){p=clamp(p,.0015,.9985);return texture2D(t,vec2((p.x+i)/3.,(p.y+j)/2.)).r;}float H(vec2 p){return C(p,0.,0.);}' +
    'float O(vec2 p,float m){p=clamp(p,.0015,.9985);float r=texture2D(o2,vec2(p.x/3.,p.y/2.)).r;return r>m&&texture2D(o2,vec2((p.x+2.)/3.,(p.y+1.)/2.)).r>.4?r:0.;}' +
    'float A(vec2 p){if(p.x<.002||p.x>.998||p.y<.002||p.y>.998)return 0.;vec2 q=vec2((p.x+2.)/3.,(p.y+1.)/2.);return max(texture2D(t,q).r,texture2D(o2,q).r);}' +
    'float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}' +
    'float M(vec2 p,float i,float j){p=clamp(p,.004,.996);return mv>.5?texture2D(k,(p+vec2(i,j))*.5).r:0.;}' +
    'vec3 env(vec3 r,float o,float lx){float y=-r.y,s=.10+o*.9,az=atan(r.x,r.z),g=1./(1.+o*1.6);float L=S(.18+s,.18-s*.4,abs(az+1.-lx*.6))*S(-.8-o,-.2,y),Q=S(.22+s,.22-s*.4,abs(az-1.5))*S(-.9-o,-.3,y),T=S(.35-o*.6,1.,y);return L*T0*2.6*g+Q*T1*2.6*g+T*mix(T0,T2,.5)*.7+T2*.045*(1.+y);}' +
    'vec2 Q(vec2 a,vec2 b,vec2 c,float m){float i=1.-m;return 3.*i*i*m*a+3.*i*m*m*b+m*m*m*c;}' +
    'vec2 W(vec2 v){float h=M(v,0.,0.),o=M(v,0.,1.);vec2 e=(v-b.xy)/b.z;return b.z*(h*mv*vec2(sin(w*1.05+e.y*5.)*.0050+sin(w*2.2+e.y*7.)*.0010,cos(w*.85+e.x*5.)*.0018)+o*mv*vec2(sin(w*.9+e.y*4.)*.0045,0.)-Q(F[0],F[1],F[2],h)-Q(F[3],F[4],F[5],o));}' +
    'void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),v=(fc-f.xy)/f.z,pan=fc/res;float j=hs(gl_FragCoord.xy),vi=1.-.5*S(.45,1.05,length((pan-.5)*vec2(1.,.86))*1.35);' +
    // la pared del fondo: hormigón oscuro que solo se ve donde llega la linterna, con la sombra del personaje
    'if(pa<-.5){vec2 pw=v-a*.10,dw=v-lp;float r2=dot(dw,dw),gr=N(pw*9.)*.5+N(pw*31.)*.3+N(pw*120.)*.2,cae=1./(1.+r2*8.5);cae*=cae;float so=0.;vec2 des=dw*.13+vec2(.0,.012);for(int i=0;i<12;i++){float q=(float(i)+j)*.5236,k=.010+.030*fract(float(i)*.618+j);so+=A(v-des+vec2(cos(q),sin(q))*k);}so*=(1.-su.z)/12.;' +
    'vec3 col=(T1*.4+T2*.6)*.036*cae*(.45+.95*gr)*(1.-.93*so)*on*1.25+vec3(.0011,.0012,.0015);col*=mix(.72,1.,S(.0,.006,abs(fract(pw.x*.62+.19)-.5)))*mix(.8,1.,S(.0,.005,abs(fract(pw.y*.72+.3)-.5)));' + // juntas de las placas
    'col*=vi;gl_FragColor=vec4(pow(clamp(col/(1.+col*.6),0.,1.),vec3(1./2.2))+(j-.5)/200.,1.);return;}' +
    // la figura
    'if(v.x<-.03||v.x>1.03||v.y<-.03||v.y>1.)discard;if(pa>1.5&&M(v,0.,0.)+M(v,0.,1.)<.006)discard;vec2 e0=(v-b.xy)/b.z,u=v,D=vec2(0.);float br=sin(w*1.45)*mv;' +
    'u.y+=b.z*br*(.0014+.0042*S(.58,.92,e0.y));u.x-=b.z*(e0.x-.5)*br*.011*S(.60,.92,e0.y);u.x+=b.z*mv*sin(w*.62)*.0016*S(.8,.3,e0.y);if(pa>1.5){D=W(u);u+=D;}' +
    'if(su.x>0.){float L=.408-2.*(u.x-.52)*(u.x-.52),y=u.y-L;if(y>0.){if(y<su.x){float t=y/su.x,m=S(.066,.050,abs(u.x-.495)/(1.-.9*t*(1.-t)));if(A(vec2(u.x,L-.012))<.5||m<.01)discard;gl_FragColor=vec4(vec3(.045,.075,.03)*S(.55,0.,t)*m,m);return;}u.y-=su.x;}}' + // la mandíbula baja por la línea de los dientes
    'vec2 o=tan(a)*z;float d=1.,h=0.;vec2 p=u;for(int i=0;i<28;i++){p=u-o*(d-.5);h=H(p);if(h>=d)break;d-=1./28.;}float d2=d+1./28.;vec2 p2=u-o*(d2-.5);float h2=H(p2);p=mix(p,p2,clamp((h-d)/max((h-d)+(d2-h2),1e-3),0.,1.));' +
    'float canto=step(.10,h-d)*step(C(p2,2.,1.),.45),al=S(.12,.92,C(p,2.,1.))*(1.-canto);if(pa>1.5)al*=1.-M(p-D,1.,1.)*S(.0006,.005,length(D)/b.z);if(al<.01)discard;h=H(p);vec2 pb=(p-b.xy)/b.z;' +
    'vec3 n=vec3(C(p,1.,0.),C(p,2.,0.),0.)*2.-1.;n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));n=normalize(n);float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y);n=vec3(n.x*cx+n.z*sx,n.y,n.z*cx-n.x*sx);n=vec3(n.x,n.y*cy+n.z*sy,n.z*cy-n.y*sy);' +
    'float al2=C(p,0.,1.);al2=mix(al2*al2*1.25,al2,S(.16,.60,al2));float ap=.0016,bd=S(.35,.95,min(min(C(p+vec2(ap,0.),2.,1.),C(p-vec2(ap,0.),2.,1.)),min(C(p+vec2(0.,ap),2.,1.),C(p-vec2(0.,ap),2.,1.))));if(pa>1.5)bd=1.;float ao=C(p,1.,1.)/.8*(.4+.6*bd),lx=clamp((lp.x-b.x)/b.z-.2,-.6,1.2);vec3 K=vec3(lp-p,lz-h*z);float ds=length(K);K/=ds;vec3 V=vec3(0.,0.,1.);float at=on*1.4/(1.+ds*ds*ds*2.6),lu=.30+.70*on;' +
    'vec2 E=pa>1.5?-D:pa>.5?W(p):vec2(0.);float sh=0.;for(int i=0;i<16;i++){float q=(float(i)+.4+j);q=b.z*(2.+q*q*1.1)/1024.;vec2 e=p+K.xy*q;float g=H(e);if(pa>1.5&&g>h&&C(e,2.,1.)<.4)g=0.;if(pa>.5)g=max(g,O(e+E,h+K.z*q/z));sh=max(sh,clamp((g*z-(h*z+K.z*q+.0015*b.z))/(.0025*b.z+q*.12),0.,1.));}sh=1.-.86*sh;' +
    'float nv=clamp(n.z,0.,1.),fr=pow(1.-nv,4.),bb=pow(al2,1.45),dk=S(.42,.12,al2);vec3 r=2.*nv*n-V;vec3 cr=pow(texture2D(cc,clamp(p,.004,.996)).rgb*2.,vec3(2.5));vec3 c=cr*(bb*.62+al2*al2*al2*.42)+vec3(.005);' +
    'float k=pow(clamp((dot(n,K)+.12)/1.12,0.,1.),1.25)*sh,rm=pow(max(dot(n,normalize(vec3(.94,-.12,.10))),0.),1.6),bk=pow(max(dot(n,normalize(vec3(-.90,.10,-.10))),0.),2.);' +
    'vec3 li=T0*2.3*k*at+(T1*2.*rm*bd+T2*.9*bk*bd+(T2*.10+.03)*(.5-.35*n.y))*lu;' +
    'float sp=max(dot(n,normalize(K+V)),0.);vec3 q=c*li*pow(ao,1.3)+(pow(sp,38.)+pow(sp,9.)*.07)*sh*ao*at*T0*(.05+.75*al2);' +
    'float gl=pa>1.5?0.:M(p,1.,0.);if(gl>.01){float jj=step(n0,.5),e=(pb.x-.5-.03*jj)+(pb.y-.38)*.55-lx*.30-a.x*.45-mix(.13*sin(w*.6),.17*sin(w*.85),jj)*mv;q+=lu*gl*(1.+1.1*jj)*(S(.055,.015,abs(e))*.34+S(.014,.004,abs(e-.085))*.26+S(.42,.33,pb.y)*.03)*mix(T0,T2,.6);}' + // reflejo que cruza los cristales
    'q+=(env(r,.42,lx)*(1.-dk)+env(r,.12,lx)*dk)*(.020+.004*dk+.42*fr*bd)*pow(ao,1.2)*lu*.8;if(su.y>0.){vec2 e1=p-vec2(.442,.266),e2=p-vec2(.574,.290);q+=su.y*(vec3(.92,1.,.70)*3.*(exp(-dot(e1,e1)*1.1e5)+exp(-dot(e2,e2)*1.1e5))+vec3(.24,.50,.06)*.30*(exp(-dot(e1,e1)*9e3)+exp(-dot(e2,e2)*9e3)));}q=max(q-.010,0.)*1.12;q=q*(1.+q*.10)/(1.+q*.62)*vi;gl_FragColor=vec4(pow(clamp(q,0.,1.),vec3(1./2.2))*al,al);}';

  var D = null, cv, gl = null, U = {}, tx = null, cur = 0, raf = 0, antes = null, turno = 0, W = 0, HH = 0, dpr = 1, esc = 1, lento = 0, prev = 0, t0 = 0;
  var zo = 1, zt = 1, ox = 0, oy = 0, oxt = 0, oyt = 0, lx = .5, ly = .3, lxt = .5, lyt = .3, ax = 0, ay = 0, on = 0, ont = 0, tocada = 0, B = [0, 0, 1], gx = 0, vg = 0, girando = false, CERO = new Float32Array(12);
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function init() {
    gl = cv.getContext('webgl', { alpha: asalto, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['res', 'a', 'lp', 'f', 'z', 'on', 'w', 'lz', 'mv', 'pa', 'n0', 'b', 'su', 'F', 't', 'o2', 'k', 'cc', 'T0', 'T1', 'T2'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.uniform1i(U.t, 0); gl.uniform1i(U.o2, 1); gl.uniform1i(U.k, 2); gl.uniform1i(U.cc, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  function mide() {
    if (!D) return; W = asalto ? D.clientWidth : innerWidth; HH = D.clientHeight; dpr = Math.min(devicePixelRatio || 1, movil ? 2 : 2); var mp = (movil ? 1.6e6 : 3.2e6) * esc; dpr = Math.min(dpr, Math.sqrt(mp / (W * HH))); cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr);
    var m = W <= 900 && HH > W, l = m ? Math.min(W * 1.30, HH * .80) : Math.min(HH * 1.0, W * .74); // en vertical, algo recortada por los lados
    var c = m ? .5 : W > 1100 ? .51 : .54; B = [W * c - l * (P[IDS[cur]] ? P[IDS[cur]].c : .5), HH - l * (m ? 1.02 : .995), l]; if (m) B[1] = HH - l - HH * .16;
  }
  function limita() { // que la figura no se pierda de vista
    zt = Math.max(1, Math.min(movil ? 3.6 : 4.2, zt)); var s = (zt - 1); oxt = Math.max(-B[2] * s * .5, Math.min(B[2] * s * .5, oxt)); oyt = Math.max(-B[2] * s * .62, Math.min(B[2] * s * .5, oyt));
  }
  function caja() { var cx = W / 2, cy = HH / 2, l = B[2] * zo; return [cx + (B[0] - cx) * zo + ox, cy + (B[1] - cy) * zo + oy, l]; }
  /* Susto de Meregildo, en La banda: al elegirlo o pulsarlo hay una probabilidad de que, mientras lees su ficha, te grite de golpe sin moverse de su sitio y tiemble toda la página.
     No se tapa ni desaparece nada (Malpa lo quiere así): el lienzo va dentro de La banda, por detrás de los textos, justo donde está él.
     Si no toca, sube en el siguiente intento (como mucho, al tercero); cuando ya ha salido, es raro que repita. Usa el mismo render que la sala. */
  var AZAR = [.35, .6, 1], intento = 0, veces = 0, ultima = 0, espia = 0, asalto = false, S0 = -1, INI = 0, SITIO = null, TB = [];
  function libre() { // sigue en Meregildo, con la ficha a la vista y sin nada abierto
    var r = sec.getBoundingClientRect(); return IDS[actual()] === 'mere' && !document.hidden && !root.classList.contains('intro-on') && r.bottom > innerHeight * .4 && r.top < innerHeight * .6 && !document.querySelector('.sl:not(.asalto), .mg-sec, .jg, .cm, .yh');
  }
  function acecha() {
    if (calmo || D || espia || IDS[actual()] !== 'mere') return; var p = veces ? .15 : AZAR[Math.min(intento, 2)]; if (veces && performance.now() - ultima < 40000) return; intento++;
    if (Math.random() >= p) return; var listo = performance.now() + 2200 + Math.random() * 2300; monta();
    espia = setInterval(function () { // si se va a otro personaje o a otra parte, no pasa nada
      var t = performance.now(); if (!libre() || t > listo + 9000 || (gl && gl.isContextLost())) { desmonta(); return; } if (!tx || t < listo) return;
      clearInterval(espia); espia = 0; veces++; ultima = t; S0 = 0; INI = performance.now(); tiembla();
      if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true); if (window.JJMusic && JJMusic.calla) JJMusic.calla(true); suena('susto'); if (navigator.vibrate) navigator.vibrate(1100); prev = 0; raf = requestAnimationFrame(paso);
    }, 120);
  }
  function monta() {
    asalto = true; D = crea('div', 'sl asalto'); D.setAttribute('aria-hidden', 'true'); cv = crea('canvas', 'sl-c'); D.appendChild(cv); lc.parentNode.insertBefore(D, lc.nextSibling); tx = null; cur = IDS.indexOf('mere'); esc = 1; lento = 0; mide();
    if (init() && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= (movil ? 3000 : 6000)) carga(cur); else desmonta();
  }
  function desmonta() { // se lo lleva todo: ventana, imagen y memoria
    if (!asalto) return; clearInterval(espia); espia = 0; asalto = false; turno++; cancelAnimationFrame(raf); raf = 0; var d = D, g = gl, iba = S0 >= 0; D = null; gl = null; tx = null; S0 = -1; sitio(true); TB.forEach(function (a) { a.cancel(); }); TB = []; d.classList.remove('on');
    setTimeout(function () { d.remove(); var x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, iba ? 180 : 0); // se funde con su render de siempre
    if (iba) { if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (window.JJMusic && JJMusic.calla) JJMusic.calla(false); }
  }
  function sitio(ver) { var a = sec.querySelectorAll('.sa')[IDS.indexOf('mere')]; if (a) a.style.visibility = ver ? '' : 'hidden'; } // mientras salta no está en su sitio
  function susto(now) { // dónde está él ahora mismo dentro del lienzo, aunque la página se mueva
    var r = lc.getBoundingClientRect(), q = D.getBoundingClientRect(), c = P.mere, l = r.width / c.e; SITIO = [r.left - q.left - c.bx * l, r.top - q.top - c.by * l, l]; S0 = (now - INI) / 1000; return { luz: 1.15, cara: Math.max(0, S0) };
  }
  var DURA = 1.42;
  function tiembla() { // cada cosa de la página tiembla por su cuenta mientras grita, y acaba donde estaba. Se suma a lo que ya tenga cada una, sin tocar su estilo
    var k = Math.min(1, .55 + innerWidth / 3200), L = [['.nav', 5, .25], ['.nav > *', 3, .5], ['.sdots', 6, 0], ['.sel-head > *', 7, .7], ['#sf-mere .sf-l > *', 8, .8], ['#sf-mere .sf-stats li', 9, .9], ['#sf-mere .sf-data > div', 7, .7], ['#sf-mere .sf-mas', 7, .7], ['.sel-roster .st', 7, 1.2], ['.sel-roster .sel-arrow', 7, 3], ['.sa-lb', 9, .3], ['.sa-lr', 12, .8]];
    L.forEach(function (x) { [].forEach.call(document.querySelectorAll(x[0]), function (el) {
      if (!el.animate || !el.offsetWidth) return; var K = [], n = 42, f = Math.random() * 6; for (var i = 0; i <= n; i++) { var c = i / n * DURA, e = Math.min(1, c / .06) * (.7 + .3 * Math.min(1, c / 1.1)) * Math.max(0, Math.min(1, (DURA - c) / .34)), s = i % 2 ? 1 : -1; e *= k; K.push({ transform: 'translate(' + (e * x[1] * s * (.45 + .55 * Math.random())).toFixed(2) + 'px,' + (e * x[1] * .8 * Math.sin(i * 2.3 + f) * (.5 + .5 * Math.random())).toFixed(2) + 'px) rotate(' + (e * x[2] * Math.sin(i * 1.7 + f)).toFixed(3) + 'deg)' }); }
      try { TB.push(el.animate(K, { duration: DURA * 1000, composite: 'add' })); } catch (z) {}
    }); });
  }
  // cuenta como elegirlo: su nombre, su figura, las flechas o deslizar (pasar el ratón por encima, no)
  sec.addEventListener('click', function (e) { if (e.target.closest('.st, .sel-arrow, .sel-art')) setTimeout(acecha, 0); });
  sec.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') return; var a = actual(); setTimeout(function () { if (actual() !== a) acecha(); }, 0); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var a = actual(); setTimeout(function () { if (actual() !== a) acecha(); }, 0); } }, true);
  function paso(now) {
    raf = 0; if (!D || document.hidden) { prev = 0; return; } if (asalto && S0 >= 0 && (S0 > DURA || IDS[actual()] !== 'mere')) { desmonta(); return; } var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016;
    if (prev && now - prev < 500) { lento = now - prev > 48 ? lento + 1 : Math.max(0, lento - .5); if (lento > 14 && esc > .4) { esc *= .62; lento = 0; mide(); } } prev = now; // si el equipo va justo, baja la resolución
    var k = 1 - Math.exp(-dt * 9), kl = 1 - Math.exp(-dt * 7); zo += (zt - zo) * k; ox += (oxt - ox) * k; oy += (oyt - oy) * k;
    if (now - tocada > 2600 && !calmo) { var t = now / 1000, c = P[IDS[cur]]; lxt = c.x - .30 * Math.cos(t * .42); lyt = c.y - .12 + .13 * Math.sin(t * .55); } // si nadie la toca, la linterna pasea despacio
    lx += (lxt - lx) * kl; ly += (lyt - ly) * kl; on += (ont - on) * (1 - Math.exp(-dt * (ont ? 2.2 : 8)));
    if (tx) {
      var id = IDS[cur], c0 = P[id], f = caja(), q = Math.min(1, (now - t0) / 1500), viva = tx.length > 1 && !calmo, mx = Math.max(-1, Math.min(1, (f[0] + lx * f[2]) / W * 2 - 1)), my = -Math.max(-1, Math.min(1, (f[1] + ly * f[2]) / HH * 2 - 1));
      if (!girando) { vg += (-gx * 60 - vg * 7) * dt; gx += vg * dt; } // al soltarlo vuelve a su sitio, y el pelo detrás
      ax = Math.max(-.21, Math.min(.21, (viva ? (Math.sin(now * .00055) * .6 + Math.sin(now * .00131 + 1) * .4) * .05 * q : 0) - .25 * Math.pow(1 - q, 3) + mx * (movil ? .13 : .15) + gx)); ay = my * .08 + (viva ? Math.sin(now * .00083 + 2) * .022 * q : 0);
      var X = asalto && S0 >= 0 ? susto(now) : null, lpx = lx, lpy = ly, su = [0, 0, 0], v = 1, lz = .58, gi = ''; if (X) { v = X.luz;
        if (X.cara >= 0) { // un solo grito, sin cortes: se echa hacia ti desde su sitio, la mandíbula se le descuelga cada vez más y al final vuelve a quedarse quieto
          var c = X.cara, sv = function (a, b) { var t = Math.max(0, Math.min(1, (c - a) / (b - a))); return t * t * (3 - 2 * t); }, am = (1 - Math.pow(1 - Math.min(1, c / .12), 3)) * sv(DURA, 1.17), l0 = SITIO[2], l1 = l0 * (1 + am * (.13 + .09 * sv(.05, 1.1))), T = l0 * .0075 * am * (.6 + .4 * sv(.1, 1.));
          su = [am * Math.max(0, .036 + .034 * sv(.06, .95) + .007 * Math.sin(c * 71)), am * (1 + .8 * sv(.2, .9)), 0]; f = [SITIO[0] + .505 * (l0 - l1) + (Math.sin(c * 97) + Math.sin(c * 61)) * T * .6, SITIO[1] + .20 * (l0 - l1) + (Math.cos(c * 113) + Math.sin(c * 71)) * T * .6, l1];
          ax = Math.sin(c * 41) * .09 * am; ay = -.06 * am; lpx = lx + (.47 - lx) * am; lpy = ly + (.58 - ly) * am; lz = .58 - .30 * am; gi = 'rotate(' + (am * Math.sin(c * 47) * 1.5).toFixed(2) + 'deg)';
        } }
      if (cv.style.transform !== gi) cv.style.transform = gi;
      var fis = viva && window.JJ3D && JJ3D.fisica ? JJ3D.fisica(id, ax, ay, now, mx, my) : CERO, e = (now - t0) / 1600;
      var pestanea = calmo || e >= .42 ? 1 : (now - t0 < 90 ? .2 : now - t0 < 170 ? .9 : now - t0 < 330 ? .12 : now - t0 < 420 ? 1 : now - t0 < 520 ? .55 : 1); // la luz da un par de parpadeos al encenderse
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform4f(U.f, f[0] * dpr, f[1] * dpr, f[2] * dpr, 1); gl.uniform3f(U.b, c0.bx, c0.by, c0.e); gl.uniform2f(U.a, ax, ay); gl.uniform2f(U.lp, lpx, lpy); gl.uniform3fv(U.su, su); gl.uniform1f(U.z, c0.z); gl.uniform1f(U.on, on * pestanea * v); gl.uniform1f(U.w, now / 1000 % 1000); gl.uniform1f(U.lz, lz); gl.uniform1f(U.mv, viva ? 1 : 0); gl.uniform1f(U.n0, cur); gl.uniform2fv(U.F, fis);
      pon(0, tx[0]); pon(1, tx[1] || tx[0]); pon(4, tx.c); var T = JJTONO[id]; gl.uniform3fv(U.T0, T[0]); gl.uniform3fv(U.T1, T[1]); gl.uniform3fv(U.T2, T[2]); if (tx[2]) pon(2, tx[2]); gl.disable(gl.BLEND); gl.uniform1f(U.pa, -1); if (asalto) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } else gl.drawArrays(gl.TRIANGLES, 0, 3); // la pared, solo en la sala
      { gl.enable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); var s0 = Math.max(0, Math.floor((f[0] - f[2] * .03) * dpr)), s1 = Math.min(cv.width, Math.ceil((f[0] + f[2] * 1.03) * dpr)); gl.scissor(s0, 0, Math.max(0, s1 - s0), cv.height); gl.uniform1f(U.pa, tx[1] ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (tx[1]) { pon(0, tx[1]); pon(1, tx[0]); gl.uniform1f(U.pa, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.SCISSOR_TEST); }
      if (!cv.classList.contains('on')) cv.classList.add('on'); if (X && !D.classList.contains('on')) { D.classList.add('on'); setTimeout(function () { if (asalto && S0 >= 0) sitio(false); }, 60); }
    }
    if (asalto && S0 < 0) return; raf = requestAnimationFrame(paso);
  }
  function pon(n, t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }
  function tira(l) { if (l && gl) l.concat(l.c || []).forEach(function (t) { gl.deleteTexture(t); }); }
  function textura(im, F) { // F: a color
    F = F || gl.LUMINANCE;
    var t = gl.createTexture(); pon(3, t); gl.texImage2D(gl.TEXTURE_2D, 0, F, F, gl.UNSIGNED_BYTE, im); im.close();
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t;
  }
  function carga(i) { // cuerpo, pelo y zonas que se mueven, de uno en uno para no llenar la memoria; Meregildo va en una sola capa
    var n = ++turno, id = IDS[i], m = movil ? 'm-' : '-', L = id === 'mere' ? ['c4' + m + 'mere.webp?v=2'] : ['c4b' + m + id, 'c4h' + m + id, 'c4v-' + id].map(function (f) { return f + '.webp?v=' + (id === 'tomas' ? 2 : 1); }), ts = []; L.unshift('c4c-' + id + '.webp?v=1'); D.classList.add('car');
    (function sig() {
      fetch('img/' + L[ts.c ? ts.length + 1 : 0]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (im) {
        if (n !== turno || !D) { im.close(); if (D) tira(ts); return; } if (ts.c) ts.push(textura(im)); else ts.c = textura(im, gl.RGB); if (ts.length + 1 < L.length) { sig(); return; }
        tira(tx); tx = ts; cur = i; mide(); zo = zt = 1; ox = oy = oxt = oyt = gx = vg = 0; on = 0; ont = 1; t0 = performance.now(); if (window.JJ3D && JJ3D.calma) JJ3D.calma(); D.classList.remove('car'); if (asalto) { on = 1; t0 -= 9000; paso(performance.now()); return; } // un primer cuadro sin verse, para que luego salga sin tirones
         D.classList.add('luz'); suena('foco');
      }).catch(function () { if (n === turno && D) { tira(ts); if (asalto) { desmonta(); return; } D.classList.remove('car'); fijo(i); } });
    })();
  }
  function fijo(i) { cv.style.display = 'none'; D.classList.remove('car'); var im = D.querySelector('.sl-fi') || D.insertBefore(crea('img', 'sl-fi'), D.firstChild); im.alt = ''; im.src = 'img/p3-' + IDS[i] + '.webp?v=5'; D.classList.add('luz'); } // sin WebGL, el render fijo
  function rotulo(i) {
    var s = sec.querySelectorAll('.sf')[i], g = s.querySelector('.sf-tag span'), r = D.querySelector('.sl-ro'), nm = nombre(i).replace(/-/g, '\u2011'); r.innerHTML = '<p></p><h2></h2>'; r.firstChild.textContent = g ? g.textContent : ''; r.lastChild.textContent = nm; D.setAttribute('aria-label', nm + ', en detalle'); r.classList.remove('va'); void r.offsetWidth; r.classList.add('va');
  }
  function elige(i) { if (actual() !== i) tabs[i].dispatchEvent(new CustomEvent('jjelige')); } // al salir, La banda está en el mismo personaje
  function entra(i) {
    if (asalto && S0 < 0) desmonta(); if (D) return; antes = tabs[i]; elige(i);
    var X = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; };
    D = crea('div', 'sl car', '<span class="vc" aria-hidden="true"><i></i></span><div class="sl-ro"></div><button type="button" class="sl-x" aria-label="Salir de la sala">' + X('M6 6l12 12M18 6L6 18') + '</button><div class="sl-ba"><button type="button" data-n="-1" aria-label="Personaje anterior">' + X('M15 5l-7 7 7 7') + '</button><button type="button" data-z="-1" aria-label="Alejar">' + X('M5 12h14') + '</button><button type="button" data-z="1" aria-label="Acercar">' + X('M5 12h14M12 5v14') + '</button><button type="button" data-n="1" aria-label="Personaje siguiente">' + X('M9 5l7 7-7 7') + '</button></div><p class="sl-ay">' + (movil ? 'Desliza para iluminar y girarlo · Pellizca para acercar' : 'Mueve el ratón para iluminar · Rueda para acercar · Arrastra para girarlo') + '</p>');
    D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); cv = crea('canvas', 'sl-c'); D.insertBefore(cv, D.firstChild); document.body.appendChild(D); root.classList.add('sl-ab'); tx = null; cur = i; esc = 1; lento = 0; prev = 0; rotulo(i); void D.offsetWidth; D.classList.add('on'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true);
    if (window.JJMusic && JJMusic.sala) JJMusic.sala(true); suena('sala'); mide(); var c = P[IDS[i]]; lx = lxt = c.x - .3; ly = lyt = c.y - .15; tocada = 0;
    var bien = init(); D.querySelector('.sl-x').focus({ preventScroll: true }); if (bien && window.createImageBitmap && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= (movil ? 3000 : 6000)) { cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (D) { tx = null; fijo(cur); } }); setTimeout(function () { if (D) carga(i); }, calmo ? 0 : 500); raf = requestAnimationFrame(paso); } else fijo(i);
    manos();
  }
  function cambia(d) { // se apaga la luz y, al volver, hay otro
    var i = (cur + d + IDS.length) % IDS.length, n = ++turno; cur = i; ont = on = 0; D.classList.remove('luz', 'cerca'); antes = tabs[i]; elige(i); rotulo(i); suena('clic');
    if (!gl || cv.style.display === 'none') { fijo(i); return; }
    tira(tx); tx = null; cv.classList.remove('on'); setTimeout(function () { if (D && n === turno) carga(i); }, 180);
  }
  function sale() {
    if (!D || asalto) return; var d = D, g = gl; D = null; turno++; cancelAnimationFrame(raf); raf = 0; d.classList.remove('on'); root.classList.remove('sl-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (window.JJMusic && JJMusic.sala) JJMusic.sala(false); suena('cerrar');
    setTimeout(function () { d.remove(); var x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, 520); gl = null; tx = null; // suelta toda la memoria
    if (antes) antes.focus({ preventScroll: true });
  }
  function manos() {
    var T = {}, n = 0, dist = 0, gt = 0, mx = 0, my = 0, d = D;
    function luz(x, y) { var f = caja(); lxt = Math.max(-.6, Math.min(1.6, (x - f[0]) / f[2])); lyt = Math.max(-.3, Math.min(1.1, (y - f[1]) / f[2])); tocada = performance.now() + (movil ? 0 : 6000); }
    function zoom(q, x, y) { var a = zt; zt = Math.max(1, Math.min(movil ? 3.6 : 4.2, zt * q)); var r = zt / a, cx = x - W / 2, cy = y - HH / 2; oxt = cx - (cx - oxt) * r; oyt = cy - (cy - oyt) * r; if (zt === 1) oxt = oyt = 0; limita(); d.classList.toggle('cerca', zt > 1.02); }
    d.addEventListener('wheel', function (e) { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, { passive: false });
    d.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || e.button) return; T[e.pointerId] = [e.clientX, e.clientY]; n = Object.keys(T).length; dist = 0; mx = e.clientX; my = e.clientY; if (e.pointerType === 'mouse') d.classList.add('coge'); luz(e.clientX, e.clientY - (movil ? 40 : 0)); try { d.setPointerCapture(e.pointerId); } catch (x) {} });
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && !e.buttons) { luz(e.clientX, e.clientY); return; } if (!T[e.pointerId]) return; T[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(T);
      if (k.length > 1) { var a = T[k[0]], b = T[k[1]], q = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (dist) { zoom(q / dist, x, y); oxt += x - mx; oyt += y - my; limita(); } dist = q; mx = x; my = y; return; }
      if (zt > 1.02) { oxt += e.clientX - mx; oyt += e.clientY - my; limita(); } else { var g0 = gx, g1 = performance.now(); girando = true; gx = Math.max(-.36, Math.min(.36, gx + (e.clientX - mx) / Math.min(W, 900) * 1.1)); vg = Math.max(-4, Math.min(4, (gx - g0) / Math.max(.008, (g1 - gt) / 1000))); gt = g1; } mx = e.clientX; my = e.clientY; luz(e.clientX, e.clientY - (movil ? 40 : 0));
    });
    ['pointerup', 'pointercancel'].forEach(function (v) { d.addEventListener(v, function (e) { delete T[e.pointerId]; dist = 0; girando = false; var k = Object.keys(T); if (k.length) { mx = T[k[0]][0]; my = T[k[0]][1]; } d.classList.remove('coge'); }); });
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
