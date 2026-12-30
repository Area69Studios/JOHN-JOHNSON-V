/* Yen se cuela en la web UNA sola vez por visitante (se apunta en su navegador, «jjyen») y en un momento al azar: pasado un rato de visita distinto para cada uno (CUANDO), la primera vez que estés de 10 a 12 segundos sin tocar nada. La pantalla se llena de código, una calavera con su melena se da la vuelta y se ríe, y detrás aparece ella con unos mensajes. De vez en cuando vuelve la calavera.
   Con mover el ratón, tocar, bajar o pulsar una tecla, todo vuelve a su sitio. No lee ni guarda nada de quien visita: es solo imagen.
   No salta durante la intro, con una ventana abierta (sala oscura, duelo, test, secreto, playlist, ficha completa) ni en otra pestaña. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (localStorage.getItem('jjyen')) return; } catch (e) {}
  var root = document.documentElement, movil = window.matchMedia('(pointer: coarse)').matches, ultimo = performance.now(), toca = plazo(), CUANDO = [25, 150], falta = CUANDO[0] + Math.random() * (CUANDO[1] - CUANDO[0]), reloj = 0, D = null, falla = false, turno = 0;
  function plazo() { return 10000 + Math.random() * 2000; }
  function ocupada() {
    if (document.hidden || root.classList.contains('intro-on') || document.querySelector('.sl, .mg-sec, .jg, .cm, .ar-g')) return true;
    var l = document.getElementById('listaP'), a = document.activeElement; return (l && !l.hidden) || !!document.querySelector('.sf:not([hidden]) .sf-mas[open]') || (a && a.tagName === 'IFRAME');
  }
  // la calavera: la misma cara que Yen, en hueso. Melena con flequillo, aro en la nariz y, en un ojo, el objetivo de una cámara. Es un volumen de verdad, calculado en directo
  // gi: giro e inclinación · bo: cuánto abre la mandíbula · ojo: hacia dónde mira · en: ojos encendidos. Sale r = luz, g = brillo de los ojos, a = silueta
  var CAL = ['precision highp float;uniform vec2 gi,ojo;uniform float bo,k,en,lado;',
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}',
    'float un(float a,float b,float r){float h=max(r-abs(a-b),0.)/r;return min(a,b)-h*h*r*.25;}',
    'float qu(float a,float b,float r){return -un(-a,b,r);}',
    'float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,.001);}',
    'float ca(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}',
    'mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'float dientes(vec3 p,float y,float lm){vec3 q=p-vec3(0.,y,.31);float a=atan(q.x,q.z),n=clamp(floor(a/.2+.5),-lm,lm),m=a-n*.2,r=length(q.xz);vec3 t=vec3(sin(m)*r,q.y,cos(m)*r-.35);t.y-=n*n*.0075;vec3 b=abs(t)-vec3(.022-.0012*abs(n),.082-.006*abs(n),.020);return length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.010;}',
    'vec2 mapa(vec3 p){',
    'vec3 q=vec3(abs(p.x),p.y,p.z);',
    'float d=el(q-vec3(0.,.32,-.14),vec3(.72,.70,.84));',
    'd=un(d,el(q-vec3(.199,.154,.219),vec3(.56,.46,.44)),.22);',
    'd=un(d,ca(q,vec3(.13,.085,.70),vec3(.50,.17,.50),.075),.16);',
    'd=un(d,ca(q,vec3(.33,-.32,.55),vec3(.56,-.19,.36),.085),.20);',
    'd=un(d,ca(q,vec3(.56,-.19,.36),vec3(.68,-.12,-.22),.05),.10);',
    'd=un(d,el(q-vec3(0.,-.40,.42),vec3(.34,.27,.29)),.22);',
    'd=qu(d,el(q-vec3(.88,-.02,.22),vec3(.212,.293,.33)),.12);',
    'vec3 o=q-vec3(.275,-.07,.74);o.xy=R(-.38)*o.xy;d=qu(d,el(o,vec3(.225,.178,.42)),.05);d=un(d,ca(q,vec3(.07,.02,.80),vec3(.52,.20,.50),.055),.07);',
    'vec3 z=q-vec3(.062,-.315,.80);z.xy=R(.34)*z.xy;d=qu(d,el(z,vec3(.075,.155,.34)),.03);',
    'd=un(d,ca(q,vec3(0.,.02,.74),vec3(0.,-.17,.80),.035),.09);',
    'd=qu(d,el(q-vec3(.52,-.56,.42),vec3(.17,.20,.26)),.10);',
    'd=min(d,dientes(p,-.665,4.));',
    'vec3 m=p-vec3(0.,-.26,-.10);m.yz=R(bo)*m.yz;m+=vec3(0.,-.26,-.10);vec3 w=vec3(abs(m.x),m.yz);',
    'float j=un(ca(w,vec3(.55,-.30,-.06),vec3(.44,-.80,.12),.06),ca(w,vec3(.44,-.80,.12),vec3(.18,-1.01,.56),.08),.10);',
    'j=un(j,ca(w,vec3(.18,-1.01,.56),vec3(0.,-1.05,.63),.10),.10);j=un(j,ca(w,vec3(.31,-.91,.44),vec3(0.,-.95,.62),.05),.08);',
    'j=min(j,dientes(m,-.83,3.));',
    'd=min(d,j);vec2 e=vec2(d,1.);',
    'float hb=atan(p.x,p.z+.15),me=.014*sin(hb*52.+p.y*5.)+.010*sin(hb*23.-p.y*7.+1.);',
    'float c=el(p-vec3(0.,.34,-.17),vec3(.86,.83,.98))+me;',
    'float fl=.30+.09*cos(p.x*5.)+.05*sin(p.x*31.)+.03*sin(p.x*67.+1.);',
    'float cara=max(max(q.x-.585-.05*p.y,p.y-fl),-.02-p.z);',
    'float la=el(q-vec3(.74-.10*S(-.5,-1.,p.y),-.24,-.08),vec3(.903,.665,.331))+me*(1.-S(-.5,-1.,p.y)*.6);',
    'c=max(un(c,la,.14),-cara);c=max(c,-el(p-vec3(0.,.30,-.14),vec3(.70,.68,.82)));',
    'if(c<e.x)e=vec2(c,2.);',
    'vec3 a=p-vec3(0.,-.485,.80);a.yz=R(.35)*a.yz;float an=length(vec2(length(a.xy)-.072,a.z))-.015;if(an<e.x)e=vec2(an,3.);',
    'float g=min(length(p-vec3(.275,-.07,.47))-.125,length(p-vec3(-.275,-.07,.47))-.125);if(g<e.x)e=vec2(g,4.);',
    'return e;}',
    'vec3 no(vec3 p){vec2 e=vec2(1.,-1.)*.0025;return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}',
    'void main(){vec2 u=gl_FragCoord.xy/lado*2.-1.;u*=1.42;u.y-=.16;vec3 ro=vec3(0.,0.,5.2),rd=normalize(vec3(u,-5.2));',
    'mat2 A=R(gi.x),B=R(gi.y);ro.yz=B*ro.yz;rd.yz=B*rd.yz;ro.xz=A*ro.xz;rd.xz=A*rd.xz;',
    'float t=3.6;vec2 h=vec2(1.);float ce=9.;for(int i=0;i<72;i++){h=mapa(ro+rd*t);ce=min(ce,h.x);if(h.x<.0016||t>7.)break;t+=h.x*.82;}',
    'if(t>7.||h.x>.02){gl_FragColor=vec4(0.);return;}',
    'vec3 p=ro+rd*t,n=no(p),L=normalize(vec3(-.55,.75,.75)),L2=normalize(vec3(.95,.05,-.25)),L3=normalize(vec3(-.95,-.1,-.35));',
    'L.yz=B*L.yz;L.xz=A*L.xz;L2.yz=B*L2.yz;L2.xz=A*L2.xz;L3.yz=B*L3.yz;L3.xz=A*L3.xz;',
    'float oc=1.;for(int i=1;i<5;i++){float s=.05*float(i);oc-=max(0.,s-mapa(p+n*s).x)*(1.5/float(i));}oc=clamp(oc,0.,1.);',
    'float di=max(dot(n,L),0.),sp=pow(max(dot(reflect(rd,n),L),0.),h.y>2.5?26.:h.y>1.5?14.:20.),ri=pow(max(dot(n,L2),0.),2.)+.7*pow(max(dot(n,L3),0.),2.),fr=pow(1.+dot(n,rd),3.),l=0.,e=0.;',
    'if(h.y<1.5)l=(.05+.72*di+.10*max(n.y,0.))*oc+.16*sp*oc+.55*ri*oc+.12*fr;',
    'else if(h.y<2.5)l=(.02+.13*di)*oc+.34*sp*oc+.42*ri*oc+.10*fr;',
    'else if(h.y<3.5)l=.25+.5*di+.9*sp;',
    'else{vec3 c=p-vec3(p.x>0.?.275:-.275,-.07,.47);vec2 v=c.xy/.125-ojo*.35;float r=length(v),a=atan(v.y,v.x);',
    'if(p.x>0.)e=S(.20,.12,r)+S(.05,.0,abs(r-.42))*.9+S(.05,.0,abs(r-.70))*step(.0,sin(a*8.+k*1.4))*.8+.10*S(1.,.2,r);',
    'else e=S(.40,.16,r)+.30*pow(S(1.,.2,r),2.);e*=en;l=0.;}',
    'gl_FragColor=vec4(clamp(l,0.,1.),clamp(e,0.,1.),0.,1.);}'].join('\n');
  var FS = 'precision highp float;uniform sampler2D tx,gt,cl;uniform vec2 res;uniform vec4 pj,pc;uniform float k,s,ce,fin,tr,mu,ap,gl;' +
    'float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'vec4 C(vec2 p){vec2 v=(p-pj.xy)/pj.zw;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0.);return texture2D(tx,v)*S(1.,.72,v.y);}' +
    'float G(vec2 f,float n){n=floor(n*32.);return texture2D(gt,vec2((mod(n,8.)+.1+f.x*.8)/8.,(floor(n/8.)+.06+f.y*.88)/4.)).r;}' +
    'vec4 K(vec2 p){vec2 v=(p-pc.xy)/pc.zw;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0.);return texture2D(cl,vec2(v.x,1.-v.y));}' +
    'vec3 H(vec4 t){float l=t.r;return vec3(.75*l*l+.06*l,l*.95,l*.86)+vec3(1.,.975,.925)*t.g;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float co0=h1(floor(p.x/(ce*.72))+s),y=p.y/res.y;' +
    'float ve=S(0.,.05,k*1.05-y*.95-.35*co0)*(1.-S(0.,.05,fin*1.6-y*.95-.35*co0));if(ve<.004){gl_FragColor=vec4(0.);return;}' + // el código cae columna a columna y se retira igual
    // de vez en cuando unas filas se van de sitio
    'float fr=floor(k*9.),fi=floor(p.y/(ce*2.)),ro=step(.965-.16*gl,h(vec2(fi,fr)))*max(step(.72,h1(floor(k*1.3)+s)),step(.1,gl));float az=h(vec2(floor(p.y/(ce*2.6)),s+5.)),u=step(az*.96+.02,tr);vec2 q=p+vec2((h(vec2(fi,fr+3.))-.5)*ce*9.*ro+(az-.5)*ce*34.*tr*(1.-tr),0.);' +
    'vec2 g=vec2(ce*.72,ce),id=floor(q/g),f=fract(q/g);float vl=.35+.75*h1(id.x+s),fa=fract(-(id.y*ce/res.y)*.8+k*vl*.55+h1(id.x*3.+s)),co=pow(fa,5.);float le=G(f,h(id+floor(k*(2.+6.*h(id)))+s));' +
    'float sale=S(0.,1.,ap*1.5-.5*h(id+7.)),ba=mod(k*.16,1.4)-.2;vec2 ci=(id+.5)*g;float xr=S(.13,.08,abs(y-ba))*u;' + // una franja que pasa como unos rayos X: debajo de su cara está la calavera
    'vec4 yb=C(ci),yn=C(q),kb=K(ci),kn=K(q);kb=vec4(H(kb),kb.a);kn=vec4(H(kn),kn.a);float xb=xr*kb.a,xn=xr*kn.a;yb=mix(yb*mix(1.,.45,xr),kb,xb);yn=mix(yn*mix(1.,.45,xr),kn,xn);' +
    'vec4 b=mix(kb,yb,u)*sale,n=mix(kn,yn,u);float lu=dot(b.rgb,vec3(.3,.5,.2)),ve2=S(.75,1.,ap)*mix(.62,.30+.55*S(.16,0.,abs(y-ba)),u);' +
    'vec3 c=vec3(.96,.748,.395)*le*(co*.34*(1.-b.a*.8)+lu*2.1*b.a)+vec3(1.,.975,.925)*le*(S(.975,1.,fa)*.45*(1.-b.a)+S(.45,.9,lu)*b.a*.75);c=mix(c,n.rgb*.95+c*.16,ve2*n.a);' +
    'c+=vec3(1.,.97,.911)*kn.a*(1.-u)*K(q).g*.55*S(.75,1.,ap);if(mu>.001){float L=ce*13.,pt=res.y>res.x?S(.70,.60,y):1.-S(.54,.44,p.x/res.x)*S(.14,.24,y)*S(.84,.74,y);vec2 mp=p/L;mp.x+=.5*mod(floor(mp.y),2.);vec2 mi=floor(mp);vec4 t=texture2D(cl,vec2(fract(mp.x),1.-fract(mp.y)));c+=H(t)*t.a*.42*pt*(1.-n.a)*S(.92,1.05,length(((p-pc.xy)/pc.zw-vec2(.5,.45))/vec2(.40,.45)))*step(h(mi+s),mu);}' + // se ríen todas a la vez
    'c+=vec3(.015,.02,.043);float bo=S(.06,0.,abs(k*1.05-y*.95-.35*co0-.03));c+=vec3(1.,.96,.881)*bo*le*.8;c*=.93+.07*sin(p.y*3.1416/max(1.,ce*.16));gl_FragColor=vec4(min(c,1.)*ve,ve*.975);}';
  function sh(gl, t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function tex(gl, n, im, l) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); if (im) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, l, l, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); }

  var FR = [['Tanto rato sin tocar nada.', 'He abierto cajas fuertes en menos.', 'Esta web ya es mía.', 'Johnson usa la misma contraseña para todo.', 'Toca algo y te la devuelvo.'],
    ['Otra vez sin hacer nada.', 'Me lo pones demasiado fácil.', 'He cambiado tres cosas. No te diré cuáles.', 'Dos ya las había roto Emilio.', 'Venga, toca algo.'],
    ['Ya ni me molesto en ocultarme.', 'Tomás lo está apuntando todo.', 'Shima lleva un minuto detrás de ti.', 'Es broma. Creo.', 'Toca algo y me voy.']];
  /* El guion, en segundos: cae el código · la calavera se da la vuelta (1-2,7) · se le encienden los ojos · se ríe · se deshace en franjas y aparece Yen (5,1) · tres mensajes ·
     vuelve la calavera, se ríe y la pantalla se llena de ellas (16,7) · los dos últimos mensajes · y desde ahí, una risa cada 13 s. SIL: cuándo cae cada «ja», igual que en el sonido 'risa' */
  var SIL = [0, .21, .41, .60, .79, 1.0, 1.25, 1.55];
  function sua(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function momento(k, hay) {
    var e = { gx: 0, gy: 0, bo: .03, en: sua(2.3, 2.55, k), tr: 1, mu: 0, ap: sua(.9, 2.6, k), gl: 0, zo: 1, enc: 1, risa: 0, ja: '', i: 0, q: 0 };
    if (!hay) { e.i = Math.min(4, Math.max(0, Math.floor((k - 1.9) / 3.4))); e.q = k - 1.9 - e.i * 3.4; return e; }
    var n = k < 10 ? 1 : k < 25 ? 2 : 3 + Math.max(0, Math.floor((k - 32) / 13)), l = n === 1 ? 2.9 : n === 2 ? 16.7 : 33 + (n - 3) * 13, r = k - l, s, i;
    e.tr = Math.max(n === 1 ? 0 : 1 - sua(-.75, -.15, r), sua(2.2, 3, r)); e.enc = Math.max(n === 1 ? 0 : 1 - sua(-.9, 0, r), sua(2.0, 2.9, r)); if (n > 1) e.mu = sua(.1, .9, r) * (1 - sua(1.9, 2.5, r));
    s = r > 0 && r < 2.1; if (s) { for (i = SIL.length - 1; SIL[i] > r; i--); var x = r - SIL[i], v = Math.min(1, x / .05) * (1 - sua(.07, .20 + i * .012, x)) * (1 - i * .045); e.bo = .05 + .42 * v; e.gy = -.24 * sua(0, .4, r) * (1 - sua(1.6, 2.1, r)) - .05 * v; e.zo = 1 + .10 * sua(0, 1.4, r) * (1 - sua(1.7, 2.1, r)) + .03 * v; e.risa = n; e.gl = .5 * v; e.ja = 'Ja' + new Array(Math.min(4, i % 4) + 1).join(' ja'); }
    var giro = n === 1 ? 3.05 * (1 - sua(1, 2.75, k)) : 0, lado = Math.sin(k * 1.1) * .16; e.gx = giro + lado * (1 - e.enc) - .55 * e.enc; if (!s) e.gy = .05 * Math.sin(k * .8);
    if (k < 16) { e.i = Math.min(2, Math.max(0, Math.floor((k - 5.9) / 3.4))); e.q = k - 5.9 - e.i * 3.4; } else { e.i = k < 19.6 ? 3 : Math.min(4, 3 + Math.floor((k - 19.6) / 3.4)); e.q = k - 19.6 - (e.i - 3) * 3.4; } return e;
  }
  function entra() {
    if (D || falla) return; var im = new Image(), n = ++turno; im.onload = function () { if (n === turno && !D && !ocupada() && performance.now() - ultimo > 9000) monta(im); }; im.src = 'img/p3-yen.webp?v=5';
  }
  function monta(im) {
    var d = document.createElement('div'), cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) { falla = true; return; }
    d.className = 'yh'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<div class="yh-t"><p class="yh-e">Conexión de Yen Tsai</p><p class="yh-m"></p><p class="yh-b"><i><u></u></i><span></span></p></div>'; d.insertBefore(cv, d.firstChild);
    var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { falla = true; return; } gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['tx', 'gt', 'cl', 'res', 'pj', 'pc', 'k', 's', 'ce', 'fin', 'tr', 'mu', 'ap', 'gl'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex(gl, 0, im);
    var g = document.createElement('canvas'), x; g.width = 256; g.height = 160; x = g.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#fff'; x.font = '700 30px ui-monospace, Menlo, Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; '01{}<>/=;#$%&*+?ABCDEF23456789[]'.split('').forEach(function (c, i) { x.fillText(c, i % 8 * 32 + 16, (i >> 3) * 40 + 21); }); tex(gl, 1, g); gl.uniform1i(U.tx, 0); gl.uniform1i(U.gt, 1); gl.uniform1i(U.cl, 2); gl.uniform1f(U.s, Math.random() * 40);
    // la calavera se pinta aparte, en pequeño, y de ahí la leen las letras
    var cp = gl.createProgram(), V = {}, LA = movil ? 256 : 340, fb = null, hay = false, vieja = 0; gl.attachShader(cp, sh(gl, gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(cp, sh(gl, gl.FRAGMENT_SHADER, CAL)); gl.bindAttribLocation(cp, a, 'q'); gl.linkProgram(cp);
    if (gl.getProgramParameter(cp, gl.LINK_STATUS)) { ['gi', 'bo', 'ojo', 'k', 'en', 'lado'].forEach(function (n) { V[n] = gl.getUniformLocation(cp, n); }); fb = gl.createFramebuffer(); lienzo(); }
    function lienzo() { tex(gl, 2, null, LA); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0); hay = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    function huesos(k, e) { gl.useProgram(cp); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, LA, LA); gl.uniform2f(V.gi, e.gx, e.gy); gl.uniform1f(V.bo, e.bo); gl.uniform2f(V.ojo, Math.sin(k * .9) * .8, Math.sin(k * .53) * .4); gl.uniform1f(V.k, k); gl.uniform1f(V.en, e.en); gl.uniform1f(V.lado, LA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(p); gl.viewport(0, 0, cv.width, cv.height); }
    function mide() {
      var W = innerWidth, H = d.clientHeight || innerHeight, q = Math.min(Math.min(devicePixelRatio || 1, 1.5), Math.sqrt((movil ? .9e6 : 1.5e6) / (W * H))), v = W < 900 && H > W, l = v ? Math.min(W * 1.12, H * .68) : Math.min(H * 1.02, W * .66), X = v ? (W - l) / 2 : W * .69 - l / 2, Y = v ? H * .06 : H * .04;
      cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform4f(U.pj, X * q, Y * q, l * q, l * q); var c = v ? Math.min(W * .98, H * .56) : Math.min(H * .92, W * .56); R = { a: [v ? (W - c) / 2 : W * .69 - c / 2, v ? H * .07 : H * .05, c], b: [X + l * .195, Y + l * .055, l * .66], q: q }; gl.uniform1f(U.ce, (v ? 11 : 13) * q);
    }
    var R; clearInterval(reloj); try { localStorage.setItem('jjyen', '1'); } catch (e) {} document.body.appendChild(d); mide(); D = { d: d, mide: mide, fin: 0 }; var yo = D, m = d.querySelector('.yh-m'), bp = d.querySelector('.yh-b u'), bn = d.querySelector('.yh-b span'), pct = -1, rie = 0, lento = 0, t0 = 0, ant = 0, fr = FR[veces++ % FR.length], linea = '', letra = 0; if (window.JJSonido) JJSonido('hackeo'); void d.offsetWidth; d.classList.add('on');
    (function paso(t) {
      if (!d.parentNode) return; requestAnimationFrame(paso); if (t - ant < 30) return; var dt = t - ant; ant = t; if (!t0) t0 = t; var k = (t - t0) / 1000, f = yo.fin ? (t - yo.fin) / 420 : 0; if (f > 1) { d.remove(); var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return; }
      var e = momento(k, hay); if (hay && !yo.fin && (e.tr < 1 || ++vieja % 2)) huesos(k, e); // detrás de su cara basta con la mitad de cuadros
      if (hay && k > 1 && LA > 170) { lento = lento * .9 + (dt > 75 ? 1 : 0) * .1; if (lento > .8) { LA = 170; lento = 0; lienzo(); } }
      var z = R.a.map(function (x, i) { return x + (R.b[i] - x) * e.enc; }), g = z[2] * e.zo; gl.uniform4f(U.pc, (z[0] + (z[2] - g) / 2) * R.q, (z[1] + (z[2] - g) / 2) * R.q, g * R.q, g * R.q);
      gl.uniform1f(U.k, k); gl.uniform1f(U.fin, f); gl.uniform1f(U.tr, e.tr); gl.uniform1f(U.mu, e.mu); gl.uniform1f(U.ap, e.ap); gl.uniform1f(U.gl, e.gl); gl.drawArrays(gl.TRIANGLES, 0, 3); if (yo.fin) return;
      if (e.risa !== rie) { rie = e.risa; if (rie && window.JJSonido) JJSonido('risa', rie); }
      var tx = e.risa ? e.ja : fr[e.i] || '', n = e.risa ? tx.length : Math.min(tx.length, Math.max(0, Math.floor(e.q * 26))), v = Math.min(99, Math.floor(k * 3.7 + 2 * Math.sin(k * 1.7))); // los mensajes se escriben solos, letra a letra
      if (tx !== linea || n !== letra) { if (!e.risa && n > letra && n % 3 === 0 && window.JJSonido) JJSonido('tecla'); linea = tx; letra = n; m.textContent = tx.slice(0, n); }
      if (v > pct) { pct = v; bp.style.width = v + '%'; bn.textContent = 'Copiando la web: ' + v + ' %'; }
    })(performance.now());
  }
  var veces = 0; window.JJYen = { entra: entra, momento: momento };
  function vuelve() { if (!D) return; D.fin = performance.now(); D.d.classList.remove('on'); D = null; if (window.JJGlitch) JJGlitch({ full: true, dur: 320 }); if (window.JJSonido) JJSonido('cerrar'); }
  var mx = -1, my = -1, traga = 0;
  function vivo(e) {
    if (e.type === 'pointermove') { if (mx >= 0 && Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) < (D ? 5 : 2)) return; mx = e.clientX; my = e.clientY; }
    ultimo = performance.now(); toca = plazo(); turno++; if (D) { if (e.type === 'pointerdown') traga = ultimo; vuelve(); }
  }
  ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchmove', 'scroll'].forEach(function (n) { addEventListener(n, vivo, { passive: true, capture: true }); });
  addEventListener('click', function (e) { if (traga && performance.now() - traga < 700) { e.preventDefault(); e.stopPropagation(); } traga = 0; }, true); // el toque que la echa no pulsa nada de debajo
  document.addEventListener('visibilitychange', function () { ultimo = performance.now(); if (D) vuelve(); }); addEventListener('resize', function () { if (D) D.mide(); });
  reloj = setInterval(function () { if (!document.hidden && !root.classList.contains('intro-on')) falta -= .25; if (D) return; if (falta > 0 || ocupada()) { ultimo = performance.now(); return; } if (performance.now() - ultimo > toca) { ultimo = performance.now() - 9500; toca = 1e9; entra(); } }, 250);
})();
