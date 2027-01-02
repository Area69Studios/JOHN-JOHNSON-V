/* El arma de cada personaje, en 3D: modelos de atrezo hechos pieza a pieza a partir de las ilustraciones de Malpa (img/arma-NOMBRE.bin, y -m.bin con menos triángulos para el móvil, de arma_z.py; se rehacen con los programas de armas/m).
   Se gira con el dedo o el ratón y se amplía con un clic. Cada modelo solo se pide cuando toca verlo, y solo se dibuja mientras algo se mueve. */
(function () {
  var ARMAS = {
    jj: { w: 1430, p: [[0,0],[-260,0],[-350,0],[-60,190],[-260,-60],[-275,-130],[-25,-300],[160,-300],[15,-50],[95,-65],[-5,205],[130,125],[130,125,120],[0,0,120],[-160,150]], n: 'Dan Wesson', d: 'Revólver de 8 pulgadas', a: .415, t: [
      'El Dan Wesson Model 15-2 VH8 es un revólver de origen estadounidense, fabricado clásicamente en Monson, Massachusetts.',
      'Apareció aproximadamente en 1975-1976 y se hizo muy popular a finales de los años setenta y durante los ochenta.',
      'Utiliza munición .357 Magnum, aunque también puede disparar cartuchos .38 Special.',
      'Destaca por su cañón pesado y ventilado de 8 pulgadas, que además podía intercambiarse por otros de distinta longitud.'] },
    tomas: { w: 1120, p: [[0,100],[0,-60],[-90,-60],[-175,-60],[-125,60],[0,-112],[0,-180],[90,50],[60,-80],[0,60],[0,100,95],[-5,220],[50,190],[-30,235],[-15,150],[320,50],[105,50]], n: 'MK18', d: 'Carabina corta', a: .445, t: [
      'La MK18 es una carabina corta de origen estadounidense, desarrollada para unidades de operaciones especiales a partir de la plataforma M4.',
      'Sus primeras versiones aparecieron a principios de los años 2000, popularizándose después la configuración Mod 1 hacia 2009.',
      'Utiliza munición 5,56×45 mm OTAN, normalmente con cargadores de 30 cartuchos.',
      'Su cañón de 10,3 pulgadas la hace muy manejable en interiores, mientras que los detalles dorados serían una personalización posterior.'] },
    shima: { w: 2250, p: [[0,0],[70,15],[135,30],[330,73],[235,52],[405,90],[525,117],[525,117,75],[650,146],[525,10]], n: 'Katana Kalimeña', d: 'Katana dentada', a: .15, r: -.3, t: [
      'La Katana dentada, también conocida como Katana Kalimeña, es una espada de inspiración japonesa con una longitud total de 105 cm.',
      'Aunque sigue la forma curva de una katana tradicional, su hoja presenta grandes muescas que le dan un aspecto agresivo y primitivo.',
      'Esas hendiduras no pertenecen a las katanas históricas, por lo que sería una pieza artesanal o personalizada, no un arma tradicional japonesa.',
      'Su diseño está pensado tanto para cortar como para desgarrar, convirtiéndola en un arma intimidante y muy característica.'] },
    emilio: { w: 1360, p: [[0,115],[0,-70],[-110,-70],[-200,-70],[-150,55],[0,-130],[0,-190],[100,50],[75,-112],[0,52],[0,115,100],[0,230],[60,190],[-30,240],[-20,172],[390,50],[165,50],[-150,130]], n: 'M4', d: 'Carabina AR-15', a: .29, t: [
      'Es una carabina de plataforma AR-15/M4, de origen estadounidense.',
      'La M4 entró en servicio en 1994, aunque el guardamanos KeyMod y el acabado desierto son propios de configuraciones de los años 2010.',
      'Utiliza munición 5,56×45 mm OTAN, normalmente con cargadores de 30 cartuchos.',
      'Su cañón de longitud estándar ofrece un equilibrio entre alcance, precisión y manejabilidad.'] },
    kaia: { w: 1416, p: [[0,115],[0,-75],[120,-75],[240,-75],[150,70],[0,-130],[0,-190],[-90,45],[-70,-118],[0,72],[0,115,115],[0,240],[-60,195],[30,245],[20,170],[-470,45],[-110,160],[0,-75,120],[-330,45]], n: 'M4 Ronin', d: 'Carabina corta', a: .482, m: .42, t: [
      'Es una carabina corta de plataforma AR-15/M4, de origen estadounidense y configuración moderna tipo SBR.',
      'La familia M4 entró en servicio en 1994 como versión acortada del M16.',
      'Utiliza munición 5,56×45 mm OTAN, normalmente con cargadores de 30 cartuchos.',
      'Su cañón corto y su culata compacta la hacen especialmente manejable en espacios cerrados.'] },
    viktoria: { w: 1507.5, p: [[0,0],[150,0],[75,0],[225,0],[430,0],[430,-190],[510,0],[590,0],[650,70]], n: 'Silver Blade', d: 'Cuchillo de combate', cu: { g: 8, x: .4801, y: .0611, t: [-1.02, 1.45], m: [.15, .505, .0757] }, a: .308, r: -.3, t: [
      'Un cuchillo de combate de lo más corriente: 19 cm de hoja plateada, punta recortada y unos dientes de sierra junto a la guarda. No es una pieza única, y a Viktoria le da igual.',
      'Aprendió a usarlo en la calle, no en un cuartel. No hay técnica que estudiarle ni guardia que leerle: cuando te das cuenta de que lo ha sacado, ya es tarde.',
      'El mango es de caucho con surcos, para que no resbale, y del pomo cuelga un cordón que anudó con sus propias manos.',
      'Es corto, ligero y no hace ruido. Todo lo contrario que ella.'
    ] },
    itzel: { w: 691.77, hu: 2, uno: 1, m: -.36, cu: { y: 0.088, z: 0.3267, s: 0.0679, c: [[2, 0.0289, 0.1689, 0.3426, .72, -.68, .10, 0.6216], [3, -0.0231, 0.1689, 0.3238, -.74, -.66, .10, 0.5565]] }, p: [[0,0],[0,0],[0,0],[0,0]], n: 'Cinturón negro', d: 'Artes marciales', a: .905, t: [
      'Algodón negro, ocho costuras y su nombre bordado en una punta. No corta ni dispara: solo avisa.',
      'En Tijuana todos conocen a Itzel por las apuestas. Los que han intentado no pagarle la conocen por otra cosa.',
      'No busca pelea. Prefiere resolverlo con una llamada, porque así no tiene que volver a atarse el cinturón.',
      'Los bordes están gastados, y eso no se consigue llevándolo colgado en la pared.'
    ] },
    karma: { w: 1051, m: .42, cu: { g: 10, x: -.4791, y: .1827, t: [-1.45, .3], p: [-0.4707, 0.0676, .046] }, p: [[0,0],[0,-150],[440,0],[150,0],[60,-290],[-250,-290],[0,150],[0,400],[150,330],[-70,190],[-210,-30],[130,130]], n: 'Uzi', d: 'Subfusil', a: .664, t: [
      'Es un subfusil de origen israelí, diseñado a finales de los años 40 por Uziel Gal, que le dio su nombre.',
      'Utiliza munición 9×19 mm Parabellum, y el cargador va dentro de la propia empuñadura. Es corto, pesado y muy fácil de esconder debajo de ropa ancha.',
      'Karma dice que la ganó en una apuesta. El vendedor dice que se la cambió por unos papeles que resultaron ser falsos.',
      'El cordón de cuentas lo hizo ella. El seguro lo lleva puesto casi siempre, sobre todo porque no recuerda para qué lado se quita.'
    ] },
    yen: { w: 1437.5, v: 9, hu: -1, m: -.36, cu: { g: 12, x: -.41304, y: .04376, t: [-1.2, 1.2], p: [9, 9, 0] }, p: [[0,0],[-150,0],[-215,0],[90,125],[230,0],[150,-95],[0,-85],[0,110],[90,20],[60,225],[-60,-20],[-120,-190],[-150,0]], n: 'Benelli', d: 'Escopeta calibre 12', a: .362, t: [
      'Es una escopeta semiautomática del calibre 12, fabricada por Benelli, una casa italiana fundada en Urbino en 1967.',
      'La culata y el guardamanos son de madera, con el picado hecho para que no resbale, y una banda ventilada recorre todo el cañón.',
      'Yen prefiere entrar en los sitios sin tocar la puerta. La Benelli es para cuando la puerta no tiene wifi.',
      'De la anilla de la culata cuelga un pendrive con todo lo que sabe de los demás. Hay quien le tiene más miedo a eso que a los cartuchos.',
      'Y dentro de la culata esconde otra cosa. Desmóntala y lo verás.'
    ] },
    mere: { w: 1189, hu: 1, vz: [['voces/mere-peineta.mp3?v=1', 1.08], ['voces/mere-peineta-2.mp3?v=1', .84]], p: [[-150,-250],[-130,-150],[-110,-60],[-90,20],[-90,105],[-90,185],[20,40],[150,-250],[130,-150],[110,-60],[90,20],[90,105],[90,185],[-20,40],[40,-420],[110,-60],[130,-150],[150,-250]], q: [[.3166,.0973,-.0228],[.3254,.1608,.165],[.3075,.0307,.191]], n: 'Sus propias manos', d: 'Dos, de momento', a: .801, m: -.26, t: [
      'Son sus propias manos. La abierta es para saludar; la cerrada, por si el saludo no convence.',
      'Suman 54 huesos, 27 en cada una. Siguen estando todos, aunque un perro de Castries lo ha intentado dos veces.',
      'No usan munición, no se encasquillan y no dejan huellas, porque para eso hace falta tener piel.',
      'Lleva un dedo vendado. Nadie sabe qué se puede haber hecho ahí un esqueleto, y nadie se atreve a preguntárselo.'] }
  }; // a: alto entre ancho; r: ladeada; m: hacia dónde mira en reposo; t: lo que cuenta de ella Malpa, una frase por párrafo; hu: 1, es de hueso; 2, de tela; -1, con madera; v: versión del modelo; cu: lleva algo que cuelga (el cordón: g, su grupo; x, y, dónde está el agujero; t, cuánto puede girar a cada lado; m, de dónde a dónde va el mango y a qué altura; p, la pared que no atraviesa: x, hasta qué altura y su mitad de grueso; el cinturón, ver cinta); uno: de una pieza, no se desmonta; vz: lo que dice al levantarlo, por turnos, con su volumen; q: las tres articulaciones del dedo que se levanta (grupos 15, 16 y 17); p: adónde va cada grupo de piezas al desmontarla [x, y, a cada lado], en píxeles de su dibujo, que mide w de ancho
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, movil = window.matchMedia('(pointer: coarse)').matches, PI = Math.PI, RX = .13;
  var gc = null, gl = null, U = {}, roto = false, tx = {};
  var VS = 'attribute vec3 p;attribute vec4 n;attribute vec2 m;uniform mat3 R;uniform vec3 k;uniform vec2 o;uniform float d;uniform vec3 G[19];uniform mat3 B0,B1,B2;uniform vec3 C[3];uniform float ge;varying vec3 P,N,D;varying vec3 q;' + // k: zoom, alto entre ancho del lienzo, ladeo
    'void main(){P=p/24000.;N=n.xyz;float g=floor((m.x+.5)/13.),mt=m.x-g*13.,s2=m.y/255.;vec3 w=G[int(g+.5)];float de=ge>0.&&g>14.5&&g<17.5?1.:0.;vec3 b=P;if(de>.5){mat3 B=g<15.5?B0:g<16.5?B1:B2;b=B*P+(g<15.5?C[0]:g<16.5?C[1]:C[2]);N=B*N;}q=vec3(mt>8.5&&mt<9.5?n.w/127.:mix(n.w/127.,s2,max(d,de*ge)),mt,s2);vec3 v=(b+vec3(w.xy,w.z*sign(P.z)))*R;D=R*(vec3(0.,0.,2.6)-v);float c=cos(k.z),s=sin(k.z);v.xy=mat2(c,s,-s,c)*v.xy;gl_Position=vec4(v.x*2./k.x,v.y*2./(k.x*k.y),-v.z*1.4,(2.6-v.z)/2.6);gl_Position.xy+=o*gl_Position.w;}';
  var FS = '#extension GL_OES_standard_derivatives:enable\nprecision highp float;uniform mat3 R;uniform float hu;varying vec3 P,N,D;varying vec3 q;' +
    'float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}' +
    'float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    // la sala: dos paneles de luz arriba, uno a un lado y contraluz. g: lo borroso que refleja el material
    'vec3 E(vec3 r,float g){float w=.05+g*.75,y=r.y*.93+r.z*.36,a=smoothstep(.62-w,.62+w*.5,y)*smoothstep(1.02+w*.6,.97-w*.6,y)*smoothstep(.95+w,.6-w*.4,abs(r.x)),a2=smoothstep(.22-w,.24+w*.4,y)*smoothstep(.36+w,.32-w*.4,y)*smoothstep(.8+w,.5,abs(r.x-.1)),s=smoothstep(.17+w,.10-w*.3,abs(r.x+.72))*smoothstep(-.4-w,.1,r.z),t=smoothstep(.16+w*.45,.06-w*.2,abs(r.x-.94))*smoothstep(-.8,0.,r.y+.3),b=smoothstep(-.35+w,-.75,r.y);' +
    'return (vec3(.9643,.974,1.00)*(a*2.7+a2*.8)+vec3(.8643,.873,.8992)*s*(.35+1.1*smoothstep(-.35,.5,r.y))+vec3(.62,.66,.78)*t*.95+vec3(.3,.27,.25)*b*.4)/(1.+g*1.5)+vec3(.0284,.0287,.0296)*(.6+.8*max(r.y,0.));}' +
    'float al(int m,vec3 p){vec2 u=p.xy;if(m==10){u=mat2(.7071,.7071,-.7071,.7071)*u*230.;u.y*=.8;vec2 f=abs(fract(u)-.5);return (1.-smoothstep(.22,.5,max(f.x,f.y)))*.0011;}if(m==11){float n=no(p*430.)*.7+no(p*860.+3.)*.3;return smoothstep(.40,.60,n)*.0008;}if(m==8){vec2 g=u*165.;g.y+=mod(floor(g.x),2.)*.5;vec2 f=fract(g)-.5;return sqrt(max(0.,.2-dot(f,f)))*.0030;}' +
    'if(m==2||m==12)return no(p*1300.)*.00006;if(m==3)return no(p*900.)*.00014;if(m==7)return no(p*vec3(1500.,1500.,700.))*.00055;if(m==5)return no(p*1500.)*.00003;if(m==6)return no(p*330.)*.00050+no(p*760.+5.)*.00022;return 0.;}' +
    'void main(){int m=int(q.y+.5);vec3 n=normalize(N),v=normalize(D);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);vec3 dx=dFdx(P),dy=dFdy(P);float px=length(dx)+length(dy),cu=(length(dFdx(N))+length(dFdy(N)))/127./(px+1e-6);' +
    'float e=.0004,l=al(m,P),fin=clamp(1.6-px*(m==10||m==11||m==8?190.:420.),0.,1.);if(m!=0&&m!=1&&m!=4&&(m!=6||hu>.5)&&m!=9&&(m!=8||hu<1.5)){vec3 g=vec3(al(m,P+vec3(e,0,0))-l,al(m,P+vec3(0,e,0))-l,al(m,P+vec3(0,0,e))-l)/e;n=normalize(n-(g-n*dot(g,n))*fin);}' +
    'float ao=q.x,a=no(P*38.),b=no(P*140.+7.),ra=no(P*vec3(26.,900.,900.)),g=.3;vec3 d=vec3(0.),f=vec3(.04);' +
    'if(m==0){d=vec3(.008,.009,.011);f=vec3(.108,.117,.134)*(.86+.28*a);g=.14+.09*b;}else if(m==1){d=vec3(.02);f=vec3(.4871,.492,.5068)*(.88+.18*ra);g=.05+.08*a;}else if(m==2){d=vec3(.021,.022,.024)*(.8+.4*a);f=vec3(.050);g=.34+.12*b;}else if(m==3||m==10){d=vec3(.0135,.014,.015)*(m==10?.75+.6*l/.0011:1.);f=vec3(.042);g=.44;}' +
    'else if(m==4){d=vec3(.05,.05,.05);f=vec3(.8,.79,.8)*(.9+.16*ra);g=.12+.10*b;}else if(m==5){d=vec3(.017,.018,.020);f=vec3(.071,.075,.083)*(.85+.3*a);g=.30+.10*b;}else if(m==6&&hu>.5){float c1=abs(no(P*vec3(30.,17.,30.)+3.)-.5),c2=abs(no(P*61.+11.)-.5),gr=smoothstep(.022,.004,c1)*smoothstep(.50,.62,a)+.5*smoothstep(.02,.004,c2)*smoothstep(.55,.7,b),po=smoothstep(.70,.80,no(P*210.))*smoothstep(.45,.6,a);d=mix(vec3(.185,.15,.098),vec3(.4,.35,.255),smoothstep(.25,.75,a*.55+b*.45));d*=(1.-.88*clamp(gr,0.,1.))*(1.-.5*po)*mix(vec3(.26,.15,.08),vec3(1.),smoothstep(.12,.92,ao));f=vec3(.045);g=.46+.12*b;}else if(m==6&&hu<-.5){float z=no(vec3(P.x*5.,P.y*62.+a*1.6,P.z*62.)),ve=.5+.5*sin(z*34.+P.x*9.),po=no(vec3(P.x*60.,P.yz*900.));d=mix(vec3(.05,.018,.007),vec3(.215,.092,.036),ve*.55+z*.45)*(.72+.38*po);f=vec3(.045);g=.36+.14*b;}else if(m==6){d=vec3(.86,.84,.79);g=.6;}else if(m==7){d=vec3(.08,.014,.012)*(.7+.6*b);g=.75;f=vec3(.03);}else if(m==8){d=vec3(.5722,.578,.5953)*(.45+.55*clamp(l/.0012,0.,1.));g=.35;}else if(m==12){float w=smoothstep(.30,.75,a*.6+b*.4);d=mix(vec3(.128,.09,.05),vec3(.19,.138,.08),w);f=vec3(.045);g=.42;}else if(m==11){d=vec3(.016,.017,.018)*(.6+.7*clamp(l/.0008,0.,1.));f=vec3(.045);g=.40;}' +
    'else{float u=q.z,o=.33+.045*sin(P.x*92.)+.022*sin(P.x*231.+1.)+.016*no(P*190.),j=smoothstep(o+.035,o-.02,u);f=mix(vec3(.5811,.587,.6046),vec3(.8752,.884,.9105),j)*(.93+.1*no(P*vec3(40.,420.,420.)));d=mix(vec3(.008),vec3(.2911,.294,.3028),j);g=mix(.07,.30,j)+.03*a;}' +
    'if(hu>1.5){if(m==3){d=vec3(.0093,.0094,.0096)*(.7+.6*b);f=vec3(.020);g=.62;}else if(m==8){d=vec3(.4405,.445,.4584)*(.85+.3*b);f=vec3(.03);g=.5;}}' + // tela: algodón mate e hilo claro
    'if(m==12){float w=smoothstep(90.,300.,cu)*smoothstep(.42,.70,b*.6+a*.5)*fin;d=mix(d,vec3(.0371,.0375,.0386),w);f=mix(f,vec3(.2965,.2995,.3085),w);}if(m<=1||m==5||m==4){float w=smoothstep(80.,280.,cu)*smoothstep(.30,.66,b*.6+a*.5)*fin;f=mix(f,vec3(.6197,.626,.6448),w*(m==5?.8:.85));g=mix(g,.22,w);}' + // cantos gastados
    'float c=max(dot(n,v),0.),F=pow(1.-c,5.);vec3 r=reflect(-v,n),rv=normalize(r*R+P*R*vec3(.75,1.3,.5)),nv=n*R;float so=clamp(pow(c+ao,exp2(-6.*g-1.))-1.+ao,0.,1.)*mix(1.,ao,.35);' +
    'float k1=max(dot(nv,normalize(vec3(-.35,.78,.55))),0.),k2=max(dot(nv,vec3(-.72,.1,.68)),0.),k3=max(dot(nv,normalize(vec3(.9,.05,.05))),0.);vec3 di=vec3(.95,1.,.98)*(k1*2.1+k2*.55)+vec3(.52,.56,.68)*k3*1.2+vec3(.19,.19,.2)*(.7+.5*nv.y);' +
    'vec3 co=d*di*ao*1.15+E(rv,g)*(f+(max(vec3(1.-g),f)-f)*F)*so;if(m==6&&abs(hu)<.5)co+=d*.22;co=co*(2.51*co+.03)/(co*(2.43*co+.59)+.14);gl_FragColor=vec4(pow(clamp(co,0.,1.),vec3(1./2.2)),1.);}';
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  function abre() {
    if (gl) return true; if (roto) return false; roto = true; gc = document.createElement('canvas'); gl = gc.getContext('webgl', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true }); if (!gl) return false;
    if (!gl.getExtension('OES_standard_derivatives') || !gl.getExtension('OES_element_index_uint')) { gl = null; return false; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 'm'].forEach(function (a, i) { gl.bindAttribLocation(p, i, a); gl.enableVertexAttribArray(i); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); gl = null; return false; } gl.useProgram(p);
    U.R = gl.getUniformLocation(p, 'R'); U.k = gl.getUniformLocation(p, 'k'); U.o = gl.getUniformLocation(p, 'o'); U.d = gl.getUniformLocation(p, 'd'); U.h = gl.getUniformLocation(p, 'hu'); U.g = gl.getUniformLocation(p, 'ge'); U.B = ['B0', 'B1', 'B2'].map(function (b) { return gl.getUniformLocation(p, b); }); U.C = gl.getUniformLocation(p, 'C[0]'); U.G = gl.getUniformLocation(p, 'G'); if (!U.G) U.G = gl.getUniformLocation(p, 'G[0]'); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; tx = {}; [].forEach.call(document.querySelectorAll('.sf-arma'), function (c) { c.hidden = true; }); cierra(); }); roto = false; return true;
  }
  function pide(id, f) { // el modelo, una sola vez; en la gráfica solo queda el del arma que se está viendo
    if (tx[id]) return f(); if (!window.DecompressionStream || !abre()) return f(true);
    fetch('img/arma-' + id + (movil ? '-m' : '') + '.bin?v=' + (ARMAS[id].v || 8) + 'b').then(function (r) { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }).then(function (b) {
      if (!gl) return f(true); if (tx[id]) return f(); var h = new Uint32Array(b, 0, 2), nv = h[0], ni = h[1] * 3, o = 16, D = new Int16Array(b, o, nv * 3), V = new ArrayBuffer(nv * 12), S = new Int16Array(V), B = new Int8Array(V), W = new Uint8Array(V), i, a; o += nv * 6;
      for (a = 0; a < 3; a++) { var s = 0; for (i = 0; i < nv; i++) { s = (s + D[a * nv + i]) << 16 >> 16; S[i * 6 + a] = s; } } // viene en diferencias
      var gr = []; var N = new Int8Array(b, o, nv * 3), M = new Uint8Array(b, o + nv * 3, nv * 3); o += nv * 6; for (i = 0; i < nv; i++) { a = i * 12; W[a + 6] = M[nv + i]; W[a + 7] = M[2 * nv + i]; B[a + 8] = N[i]; B[a + 9] = N[nv + i]; B[a + 10] = N[2 * nv + i]; B[a + 11] = M[i] >> 1; var g = gr[M[nv + i] / 13 | 0] || (gr[M[nv + i] / 13 | 0] = [9e9, -9e9, 9e9, -9e9]), x = S[i * 6], y = S[i * 6 + 1]; if (x < g[0]) g[0] = x; if (x > g[1]) g[1] = x; if (y < g[2]) g[2] = y; if (y > g[3]) g[3] = y; }
      var Q = new Uint8Array(b, o), I = new Uint32Array(ni), t = 0; for (i = 0; i < ni; i++) { a = t - (Q[i] | Q[ni + i] << 8 | Q[2 * ni + i] << 16); I[i] = a; if (a === t) t++; } // cada índice, contado desde el primer punto sin usar
      for (var k in tx) if (!ARMAS[id].cu && !ARMAS[k].cu) { /* la de Los aliados puede verse a la vez que una de La banda */ gl.deleteBuffer(tx[k].v); gl.deleteBuffer(tx[k].i); delete tx[k]; }
      var T = { v: gl.createBuffer(), i: gl.createBuffer(), n: ni, e: abierta(id, gr) }; gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.bufferData(gl.ARRAY_BUFFER, V, ARMAS[id].cu ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); if (ARMAS[id].cu) T.c = (ARMAS[id].cu.c ? cinta : cuerda)(T, ARMAS[id], V, nv); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); tx[id] = T; f();
    }).catch(function (e) { console.warn('arma', e); f(true); });
  }
  function abierta(id, gr) { // lo que ocupa desmontada, para que quepa entera, y en qué orden sale cada grupo: primero los que van más lejos
    var A = ARMAS[id], b = [9, -9, 9, -9], L = 0, far = A.p.map(function (q) { var l = Math.hypot(q[0], q[1], q[2] || 0); L = Math.max(L, l); return l; }); gr.forEach(function (g, i) { var q = A.p[i], x = q[0] / A.w, y = -q[1] / A.w; b[0] = Math.min(b[0], g[0] / 24000 + x); b[1] = Math.max(b[1], g[1] / 24000 + x); b[2] = Math.min(b[2], g[2] / 24000 + y); b[3] = Math.max(b[3], g[3] / 24000 + y); });
    return { x: (b[0] + b[1]) / 2, y: (b[2] + b[3]) / 2, w: b[1] - b[0], h: b[3] - b[2], r: far.map(function (l) { return 1 - l / (L || 1); }) };
  }
  var GG = new Float32Array(57), suave = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (6 * t - 15) + 10); };
  /* la peineta: el dedo corazón del puño se estira hueso a hueso, cada articulación arrastra a las siguientes */
  var EJE = [.9906, -.1366, 0], DOBLA = [-70, -96, -66], CC = new Float32Array(9);
  function dedo(Q, t) {
    var M = [1, 0, 0, 0, 1, 0, 0, 0, 1], c = [0, 0, 0]; // por columnas
    for (var j = 0; j < 3; j++) {
      var u = Math.max(0, Math.min(1.12, t * 1.3 - j * .15)), a = DOBLA[j] * u * PI / 180, k = Math.cos(a), s = Math.sin(a), n = 1 - k, x = EJE[0], y = EJE[1], z = EJE[2], q = Q[j], R = [n * x * x + k, n * x * y + s * z, n * x * z - s * y, n * x * y - s * z, n * y * y + k, n * y * z + s * x, n * x * z + s * y, n * y * z - s * x, n * z * z + k], v = [0, 1, 2].map(function (i) { return q[i] - (R[i] * q[0] + R[i + 3] * q[1] + R[i + 6] * q[2]); });
      c = [0, 1, 2].map(function (i) { return M[i] * v[0] + M[i + 3] * v[1] + M[i + 6] * v[2] + c[i]; }); M = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var f = i % 3, g = (i / 3 | 0) * 3; return M[f] * R[g] + M[f + 3] * R[g + 1] + M[f + 6] * R[g + 2]; }); gl.uniformMatrix3fv(U.B[j], false, M); CC.set(c, j * 3);
    }
    gl.uniform3fv(U.C, CC);
  }
  function pinta(id, W, Hh, ry, rx, zoom, aire, cerca, px, py, des, ges) {
    var A = ARMAS[id], T = tx[id], a = Math.cos(ry), s = Math.sin(ry), c = Math.cos(rx), e = Math.sin(rx), ro = A.r || 0, q = Math.abs(ro); if (!T) return; if (gc.width !== W || gc.height !== Hh) { gc.width = W; gc.height = Hh; } gl.viewport(0, 0, W, Hh); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, false, 12, 8); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, false, 12, 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.i);
    des = des || 0; var X = T.e, ds = suave(des), i; for (i = 0; i < A.p.length; i++) { var g = A.p[i], t = suave(des * 1.45 - X.r[i] * .45); GG[i * 3] = g[0] / A.w * t - X.x * ds; GG[i * 3 + 1] = -g[1] / A.w * t - X.y * ds; GG[i * 3 + 2] = (g[2] || 0) / A.w * t; } gl.uniform3fv(U.G, GG); gl.uniform1f(U.d, ds); gl.uniform1f(U.h, A.hu || 0); gl.uniform1f(U.g, ges ? Math.min(1, ges.f) : 0); if (ges) dedo(A.q, ges.f);
    zoom = Math.max(zoom, (A.a * Math.cos(q) + Math.sin(q)) * (aire || 1.36) * W / Hh); if (ds) zoom += (Math.max((X.w * Math.cos(q) + X.h * Math.sin(q)) * 1.1, (X.h * Math.cos(q) + X.w * Math.sin(q)) * 1.28 * W / Hh) - zoom) * ds; zoom /= (cerca || 1) * (ges ? 1 - .10 * ges.m : 1); /* que quepa entera también a lo alto */ gl.uniformMatrix3fv(U.R, false, [a, 0, -s, s * e, c, a * e, s * c, -e, a * c]); gl.uniform3f(U.k, zoom, Hh / W, ro); cerca = (cerca || 1) - 1; gl.uniform2f(U.o, -(px || 0) * cerca, (py || 0) * cerca); if (ges) gl.uniform2f(U.o, .12 * ges.m * 2 / zoom, -.055 * ges.m * 2 * W / Hh / zoom); gl.drawElements(gl.TRIANGLES, T.n, gl.UNSIGNED_INT, 0);
  }

  function dobla(x, y, z, R, o) { var c = -y, k = 1 / Math.max(.03, 1 + c), a = -z, b = x; R[o] = c + a * a * k; R[o + 1] = -b; R[o + 2] = a * b * k; R[o + 3] = b; R[o + 4] = c; R[o + 5] = -a; R[o + 6] = a * b * k; R[o + 7] = a; R[o + 8] = c + b * b * k; } // el giro más corto que lleva «abajo» a esa dirección
  function curva(P, n, T) { // la curva que pasa por los puntos P (el primero y el último solo dan la dirección): n + 1 sitios con su posición y su giro
    var L = P.length - 3; for (var j = 0; j <= n; j++) { var u = Math.min(L - .0001, j / n * L), g = u | 0, t = u - g, C = [0, 0, 0], D = [0, 0, 0]; for (var i = 0; i < 3; i++) { var a = P[g][i], b = P[g + 1][i], f = P[g + 2][i], h = P[g + 3][i]; C[i] = b + .5 * t * (f - a + t * (2 * a - 5 * b + 4 * f - h + t * (3 * (b - f) + h - a))); D[i] = .5 * (f - a + t * (2 * (2 * a - 5 * b + 4 * f - h) + t * 3 * (3 * (b - f) + h - a))); } var m = Math.hypot(D[0], D[1], D[2]) || 1; T.set(C, j * 12); dobla(D[0] / m, D[1] / m, D[2] / m, T, j * 12 + 3); }
  }
  function postura(A, ry, rx) { var a = Math.cos(ry), s = Math.sin(ry), c = Math.cos(rx), f = Math.sin(rx), k = Math.cos(A.r || 0), q = Math.sin(A.r || 0), x = [a, 0, -s], y = [s * f, c, a * f]; return [0, 1, 2].map(function (i) { return k * x[i] - q * y[i]; }).concat([0, 1, 2].map(function (i) { return q * x[i] + k * y[i]; }), [s * c, -f, a * c]); } // del modelo a la pantalla
  /* las dos puntas de un cinturón: cintas anchas que salen del nudo hacia los lados, caen por su peso y se doblan poco. cu.c: de cada punta, su grupo, de dónde sale, hacia dónde y cuánto mide */
  function cinta(T, A, V, nv) {
    var S = new Int16Array(V), B = new Int8Array(V), W = new Uint8Array(V), K = 7, n = 28, i0 = nv, i1 = 0, i, M, ult = null, F = new Float32Array(12);
    var E = A.cu.c.map(function (q) { var l = Math.hypot(q[4], q[5], q[6]); return { g: q[0], a: [q[1], q[2], q[3]], d: [q[4] / l, q[5] / l, q[6] / l], L: q[7] / K, X: new Float64Array(K * 3), O: new Float64Array(K * 3), T: new Float32Array((n + 1) * 12) }; });
    for (i = 0; i < nv; i++) { var g = W[i * 12 + 6] / 13 | 0; if (g === E[0].g || g === E[1].g) { if (i < i0) i0 = i; i1 = i + 1; } }
    var N = i1 - i0, Z = new Float32Array(N * 7); for (i = 0; i < N; i++) { var j = (i + i0) * 6, b = (i + i0) * 12, h = (W[b + 6] / 13 | 0) === E[0].g ? 0 : 1, a = E[h].a; Z.set([S[j] / 24000 - a[0], (a[1] - S[j + 1] / 24000) / (E[h].L * K) * n, S[j + 2] / 24000 - a[2], B[b + 8] / 127, B[b + 9] / 127, B[b + 10] / 127, h], i * 7); }
    function dentro(X, i) { var x = X[i], y = X[i + 1], z = X[i + 2]; return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z]; }
    function pon(X, i, x, y, z) { X[i] = M[0] * x + M[1] * y + M[2] * z; X[i + 1] = M[3] * x + M[4] * y + M[5] * z; X[i + 2] = M[6] * x + M[7] * y + M[8] * z; }
    function junta(X, a, b, L, wa, min) { var x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (min && d >= L) return; d = (d - L) / d; var wb = 1 - wa; X[a] += x * d * wa; X[a + 1] += y * d * wa; X[a + 2] += z * d * wa; X[b] -= x * d * wb; X[b + 1] -= y * d * wb; X[b + 2] -= z * d * wb; }
    function tick(h, roce) {
      var am = Math.exp(-roce * h), G = -13 * h * h, i, k; E.forEach(function (e) { for (i = 3; i < K * 3; i++) { var v = (e.X[i] - e.O[i]) * am; e.O[i] = e.X[i]; e.X[i] += v + (i % 3 === 1 ? G : 0); } });
      for (k = 0; k < 8; k++) {
        E.forEach(function (e, c) {
          var X = e.X, a = e.a, d = e.d, L = e.L; pon(X, 0, a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L); // el primer tramo sale del nudo y no se mueve
          for (i = 0; i < K - 1; i++) junta(X, i * 3, i * 3 + 3, L, i ? .5 : 0); for (i = 0; i < K - 2; i++) junta(X, i * 3, i * 3 + 6, L * 1.9, i ? .5 : 0, 1);
          for (i = 1; i < K; i++) { var q = dentro(X, i * 3), m = (c ? 1 : -1) * A.cu.s, x = q[0], z = q[2]; if (q[1] > A.cu.y && z < A.cu.z) z = A.cu.z; if (m > 0 ? x < -m : x > -m) x -= (x + m) * .06; if (x !== q[0] || z !== q[2]) pon(X, i * 3, x, q[1], z); } // ni atraviesan la vuelta de la cintura ni se cruzan entre ellas
        });
      }
    }
    function asienta(ry, rx) { M = postura(A, ry, rx); E.forEach(function (e) { var p = e.a.map(function (v, i) { return v + e.d[i] * e.L; }); pon(e.X, 0, p[0], p[1], p[2]); for (var i = 1; i < K; i++) { e.X[i * 3] = e.X[0]; e.X[i * 3 + 1] = e.X[1] - e.L * i; e.X[i * 3 + 2] = e.X[2]; } e.O.set(e.X); }); for (var i = 0; i < 260; i++) tick(1 / 120, 7); ult = [ry, rx]; }
    function viste() {
      E.forEach(function (e) { var a = e.a, P = [a.map(function (v, i) { return v - e.d[i] * e.L; }), a], i; for (i = 0; i < K; i++) P.push(dentro(e.X, i * 3)); P.push(P[K + 1].map(function (v, i) { return 2 * v - P[K][i]; })); curva(P, n, e.T); });
      for (var i = 0; i < N; i++) { var z = i * 7, x = Z[z], w = Z[z + 2], a = Z[z + 3], b = Z[z + 4], c = Z[z + 5], Q = E[Z[z + 6]].T, v = Math.max(0, Math.min(n - .001, Z[z + 1])), v0 = v | 0, s = (i + i0) * 6, o = (i + i0) * 12, k; v -= v0; v0 *= 12; for (k = 0; k < 12; k++) F[k] = Q[v0 + k] + (Q[v0 + 12 + k] - Q[v0 + k]) * v; for (k = 0; k < 3; k++) { S[s + k] = (F[k] + F[3 + k * 3] * x + F[5 + k * 3] * w) * 24000; B[o + 8 + k] = (F[3 + k * 3] * a + F[4 + k * 3] * b + F[5 + k * 3] * c) * 120; } }
      gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.bufferSubData(gl.ARRAY_BUFFER, i0 * 12, new Uint8Array(V, i0 * 12, N * 12));
    }
    return { viva: false, asienta: function (ry, rx) { asienta(ry, rx); viste(); }, paso: function (ry, rx, dt) {
      if (!ult || Math.abs(ry - ult[0]) > 1.3 || Math.abs(rx - ult[1]) > 1.3) { asienta(ry, rx); viste(); this.viva = true; return; }
      var k = Math.max(1, Math.ceil(dt * 200)), i, m = 0; for (i = 1; i <= k; i++) { M = postura(A, ult[0] + (ry - ult[0]) * i / k, ult[1] + (rx - ult[1]) * i / k); tick(dt / k, calmo ? 9 : 1.9); } ult = [ry, rx]; E.forEach(function (e) { for (i = 0; i < K * 3; i++) m = Math.max(m, Math.abs(e.X[i] - e.O[i]) * (i < 3 ? 0 : k / dt)); }); if (!(m < 1e3)) { ult = null; m = 1; } this.viva = m > .014; viste();
    } };
  }
  /* un cordón que cuelga de un agujero: lazo, nudo y dos puntas. Cada punto cae y se queda atrás cuando el arma gira (Verlet), y el dibujo del cordón se dobla siguiéndolos.
     En el modelo va recto hacia abajo: el lazo llega a 92, el nudo a 132 y las puntas a 294 y 324 (píxeles de su dibujo, desde el agujero) */
  function cuerda(T, A, V, nv) {
    var e = 1 / A.w, ho = [A.cu.x, A.cu.y, 0], mg = A.cu.m, pa = A.cu.p, lim = A.cu.t, S = new Int16Array(V), B = new Int8Array(V), W = new Uint8Array(V), i0 = nv, i1 = 0, i, LN = 132 * e, SG = [40.5 * e, 48 * e], X = new Float64Array(27), O = new Float64Array(27), ult = null, M = [], n = 24, TB = [new Float32Array((n + 1) * 12), new Float32Array((n + 1) * 12)], off = [0, 0, 0], R0 = new Float32Array(9);
    for (i = 0; i < nv; i++) if ((W[i * 12 + 6] / 13 | 0) === A.cu.g) { if (i < i0) i0 = i; i1 = i + 1; }
    var N = i1 - i0, Z = new Float32Array(N * 8); // de cada punto: a los lados, hacia abajo, de fondo, normal, y qué parte es
    for (i = 0; i < N; i++) { var j = (i + i0) * 6, b = (i + i0) * 12, y = ho[1] - S[j + 1] / 24000; Z.set([S[j] / 24000 - ho[0], y, S[j + 2] / 24000, B[b + 8] / 127, B[b + 9] / 127, B[b + 10] / 127, y > LN ? (S[j] / 24000 < ho[0] ? 1 : 2) : 0, 0], i * 8); }
    function gira(ry, rx) { M = postura(A, ry, rx); }
    function fuera(p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
    function dentro(x, y, z) { return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z]; }
    function tira(a, b, L, wa, min) { var x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (min && d >= L) return; d = (d - L) / d; X[a] += x * d * wa; X[a + 1] += y * d * wa; X[a + 2] += z * d * wa; wa = 1 - wa; X[b] -= x * d * wa; X[b + 1] -= y * d * wa; X[b + 2] -= z * d * wa; }
    function tick(h, roce, choca) {
      var i, k, c, H = fuera([ho[0] + off[0], ho[1] + off[1], off[2]]), am = Math.exp(-roce * h), g = -17 * h * h, D;
      for (i = 0; i < 27; i++) { var v = (X[i] - O[i]) * am; O[i] = X[i]; X[i] += v + (i % 3 === 1 ? g : 0); }
      for (k = 0; k < 6; k++) {
        D = dentro(X[0] - H[0], X[1] - H[1], X[2] - H[2]); var l = Math.hypot(D[0], D[1], D[2]) || 1e-6, z = Math.max(-.5, Math.min(.5, D[2] / l)), t = Math.max(lim[0], Math.min(lim[1], Math.atan2(D[0], -D[1]))), q = Math.sqrt(1 - z * z); D = [Math.sin(t) * q, -Math.cos(t) * q, z]; // el nudo no atraviesa ni el pomo ni el mango
        var P = fuera([D[0] * LN, D[1] * LN, D[2] * LN]); X[0] = H[0] + P[0]; X[1] = H[1] + P[1]; X[2] = H[2] + P[2];
        for (c = 0; c < 2; c++) {
          var a = 3 + c * 12, L = SG[c]; if (!k) { P = fuera([D[0] + (c ? .30 : -.24), D[1], D[2] + (c ? -.12 : .12)]); for (i = 0; i < 3; i++) X[a + i] += (X[i] + P[i] * L - X[a + i]) * .10; } // salen del nudo un poco abiertas
          tira(0, a, L, .1); for (i = 0; i < 3; i++) tira(a + i * 3, a + i * 3 + 3, L, .5); tira(0, a + 3, L * 1.7, .1, 1); for (i = 0; i < 2; i++) tira(a + i * 3, a + i * 3 + 6, L * 1.7, .5, 1);
        }
        for (i = 1; i < 4; i++) tira(3 + i * 3, 15 + i * 3, 12 * e, .5, 1);
        if (choca) for (i = 3; i < 27; i += 3) {
          var p = dentro(X[i], X[i + 1], X[i + 2]), u, w, m; if (pa) { if (p[0] > pa[0] && p[1] > pa[1] && Math.abs(p[2]) < pa[2]) { p = fuera([pa[0], p[1], p[2]]); X[i] = p[0]; X[i + 1] = p[1]; X[i + 2] = p[2]; } continue; }
          u = (p[1] - mg[2]) / (70 * e); w = p[2] / (52 * e); m = Math.sqrt(u * u + w * w); if (p[0] > mg[0] && p[0] < mg[1] && m < 1) { m = 1 / Math.max(m, .05); p = fuera([p[0], mg[2] + u * m * 70 * e, w * m * 52 * e]); X[i] = p[0]; X[i + 1] = p[1]; X[i + 2] = p[2]; }
        }
      }
    }
    function asienta(ry, rx) { gira(ry, rx); var H = fuera([ho[0] + off[0], ho[1] + off[1], off[2]]); for (var i = 0; i < 9; i++) { var L = i ? LN + SG[i > 4 ? 1 : 0] * ((i - 1) % 4 + 1) : LN; X[i * 3] = O[i * 3] = H[0] + (i > 4 ? .01 : 0); X[i * 3 + 1] = O[i * 3 + 1] = H[1] - L; X[i * 3 + 2] = O[i * 3 + 2] = H[2]; } for (i = 0; i < 260; i++) tick(1 / 120, 7, off[0] === 0); ult = [ry, rx]; }
    function viste() {
      var c, i, H = [ho[0] + off[0], ho[1] + off[1], off[2]], Q = [], j, k; for (i = 0; i < 9; i++) { var p = dentro(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]); Q.push([p[0] - H[0], p[1] - H[1], p[2] - H[2]]); } var l = Math.hypot(Q[0][0], Q[0][1], Q[0][2]), d = Q[0].map(function (v) { return v / l; }); dobla(d[0], d[1], d[2], R0, 0); var q = Math.hypot(d[0], d[1]), cz = -d[1] / q, sz = d[0] / q;
      for (c = 0; c < 2; c++) { var P = [d.map(function (v, i) { return Q[0][i] - v * SG[c]; }), Q[0]].concat(Q.slice(1 + c * 4, 5 + c * 4)); P.push(P[5].map(function (v, i) { return 2 * v - P[4][i]; })); curva(P, n, TB[c]); }
      var F = new Float32Array(12); for (i = 0; i < N; i++) {
        var z = i * 8, x = Z[z], y = Z[z + 1], w = Z[z + 2], nx = Z[z + 3], ny = Z[z + 4], nz = Z[z + 5], s = (i + i0) * 6, o = (i + i0) * 12, px, py, pz, mx, my, mz;
        if (Z[z + 6]) { c = Z[z + 6] - 1; var v = Math.min(n - .001, (y - LN) / (SG[c] * 4) * n), v0 = v | 0, K = TB[c]; v -= v0; v0 *= 12; for (k = 0; k < 12; k++) F[k] = K[v0 + k] + (K[v0 + 12 + k] - K[v0 + k]) * v; px = F[0] + F[3] * x + F[5] * w; py = F[1] + F[6] * x + F[8] * w; pz = F[2] + F[9] * x + F[11] * w; mx = F[3] * nx + F[4] * ny + F[5] * nz; my = F[6] * nx + F[7] * ny + F[8] * nz; mz = F[9] * nx + F[10] * ny + F[11] * nz; }
        else { var r = Math.max(0, Math.min(1, y / (92 * e))), r1; r = r * r * (3 - 2 * r); r1 = 1 - r; px = r * (R0[0] * x - R0[1] * y + R0[2] * w) + r1 * (cz * x + sz * y); py = r * (R0[3] * x - R0[4] * y + R0[5] * w) + r1 * (sz * x - cz * y); pz = r * (R0[6] * x - R0[7] * y + R0[8] * w) + r1 * w; mx = r * (R0[0] * nx + R0[1] * ny + R0[2] * nz) + r1 * (cz * nx - sz * ny); my = r * (R0[3] * nx + R0[4] * ny + R0[5] * nz) + r1 * (sz * nx + cz * ny); mz = r * (R0[6] * nx + R0[7] * ny + R0[8] * nz) + r1 * nz; }
        S[s] = (px + ho[0]) * 24000; S[s + 1] = (py + ho[1]) * 24000; S[s + 2] = pz * 24000; B[o + 8] = mx * 126; B[o + 9] = my * 126; B[o + 10] = mz * 126;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.bufferSubData(gl.ARRAY_BUFFER, i0 * 12, new Uint8Array(V, i0 * 12, N * 12));
    }
    return {
      n: N, viva: false, asienta: function (ry, rx) { asienta(ry, rx); viste(); }, // ya parado, como colgaría en esa postura
      paso: function (ry, rx, dt) { // de la postura anterior a esta, a trocitos
        var g = A.cu.g * 3, o1 = [GG[g], GG[g + 1], GG[g + 2]], o0 = off; if (!ult || Math.abs(ry - ult[0]) > 1.3 || Math.abs(rx - ult[1]) > 1.3) { off = [0, 0, 0]; asienta(ry, rx); viste(); this.viva = true; return; }
        var k = Math.max(1, Math.ceil(dt * 240)), i, m = 0; for (i = 1; i <= k; i++) { var t = i / k; gira(ult[0] + (ry - ult[0]) * t, ult[1] + (rx - ult[1]) * t); off = [0, 1, 2].map(function (j) { return o0[j] + (o1[j] - o0[j]) * t; }); tick(dt / k, calmo ? 9 : 1.7, Math.abs(off[0]) < .01); }
        ult = [ry, rx]; for (i = 0; i < 27; i++) m = Math.max(m, Math.abs(X[i] - O[i]) * k / dt); if (!(m < 1e3)) { ult = null; m = 1; } this.viva = m > .012; viste();
      }
    };
  }

  function leToca() { // la peineta sale justo una de cada cinco veces que se amplían las manos, en un puesto al azar de esas cinco
    if (PEINETA !== null) return Math.random() < PEINETA; var q; try { q = JSON.parse(localStorage.getItem('jjmanos')); } catch (e) {} q = q || leToca.q; if (!q || !(q[0] < 4)) q = [-1, Math.random() * 5 | 0]; q = leToca.q = [q[0] + 1, q[1]]; try { localStorage.setItem('jjmanos', JSON.stringify(q)); } catch (e) {} return q[0] === q[1];
  }
  var CRUJE = [[.03, .5], [.3, .8], [.58, 1], [1.5, .3], [2.3, .3], [3.02, 1], [3.3, .8], [3.65, .5]]; // cuándo crujen los huesos mientras se mueve, y cuánto
  var turno = Math.random() * 2 | 0; try { turno = +(localStorage.getItem('jjdedo') || turno); } catch (e) {}
  function toca(L) { return L[turno % L.length]; } // la frase que toca: no se repite la de la última vez
  function visor(caja, id, op) { // un lienzo que se gira: inercia y, al rato, vuelve a su postura
    var RY = ARMAS[id].m || -.42, cv = document.createElement('canvas'), cx = cv.getContext('2d'), raf = 0, prev = 0, ry = RY, rx = RX, vy = 0, vx = 0, mx = 0, my = 0, sx = 0, sy = 0, coge = null, suelta = 0, listo = false, W = 0, H = 0, esc = 1, lento = 0, vivo = true, movido = 0, sucio = true, zo = 1, zq = 1, fx = 0, fy = 0, px = 0, py = 0, dedos = {}, sep = 0, des = 0, dq = 0, ge = null, callar = null;
    cv.setAttribute('aria-hidden', 'true'); caja.appendChild(cv);
    function mide() { var w = cv.clientWidth, h = cv.clientHeight; /* el lienzo sobresale un poco: al girar no se corta */ if (!w || !h) return; var d = Math.min(2, Math.max(1.6, devicePixelRatio || 1)) * esc; d = Math.min(d, (movil ? 900 : 1500) / w); W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H; sucio = true; kick(); }
    function frame(now) {
      raf = 0; if (!vivo || !listo || !gl || !W || document.hidden || !op.activa()) { prev = 0; return; } var dt = prev ? Math.min(.05, (now - prev) / 1000) : .016;
      if (prev && now - prev > 60 && now - prev < 500) { if (++lento > 12 && esc > .55) { esc = .55; lento = 0; mide(); } } else lento = Math.max(0, lento - .2); prev = now; if (des !== dq) des = calmo ? dq : dq > des ? Math.min(1, des + dt / 1.7) : Math.max(0, des - dt / 1.35); sx += (mx - sx) * Math.min(1, dt * 6); sy += (my - sy) * Math.min(1, dt * 6); zo += (zq - zo) * Math.min(1, dt * 9); fx += (px - fx) * Math.min(1, dt * 7); fy += (py - fy) * Math.min(1, dt * 7);
      if (ge) { // gira la mano, enseña el dedo, lo aguanta y lo guarda
        var g = (now - ge.t0) / 1000, en = function (a, b) { return suave((g - a) / (b - a)); }, m = en(0, .85) - en(3.2, 4.1), f = Math.max(0, Math.min(1, (g - .7) / .34));  f = g < .7 ? 0 : g < 1.04 ? 1 - Math.pow(1 - f, 3) * (1 - f * .6) + Math.sin(f * PI) * .07 : 1 - en(3., 3.45);
        if (ge.c < CRUJE.length && g > CRUJE[ge.c][0]) { if (window.JJSonido) JJSonido('cruje', CRUJE[ge.c][1]); ge.c++; }
        if (g > .7 && !ge.s) { ge.s = 1; if (window.JJSonido) { JJSonido('huesos'); JJSonido('tope'); if (JJSonido.voz && ARMAS[id].vz) { var z = toca(ARMAS[id].vz); callar = JJSonido.voz(z[0], z[1], true); turno++; try { localStorage.setItem('jjdedo', turno); } catch (e) {} } } } if (g > 4.15) { ge = null; suelta = now; vy = vx = 0; ry = RY; rx = RX; }
        else { var golpe = g > .7 ? Math.exp(-(g - .7) * 5) * Math.sin((g - .7) * 22) * .10 : 0, vai = m * Math.sin(g * 5.2) * .05; pinta(id, W, H, ge.ry + (RY - ge.ry) * m + PI * m + vai, ge.rx + (.04 - ge.rx) * m + golpe, op.zoom, op.aire, 1 + (zo - 1) * (1 - m), fx, fy, des, { m: m, f: f }); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); if (m < .02 && g > 3.5) { ry = ge.ry; rx = ge.rx; } kick(); return; }
      }
      if (!coge) { var casa = RY + Math.round((ry + vy * .35 - RY) / (2 * PI)) * 2 * PI, k = Math.max(0, Math.min(1, (now - suelta) / 1100)); k *= k; vy += ((casa - ry) * 13 * k - vy * (.9 + 4.6 * k)) * dt; vx += ((RX - rx) * 22 * k - vx * (2 + 5 * k)) * dt; ry += vy * dt; rx = Math.max(-1.35, Math.min(1.35, rx + vx * dt)); }
      var cu = tx[id] && tx[id].c; if (cu) cu.paso(ry + sx * .28, rx + sy * .14, dt); pinta(id, W, H, ry + sx * .28, rx + sy * .14, op.zoom, op.aire, zo, fx, fy, des); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); sucio = false;
      if (des !== dq || coge || (cu && cu.viva) || now - suelta < 1300 || Math.abs(vy) + Math.abs(vx) > .004 || Math.abs(mx - sx) + Math.abs(my - sy) > .004 || Math.abs(zq - zo) + (zo > 1.01 ? Math.abs(px - fx) + Math.abs(py - fy) : 0) > .003) kick(); else prev = 0; // quieta, no gasta nada
    }
    function kick() { if (!raf && vivo) raf = requestAnimationFrame(frame); }
    caja.addEventListener('pointerdown', function (e) { if (e.button || ge) return; coge = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; movido = 0; vy = vx = 0; if (e.pointerType === 'mouse') e.preventDefault(); caja.classList.add('coge'); kick(); });
    function mueve(e) {
      if (!coge || e.pointerId !== coge.id) return; var now = performance.now(), dt = Math.max(.004, (now - coge.t) / 1000), K = 3.6 / caja.clientWidth, dx = (e.clientX - coge.x) * K, dy = op.libre || e.pointerType === 'mouse' ? (e.clientY - coge.y) * K : 0;
      movido += Math.abs(e.clientX - coge.x) + Math.abs(e.clientY - coge.y); ry += dx; rx = Math.max(-1.35, Math.min(1.35, rx + dy)); vy += (Math.max(-14, Math.min(14, dx / dt)) - vy) * .4; vx += (Math.max(-6, Math.min(6, dy / dt)) - vx) * .4; coge.x = e.clientX; coge.y = e.clientY; coge.t = now;
    }
    function deja(e) { if (!coge || e.pointerId !== coge.id) return; if (performance.now() - coge.t > 90) vy = vx = 0; coge = null; suelta = performance.now(); caja.classList.remove('coge'); kick(); }
    function pasa(e) { if (e.pointerType !== 'mouse' || !op.activa()) return; mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; if (listo) kick(); } function gira(e) { if (!op.activa()) return; mx = e.detail.x; my = -e.detail.y; if (listo && Math.abs(mx - sx) + Math.abs(my - sy) > .01) kick(); }
    if (op.libre) { // en grande, la rueda o dos dedos acercan
      var apunta = function (x, y) { var b = caja.getBoundingClientRect(); px = Math.max(-.8, Math.min(.8, (x - b.left) / b.width * 2 - 1)); py = Math.max(-.5, Math.min(.5, (y - b.top) / b.height * 2 - 1)); };
      caja.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !coge) { apunta(e.clientX, e.clientY); kick(); } }, { passive: true });
      caja.addEventListener('wheel', function (e) { e.preventDefault(); zq = Math.max(1, Math.min(3.2, zq * Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)))); kick(); }, { passive: false });
      var mide2 = function () { var k = Object.keys(dedos); return k.length === 2 ? Math.hypot(dedos[k[0]].x - dedos[k[1]].x, dedos[k[0]].y - dedos[k[1]].y) : 0; }, quita2 = function (e) { delete dedos[e.pointerId]; sep = 0; };
      caja.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') return; dedos[e.pointerId] = { x: e.clientX, y: e.clientY }; sep = mide2(); if (sep) { var k = Object.keys(dedos); if (zq < 1.1) apunta((dedos[k[0]].x + dedos[k[1]].x) / 2, (dedos[k[0]].y + dedos[k[1]].y) / 2); coge = null; vy = vx = 0; } });
      caja.addEventListener('pointermove', function (e) { if (!dedos[e.pointerId]) return; dedos[e.pointerId] = { x: e.clientX, y: e.clientY }; var d = mide2(); if (d && sep) { zq = Math.max(1, Math.min(3.2, zq * d / sep)); sep = d; suelta = performance.now(); kick(); } }, { passive: true });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { caja.addEventListener(n, quita2); });
    }
    addEventListener('pointermove', mueve, { passive: true }); addEventListener('pointerup', deja); addEventListener('pointercancel', deja); addEventListener('pointermove', pasa, { passive: true }); addEventListener('jjmueve', gira); var ro = window.ResizeObserver ? new ResizeObserver(mide) : null; if (ro) ro.observe(caja); else addEventListener('resize', mide);
    return {
      entra: function () { if (!vivo) return; var quita = !listo && window.JJCarga ? JJCarga(caja, op.carga) : null; pide(id, function (mal) { if (quita) quita(); if (!vivo) return; if (mal) { if (op.mal) op.mal(); return; } listo = true; if (op.lista) op.lista(); mide(); if (!calmo) { ry = RY - 2.2; vy = 5.5; suelta = performance.now() - 300; } kick(); }); }, // al aparecer llega girando
      peineta: function (t) { if (ge || coge || des || dq || !listo || Math.abs(vy) > .3) return false; ge = { c: 0, t0: performance.now() - (t || 0), ry: ry - Math.round((ry - RY) / (2 * PI)) * 2 * PI, rx: rx }; kick(); return true; }, ocupada: function () { return !!ge; },
      desmonta: function (si, ya) { dq = si ? 1 : 0; if (ya) des = dq; zq = 1; kick(); }, gira: function (a, b) { vy += a; vx += b; suelta = performance.now(); kick(); }, kick: kick, clic: function () { return movido < 8; }, pon: function (a, b) { ry = a; rx = b; vy = vx = 0; suelta = performance.now() + 1e9; sx = sy = mx = my = 0; if (tx[id] && tx[id].c) tx[id].c.asienta(ry, rx); pinta(id, W, H, ry, rx, op.zoom, op.aire, zo, fx, fy, des); cx.clearRect(0, 0, W, H); cx.drawImage(gc, 0, 0); return cv; },
      fuera: function () { vivo = false; if (callar) callar(); cancelAnimationFrame(raf); if (ro) ro.disconnect(); else removeEventListener('resize', mide); removeEventListener('pointermove', mueve); removeEventListener('pointerup', deja); removeEventListener('pointercancel', deja); removeEventListener('pointermove', pasa); removeEventListener('jjmueve', gira); cv.remove(); }
    };
  }

  /* ---- dónde se vende (enlaces de Malpa): botón abajo a la derecha del arma ---- */
  var TIENDA = {
    jj: 'https://adeportes.es/revolveres-airsoft/563-revolver-dan-wesson-8-asg.html',
    emilio: 'https://adeportes.es/fusiles-asalto-airsoft/989-623-m4-sr-16-cm515-cyma.html#/29-color-tan',
    kaia: 'https://adeportes.es/fusiles-asalto-airsoft/1436-1281-m4-ronin-saigo-defense.html#/28-color-negro/301-bateria_y_cargador_de_bateria-no'
  };
  function tienda(id) { if (!TIENDA[id]) return null; var a = document.createElement('a'); a.className = 'ar-w'; a.href = TIENDA[id]; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = '<img src="img/adeportes.webp?v=1" alt=""><span>Ver en adeportes</span>'; a.setAttribute('aria-label', 'Ver ' + ARMAS[id].n + ' en adeportes. Se abre en otra pestaña'); return a; }

  /* ---- ampliada, a toda la pantalla ---- */
  var D = null, dv = null, foco = null, PEINETA = null; // una de cada cinco veces que se miran las manos de Meregildo en grande, una sola por vez
  function amplia(id, chica) {
    if (D) return; var A = ARMAS[id]; foco = document.activeElement; D = document.createElement('div'); D.className = 'ar-g'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-label', A.n);
    D.innerHTML = '<div class="ar-v" tabindex="0" aria-label="Gira el arma con las flechas"></div><button class="ar-b" type="button" hidden>Desmontar</button><div class="ar-t"><h3></h3><p class="ar-d"></p><div class="ar-p"></div></div><button class="ar-x" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>';
    D.querySelector('h3').textContent = A.n; D.querySelector('.ar-d').textContent = A.d; if (A.t) { D.classList.add('con'); A.t.forEach(function (x) { var q = document.createElement('p'); q.textContent = x; D.querySelector('.ar-p').appendChild(q); }); } document.body.appendChild(D); document.documentElement.classList.add('ar-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true); if (window.JJSonido) JJSonido('sala');
    var W = tienda(id); if (W) D.insertBefore(W, D.querySelector('.ar-t'));
    dv = visor(D.querySelector('.ar-v'), id, { zoom: 1.08, aire: 1.16, libre: true, carga: '84px', activa: function () { return !!D; }, mal: cierra, lista: function () { if (!D) return; D.querySelector('.ar-b').hidden = !!A.uno; if (A.q && !calmo && leToca()) { if (A.vz && window.JJSonido && JJSonido.voz) JJSonido.voz(toca(A.vz)[0]); /* que ya esté cargada */ setTimeout(function prueba() { if (D === mio && !dv.peineta()) setTimeout(prueba, 1500); }, 3000 + Math.random() * 4000); } } }); var mio = D; dv.entra(); requestAnimationFrame(function () { if (D) D.classList.add('on'); });
    var B = D.querySelector('.ar-b'), suelto = false; B.addEventListener('click', function () { if (dv.ocupada()) return; suelto = !suelto; dv.desmonta(suelto); B.textContent = suelto ? 'Volver a montar' : 'Desmontar'; if (window.JJSonido) { JJSonido(suelto ? 'gira' : 'hierro'); clearTimeout(B.t); if (!suelto && !calmo) B.t = setTimeout(function () { if (D) JJSonido('tope'); }, 1150); } });
    D.querySelector('.ar-x').addEventListener('click', cierra); D.querySelector('.ar-x').focus({ preventScroll: true }); addEventListener('keydown', tecla, true); D.vuelve = chica;
  }
  function cierra() { if (!D) return; var d = D, c = d.vuelve; D = null; dv.fuera(); dv = null; removeEventListener('keydown', tecla, true); d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); document.documentElement.classList.remove('ar-ab'); if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (foco && foco.focus) foco.focus({ preventScroll: true }); if (c) c.kick(); }
  function tecla(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(); return; } var m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); dv.gira(m[0], m[1]); return; }
    if (e.key === 'Tab') { e.preventDefault(); var L = [D.querySelector('.ar-x'), D.querySelector('.ar-v'), D.querySelector('.ar-b'), D.querySelector('.ar-w')].filter(function (x) { return x && !x.hidden; }); L[(L.indexOf(document.activeElement) + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); }
  }

  /* ---- en la tarjeta de un aliado (data-arma) ---- */
  if (window.IntersectionObserver) document.querySelectorAll('[data-arma]').forEach(function (c) {
    var id = c.dataset.arma, A = ARMAS[id], ve = false; c.setAttribute('aria-label', 'Su arma: ' + A.n + ', ' + A.d + '. Ampliar'); c.innerHTML = '<span class="ar-c"></span><span class="ar-n"><b></b><small></small></span>'; c.querySelector('b').textContent = A.n; c.querySelector('small').textContent = A.d;
    var v = visor(c.querySelector('.ar-c'), id, { zoom: 1.12, aire: 1.12, carga: '46px', activa: function () { return ve && !D; }, mal: function () { c.disabled = true; c.querySelector('.ar-c').innerHTML = '<img src="img/va-' + id + '-i.webp?v=3" alt="">'; } }); // sin 3D, su imagen fija
    c.addEventListener('click', function (e) { if (e.detail && !v.clic()) return; amplia(id, v); });
    new IntersectionObserver(function (e) { var d = e[e.length - 1].isIntersecting; if (d && !ve) { ve = true; v.entra(); } else if (!d) ve = false; }, { rootMargin: '-6% 0px' }).observe(c);
  });

  /* ---- en la ficha de cada personaje ---- */
  var sec = document.getElementById('personajes'), cerca = false; if (!sec || !window.IntersectionObserver) return;
  var F = Object.keys(ARMAS).map(function (id) {
    var sf = document.getElementById('sf-' + id), r = sf && sf.querySelector('.sf-r'); if (!r) return null; var A = ARMAS[id], c = document.createElement('button'); c.type = 'button'; c.className = 'sf-arma'; c.setAttribute('aria-label', 'Su arma: ' + A.n + ', ' + A.d + '. Ampliar');
    c.innerHTML = '<span class="ar-c"></span><span class="ar-n"><b></b><small></small></span>'; c.querySelector('b').textContent = A.n; c.querySelector('small').textContent = A.d; var w = tienda(id); if (w) { var q = document.createElement('div'); q.className = 'ar-q'; q.appendChild(c); q.appendChild(w); r.insertBefore(q, r.firstChild); } else r.insertBefore(c, r.firstChild);
    var f = { id: id, sf: sf, c: c, dentro: false }; f.v = visor(c.querySelector('.ar-c'), id, { zoom: 1.17, carga: '46px', activa: function () { return f.dentro && !D; }, mal: function () { c.hidden = true; } }); c.addEventListener('click', function (e) { if (e.detail && !f.v.clic()) return; amplia(id, f.v); }); return f;
  }).filter(Boolean);
  function mira() { F.forEach(function (f) { var d = cerca && !f.sf.hidden && f.c.offsetWidth > 0; if (d && !f.dentro) { f.dentro = true; f.v.entra(); } else if (!d) f.dentro = false; }); }
  new IntersectionObserver(function (e) { cerca = e[e.length - 1].isIntersecting; mira(); }, { rootMargin: '-10% 0px' }).observe(sec);
  F.forEach(function (f) { new MutationObserver(mira).observe(f.sf, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); });
  window.JJArmas = { F: F, suerte: function (x) { PEINETA = x; }, ahora: function (t) { return dv && dv.peineta(t); }, amplia: amplia, cierra: cierra, prueba: function (id, z) { var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:660px;height:400px;z-index:999'; document.body.appendChild(d); var v = visor(d, id, { zoom: z || 1.17, aire: z && .01, carga: '46px', activa: function () { return true; } }); v.entra(); return v; } }; // prueba: para las capturas de comprobación
})();
