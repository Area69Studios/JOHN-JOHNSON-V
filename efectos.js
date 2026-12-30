/* La banda: golpe de efecto de cada personaje al pulsar su nombre o su figura.
   John: tres tiros contra el cristal · Tomás: foto de reportero · Emilio: explosión · Shima: tajo de katana · Kaia: ráfaga · Meregildo: apagón · Yen: hackeo.
   Todo en un lienzo que solo existe mientras dura el golpe; el cambio de personaje sigue siendo instantáneo. */
(function () {
  var sec = document.getElementById('personajes'); if (!sec || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var movil = window.matchMedia('(pointer: coarse)').matches, art = sec.querySelector('.sel-art'), lc = sec.querySelector('.sa-lc'), tabs = [].slice.call(sec.querySelectorAll('.st'));
  // duración (s), si el lienzo va detrás del personaje, si el personaje se dibuja en el lienzo (para romperlo) y sonido
  var FX = [{ d: 1.75, usa: 1, s: 'tiros' }, { d: 1.9, usa: 1, s: 'foto' }, { d: 1.9, tras: 1, s: 'explosion' }, { d: 1.35, usa: 1, s: 'tajo' }, { d: 1.2, s: 'rafaga' }, { d: 1.7, usa: 1, s: 'apagon' }, { d: 1.8, usa: 1, s: 'hackeo' }];

  var FS = 'precision highp float;uniform sampler2D tx,gt;uniform vec2 res;uniform vec4 pj;uniform float k,s,u,tp;uniform vec2 c0,c1,c2;' +
    // p en píxeles desde arriba a la izquierda; pj = dónde está el personaje [x, y, ancho, alto]; u = unidad (alto de la figura / 1000)
    'float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){float a=.5,o=0.;for(int i=0;i<5;i++){o+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return o;}' +
    'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}' +
    'vec4 C(vec2 p){vec2 v=(p-pj.xy)/pj.zw;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0.);vec4 c=texture2D(tx,v);float m=S(0.,.22,v.x)*S(1.,.78,v.x);return c*mix(m,1.,step(res.x,pj.z*1.02));}' +
    'vec4 sobre(vec4 a,vec4 b){return a+b*(1.-a.a);}' +
    /* 0 · tiro: grietas radiales y en anillo; cada trozo de cristal desvía la imagen */
    'void tiro(vec2 p,vec2 c,float t,float n,inout vec2 q,inout vec4 o){if(t<0.)return;vec2 d=p-c;float r=length(d)/u,a=atan(d.y,d.x)/6.28318+.5,R=(150.+110.*h1(n))*S(0.,.05,t);float N=17.,w=a*N+.55*(vn(vec2(a*N*2.,n))-.5),i=floor(w),f=fract(w);' +
    'i=mod(i,N);float L=R*(.45+.75*h1(i+n*7.));float j=1.;float ra=log2(max(r,8.)/16.)*1.35+h1(i+n*3.)*.9,ri=floor(ra);if(r<L){q+=(vec2(h1(i+ri*13.+n),h1(i*3.+ri+n*5.))-.5)*u*26.*(1.-r/L*.6);}' +
    'float ln=smoothstep(1.7,.2,min(f,1.-f)*6.28318*r/N/1.)*step(r,L)+smoothstep(1.5,.2,abs(fract(ra)-.02)*r*.5)*step(r,L*.78)*step(.35,h1(i+ri*5.+n));' +
    'float br=.35+.65*h1(i+ri+n*2.);ln*=br;float ag=smoothstep(13.,9.,r+4.*vn(vec2(a*20.,n))),po=smoothstep(34.,12.,r)*(1.-ag)*(.5+.5*h(floor(p/u/2.)));' +
    'float gl=(h1(i*5.+ri*3.+n)-.35)*.10*step(r,L);vec3 e=vec3(1.,.973,.918)*(ln*.85+po*.7)+vec3(.993,.85,.582)*max(gl,0.);float al=clamp(ln*.85+po*.7+abs(gl)+ag,0.,1.);o=sobre(vec4(e*(1.-ag),al),o);' +
    'float fl=exp(-t*26.);o.rgb+=vec3(1.,.97,.911)*fl*exp(-r/90.)*1.6;}' +
    /* 6 · letras de la lluvia de código */
    'float G(vec2 f,float n){n=floor(n*32.);return texture2D(gt,vec2((mod(n,8.)+.1+f.x*.8)/8.,(floor(n/8.)+.06+f.y*.88)/4.)).r;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec4 o=vec4(0.);vec2 m=pj.xy+pj.zw*vec2(.5,.33);' +
    'if(tp<.5){vec2 q=p;vec4 g=vec4(0.);float fin=S(1.30,1.62,k);tiro(p,c0,k,s+1.,q,g);tiro(p,c1,k-.19,s+2.,q,g);tiro(p,c2,k-.36,s+3.,q,g);' + // al final el cristal cae a trozos
      'vec2 ce=floor(p/(u*54.)+vn(p/(u*70.))*1.4);float ca=S(1.12+.25*h(ce+s),1.55,k);vec4 b=C(mix(q,p,fin));g*=1.-S(0.,.8,ca);g.rgb+=vec3(1.,.964,.893)*sin(ca*3.14)*.16*step(.55,h(ce+s+3.))*g.a;o=sobre(g,b);}' +
    'else if(tp<1.5){float ob=1.-S(.0,.07,k)+S(.10,.17,k),ci=step(k,.17);vec2 v=p-m;' + // obturador, destello y la foto que cae
      'if(ci>.5){vec4 b=C(p);vec2 z=abs(p-res*.5)/res;float bl=1.;for(int i=0;i<6;i++){float a=float(i)*1.0472+ob*.9;bl=min(bl,step(dot(p-m,vec2(cos(a),sin(a))),ob*length(res)*.62));}o=mix(vec4(0.,0.,0.,1.),b,bl);}' +
      'else{float t=k-.17,cae=S(1.05,1.62,t+.0),an=-.055*S(0.,.25,t)-cae*.35;vec2 c=m+vec2(cae*pj.z*.10,cae*cae*res.y*1.15+u*20.);vec2 d=p-c;d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;float zo=1.12-.12*S(0.,.22,t);d/=zo;vec2 hs=vec2(255.,300.)*u;' +
        'float dn=max(abs(d.x)-hs.x-16.*u,max(d.y-hs.y-62.*u,-d.y-hs.y-16.*u)),in_=max(abs(d.x)-hs.x,abs(d.y)-hs.y);float te=S(.75,1.3,t);vec4 b=C(p);o=vec4(b.rgb*mix(.16,1.,te),mix(max(b.a,.62),b.a,te));' + // alrededor se oscurece
        'float so=S(60.*u,0.,dn)*.6*(1.-cae);o=sobre(vec4(0.,0.,0.,so),o);if(dn<0.){vec4 f=C(m+d*.92);float l=dot(f.rgb,vec3(.3,.5,.2));vec3 fo=mix(vec3(.029,.037,.073),vec3(.047,.059,.11),1.-length(d/hs)*.7);vec3 im=fo*(1.-f.a)+mix(f.rgb,vec3(l),.35)*1.18;im=mix(im,smoothstep(vec3(0.),vec3(1.),im),.5);im+=(h(p+floor(k*20.))-.5)*.05;im*=1.-.35*dot(d/hs,d/hs)*.5;' +
        'vec3 pa=vec3(.948,.907,.828)*(.93+.07*vn(d/u*.3));vec3 co=in_<0.?im:pa;o=vec4(co,1.);}' +
        'float fl=exp(-t*7.5);o=sobre(vec4(vec3(1.,.976,.927)*fl,fl),o);}}' +
    'else if(tp<2.5){vec2 d=(p-m)/u;d.y+=30.;float r=length(d),t=k,R=820.*(1.-exp(-t*6.5));vec2 di=d/max(r,1.);float a=atan(d.y,d.x);' + // bola de fuego, humo, onda y chispas
      'float n=fb(d*.0052*(1.+.6*exp(-t*3.))-di*t*1.5+s),n2=fb(d*.012-di*t*2.6+n*2.2+s*2.);float bo=R*(.62+.62*n);float fu=S(bo,bo*.35,r)*exp(-t*1.35)*(.12+3.1*n2*n);fu*=S(0.,.03,t);' +
      'float hu=S(bo*1.35,bo*.4,r)*S(.12,.5,t)*(1.-S(.8,1.85,t))*S(.35,.75,n2+n*.35);vec3 c=mix(vec3(.081,.092,.164),vec3(.946,.723,.367),S(.12,.42,fu));c=mix(c,vec3(1.,.976,.927),S(.50,1.25,fu));' +
      'vec3 hc=vec3(.047,.059,.11)*(.5+n2)+vec3(.416,.256,.221)*S(bo*.9,0.,r)*exp(-t*2.4);o=vec4(hc*hu*.85,hu*.72);o=vec4(c*S(.05,.3,fu),S(.05,.35,fu))+o*(1.-S(.05,.35,fu));' +
      'float oR=1500.*(1.-exp(-t*2.6)),oa=exp(-pow((r-oR)/(26.+t*50.),2.))*exp(-t*3.4);o+=vec4(vec3(1.,.96,.881)*oa*.8,oa*.35);' +
      'for(int i=0;i<34;i++){float f=float(i),q1=h1(f+s),q2=h1(f*3.7+s),q3=h1(f*9.1+s);float an=q1*6.283,v=500.+q2*1500.;vec2 pp=vec2(cos(an),sin(an)*.8-.25)*v*(1.-exp(-t*2.1))*.55;pp.y+=t*t*330.;vec2 ve=normalize(vec2(cos(an),sin(an)*.8-.25)*exp(-t*2.1)*v+vec2(0.,t*600.));vec2 e=d-pp;float lo=dot(e,ve),la=abs(dot(e,vec2(-ve.y,ve.x)));float g=smoothstep(3.2+2.*q3,0.,la)*smoothstep(26.+30.*exp(-t*3.),0.,abs(lo+14.))*(1.-S(.5+q3*.6,1.1+q3*.7,t));o+=vec4(mix(vec3(1.,.903,.714),vec3(.98,.988,.965),q3)*g*1.3,g*.7);}' +
      'float fl=exp(-t*13.);o+=vec4(vec3(1.,.968,.905)*fl*.9*exp(-r/900.),fl*.5);}' +
    'else if(tp<3.5){float an=-.50;vec2 di=vec2(cos(an),sin(an)),no=vec2(-di.y,di.x);vec2 d=p-m-vec2(0.,u*70.);float la=dot(d,no),lo=dot(d,di);' + // corte limpio: dos mitades que resbalan y encajan
      'float ab=S(.09,.30,k)*(1.-S(.86,1.02,k)),re=ab*(1.+.10*sin(k*34.)*exp(-(k-.09)*9.)),si=sign(la);vec2 q=p-di*si*re*u*50.-no*si*re*u*11.;vec2 dq=q-m-vec2(0.,u*70.);float lq=dot(dq,no);vec4 b=lq*si>=0.?C(q):vec4(0.);' +
      'float bo=exp(-abs(lq)/(u*5.))*ab*b.a;b.rgb+=vec3(1.,.962,.887)*bo*1.1;o=b;' +
      'float lon=length(res),ca=mix(-.75,.75,S(0.,.10,k))*lon,ra=S(ca-lon*.6,ca,lo)*step(lo,ca)*exp(-max(k-.08,0.)*9.),gr=u*(2.+9.*exp(-max(k-.05,0.)*14.));float li=exp(-abs(la)/gr)*ra,ha=exp(-abs(la)/(u*70.))*ra*.35;o+=vec4(vec3(1.,.979,.936)*li*1.4+vec3(.96,.748,.395)*ha,clamp(li+ha*.6,0.,1.));' +
      'float cr=exp(-abs(la)/(u*3.))*exp(-pow((k-1.0)*11.,2.))*S(u*620.,0.,abs(lo));o+=vec4(vec3(1.,.968,.905)*cr,cr*.8);' + // al encajar, la junta se cierra con luz
      'for(int i=0;i<22;i++){float f=float(i),q1=h1(f+s),q2=h1(f*5.3+s),q3=h1(f*2.9+s);float t=k-.06-q3*.05;if(t<0.)continue;vec2 c=di*(q1-.5)*u*900.+(no*(q2-.5)*900.+di*500.*q3)*u*(1.-exp(-t*3.))*.6+vec2(0.,t*t*300.*u);float e=length(d-c)/u;float g=smoothstep(3.5*q3+1.5,0.,e)*(1.-S(.3,.9,t));o+=vec4(vec3(1.,.97,.911)*g,g*.8);}}' +
    'else if(tp<4.5){vec2 bo=pj.xy+pj.zw*vec2(.11,.56);if(res.x<pj.z*1.02)bo.x=max(bo.x,res.x*.06);vec2 d=(p-bo)/u;float r=length(d),a=atan(d.y,d.x);' + // fogonazos en la boca del cañón, trazadoras y humo
      'for(int i=0;i<6;i++){float f=float(i),t=k-f*.105;if(t<0.||t>.5)continue;float e=exp(-t*19.),ro=h1(f+s)*6.28;float es=pow(abs(cos(a*2.5+ro)),5.)*.8+pow(abs(cos(a*4.+ro*2.)),9.)*.5+.25;float g=exp(-r/(190.*es+34.))*e;o+=vec4(mix(vec3(.96,.748,.395),vec3(1.,.973,.918),S(.25,.8,g))*g*3.6,g);o+=vec4(vec3(.993,.85,.582)*exp(-r/620.)*e*.75,exp(-r/620.)*e*.25);' +
        'vec2 dt=normalize(vec2(-1.,.02+.16*(h1(f*3.+s)-.5)));float lo=dot(d,dt),la=abs(dot(d,vec2(-dt.y,dt.x))),ca=t*7200.;float tr=exp(-la/2.6)*S(ca-900.,ca,lo)*step(lo,ca)*step(0.,lo)*exp(-t*7.);o+=vec4(vec3(1.,.973,.918)*tr,tr);' +
        'vec2 cc=vec2(150.,-10.)+vec2(180.+140.*h1(f+s*2.),-520.-160.*h1(f*2.+s))*t+vec2(0.,1500.)*t*t;float ro2=t*22.+f;vec2 ec=d-cc;ec=mat2(cos(ro2),sin(ro2),-sin(ro2),cos(ro2))*ec;float cq=smoothstep(1.5,0.,max(abs(ec.x)-9.,abs(ec.y)-3.2));o=sobre(vec4(mix(vec3(.22,.165,.227),vec3(1.,.97,.911),S(-3.,2.,-ec.y))*cq,cq),o);}' +
      'float n=fb(d*.008+vec2(k*1.2,k*1.6)+s);float hu=exp(-length(d-vec2(-20.,-90.*k))/(120.+260.*k))*S(.35,.8,n)*S(.05,.4,k)*(1.-S(.6,1.15,k))*.5;o=sobre(o,vec4(vec3(.731,.524,.321)*hu,hu));}' +
    'else if(tp<5.5){float on=k<.05?.0:k<.10?1.:k<.15?.25:k<.62?1.:0.;' + // se va la luz, vuelve un instante y está delante de ti; se va otra vez y no ha pasado nada
      'float ce=step(.72,k)*step(k,1.22),pa=step(1.22,k)*(1.-step(1.46,k)),ne=max(max(on,ce),max(pa,step(.62,k)*step(k,.72)));if(k>1.46){float z=k<1.50?1.:k<1.55?.0:k<1.59?.8:0.;ne=z;}' +
      'vec4 b=C(p);o=sobre(vec4(0.,.004,.004,ne),b);if(ce>.5){vec2 cr=pj.xy+pj.zw*vec2(.495,.315);vec2 q=cr+(p-res*vec2(.5,.46))/2.45;vec4 f=C(q);float vi=S(.95,.1,length((p-res*vec2(.5,.46))/res.y)),pr=.82+.18*step(.12,fract(k*9.));o=vec4(f.rgb*vi*pr*1.05,1.);}}' +
    'else{float en=S(0.,.12,k)*(1.-S(1.35,1.75,k)),ce=u*21.;vec2 g=vec2(ce*.72,ce),id=floor(p/g),f=fract(p/g);' + // la imagen se vuelve código: columnas que caen y el personaje dibujado con letras
      'float ve=.7+1.5*h1(id.x+s),fa=fract(-(id.y*ce/res.y)*.85+k*ve+h1(id.x*3.+s)),co=pow(fa,3.2);float ch=h(vec2(id.x,id.y)+floor(k*(6.+9.*h(id))+s));float le=G(f,ch);vec4 b=C((id+.5)*g);float lu=dot(b.rgb,vec3(.3,.5,.2));vec4 or_=C(p);' +
      'float ba=S(-.1,.0,k*1.9-p.y/res.y-.12*h1(id.x+s))*(1.-S(-.1,.0,(k-1.18)*2.1-p.y/res.y-.12*h1(id.x+s*2.)));' + // entra y sale de arriba abajo, columna a columna
      'vec3 c=vec3(1.,.903,.714)*le*(lu*1.9*b.a+co*.42)+vec3(1.,.975,.925)*le*(S(.955,1.,fa)*.9+S(.5,.9,lu)*b.a*.8);vec4 cod=vec4(c,max(b.a,.72));o=mix(or_,cod,ba);float bo=exp(-abs(k*1.9-p.y/res.y-.12*h1(id.x+s)-.05)*26.)+exp(-abs((k-1.18)*2.1-p.y/res.y-.12*h1(id.x+s*2.)-.05)*26.);o.rgb+=vec3(1.,.964,.893)*bo*le*en;o.a=max(o.a,bo*le*en);}' +
    'gl_FragColor=vec4(min(o.rgb,vec3(1.)),clamp(max(o.a,max(o.r,max(o.g,o.b))*.0+o.a),0.,1.));}';

  var cv = null, gl = null, U = {}, tx = null, gt = null, falla = false, corre = 0, quien = -1, raf = 0;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function text() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t; }
  function init() {
    cv = document.createElement('canvas'); cv.className = 'fx-c'; cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    ['tx', 'gt', 'res', 'pj', 'k', 's', 'u', 'tp', 'c0', 'c1', 'c2'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    var g = document.createElement('canvas'), x; g.width = 256; g.height = 160; x = g.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#fff'; x.font = '700 30px ui-monospace, Menlo, Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    '01{}<>/=;#$%&*+?ABCDEF23456789[]'.split('').forEach(function (c, i) { x.fillText(c, i % 8 * 32 + 16, (i >> 3) * 40 + 21); }); gl.activeTexture(gl.TEXTURE1); gt = text(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g); gl.uniform1i(U.gt, 1); gl.activeTexture(gl.TEXTURE0); tx = text();
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); falla = true; para(); }); return true;
  }
  function para() { corre = 0; sec.classList.remove('sinluz'); cancelAnimationFrame(raf); if (cv && cv.parentNode) cv.remove(); if (cv) cv.width = cv.height = 1; [].forEach.call(sec.querySelectorAll('.sa'), function (e) { e.style.visibility = ''; }); quien = -1; }

  // los textos de la página se cifran y se vuelven a escribir solos (Yen)
  var SIM = '01{}<>/=;#$%&*+?', cifra = [];
  function hackea(ms) {
    if (cifra.length) return; var r = [sec.querySelector('.sf:not([hidden])'), sec.querySelector('.st-list'), sec.querySelector('.banda-title'), document.querySelector('.nav-mid')];
    r.forEach(function (e) { if (!e) return; var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) if (n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest('summary, details'))) cifra.push([n, n.nodeValue, 250 + Math.random() * (ms - 600)]); });
    // el ancho de cada bloque se fija para que nada se mueva de sitio
    var fija = [].filter.call(sec.querySelectorAll('.sf:not([hidden]) .sf-full, .sf:not([hidden]) .sf-frase, .st-name, .nav-mid a'), function (e) { return e.offsetWidth; }).concat([].slice.call(document.querySelectorAll('.nav-mid a'))).map(function (e) { var b = e.getBoundingClientRect(); return [e, b.width, b.height]; });
    fija.forEach(function (f) { f[0].style.width = f[1] + 'px'; f[0].style.height = f[2] + 'px'; f[0].style.overflow = 'hidden'; if (!f[0].closest('.sf-l')) f[0].style.whiteSpace = 'nowrap'; });
    var t0 = performance.now(), id = setInterval(function () {
      var t = performance.now() - t0, fin = t > ms;
      cifra.forEach(function (c) { var q = Math.max(0, Math.min(1, (t - c[2]) / 420)), v = c[1], corte = fin ? v.length : Math.floor(v.length * q), o = v.slice(0, corte); for (var i = corte; i < v.length; i++) o += /\s/.test(v[i]) ? v[i] : SIM[Math.random() * SIM.length | 0]; if (c[0].nodeValue !== o) c[0].nodeValue = o; });
      if (fin) { clearInterval(id); cifra = []; fija.forEach(function (f) { f[0].style.width = f[0].style.height = f[0].style.overflow = f[0].style.whiteSpace = ''; }); }
    }, 45);
  }
  function tiembla(px, ms) { // la cámara acusa el golpe
    var n = 9, f = [{ transform: 'none' }]; for (var i = 1; i < n; i++) { var a = px * Math.pow(1 - i / n, 1.6); f.push({ transform: 'translate(' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px,' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px)' }); } f.push({ transform: 'none' });
    if (art.animate) art.animate(f, { duration: ms, easing: 'linear' });
  }
  function tira(x, y) { dispatchEvent(new CustomEvent('jjsacude', { detail: { x: x, y: y } })); } // empuja el pelo y lo que cuelga

  function golpe(i) {
    if (falla || document.hidden || sec.classList.contains('lejos')) return; if (corre && quien === i) return; if (corre) para();
    if (!gl && !init()) { falla = true; return; }
    var f = FX[i], sa = sec.querySelectorAll('.sa')[i], fig = sa.querySelector('canvas') || sa.querySelector('img'); if (!f || !fig) return;
    var b = art.getBoundingClientRect(), r = lc.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, movil ? 1.5 : 1.25), alto = Math.min(b.height, movil ? Math.max(r.bottom - b.top, innerHeight) : b.height);
    var q = Math.min(1, Math.sqrt(1.9e6 / (b.width * alto * dpr * dpr))) * dpr; cv.width = Math.round(b.width * q); cv.height = Math.round(alto * q); cv.style.height = alto + 'px';
    if (f.usa) { try { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fig); } catch (e) { falla = true; return; } }
    cv.className = 'fx-c' + (f.tras ? ' tras' : ''); if (f.tras) art.insertBefore(cv, lc); else art.appendChild(cv); // dentro de la escena: los lados y el pie se oscurecen igual que siempre
    var X = (r.left - b.left) * q, Y = (r.top - b.top) * q, W = r.width * q, u = W / 1000;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform4f(U.pj, X, Y, W, W); gl.uniform1f(U.u, u); gl.uniform1f(U.tp, i); gl.uniform1f(U.s, Math.random() * 40); gl.uniform1i(U.tx, 0);
    var R = function (a, c) { return a + (c - a) * Math.random(); }; gl.uniform2f(U.c0, X + W * R(.24, .30), Y + W * R(.18, .26)); gl.uniform2f(U.c1, X + W * R(.66, .74), Y + W * R(.36, .44)); gl.uniform2f(U.c2, X + W * R(.30, .38), Y + W * R(.62, .70));
    corre = 1; quien = i; if (window.JJSonido) JJSonido(f.s); var vib = { 0: [30, 150, 30, 130, 30], 2: 160, 3: 40, 4: [25, 80, 25, 80, 25, 80, 25, 80, 25] }[i]; if (movil && vib && navigator.vibrate) navigator.vibrate(vib);
    if (i === 0) [0, 190, 360].forEach(function (t, n) { setTimeout(function () { tiembla(7, 160); tira(n % 2 ? .5 : -.5, -.2); }, t); });
    if (i === 2) { tiembla(innerWidth < 700 ? 12 : 20, 750); tira(-1.6, -1.2); setTimeout(function () { tira(1.4, .7); }, 260); }
    if (i === 3) setTimeout(function () { tiembla(5, 200); tira(1.2, -.5); }, 90);
    if (i === 4) for (var n = 0; n < 6; n++) setTimeout(function () { tiembla(5, 95); tira(.55, -.15); }, n * 105);
    if (i === 6) { hackea(1750); if (window.JJGlitch) JJGlitch({ full: true, dur: 420 }); }
    var t0 = 0, listo = false;
    (function paso(t) {
      if (!corre || quien !== i) return; if (!sa.classList.contains('on')) { para(); return; } if (!t0) t0 = t; var k = (t - t0) / 1000; if (k >= f.d) { para(); return; }
      if (i === 5) sec.classList.toggle('sinluz', k > .62 && k < 1.55); gl.uniform1f(U.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3); if (f.usa && !listo) { listo = true; sa.style.visibility = 'hidden'; } raf = requestAnimationFrame(paso);
    })(performance.now());
  }
  window.JJGolpe = golpe;
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { golpe(i); }); }); // el cambio ya está hecho: este clic llega después
  function actual() { for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('aria-selected') === 'true') return i; return 0; }
  var bx = 0, by = 0;
  function encima(e) { var r = lc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return x > .2 && x < .8 && y > .04 && y < .95; }
  art.addEventListener('pointerdown', function (e) { bx = e.clientX; by = e.clientY; });
  art.addEventListener('click', function (e) { if (Math.abs(e.clientX - bx) + Math.abs(e.clientY - by) < 14 && encima(e)) golpe(actual()); });
  art.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') art.style.cursor = encima(e) ? 'pointer' : ''; }, { passive: true });
})();
