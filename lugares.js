/* La vida de los lugares de La banda (detrás de cada personaje): faros y niebla, polvo bajo la lámpara, chispas, hojas,
   velas, pantallas... Un solo lienzo pequeño, 30 veces por segundo y solo con la sección a la vista.
   Las medidas van en los píxeles de la imagen original del lugar (1600 × 900). El vaivén de lo que cuelga va por CSS (.sc). */
(function () {
  'use strict';
  var sec = document.getElementById('personajes'); if (!sec) return;
  var caja = sec.querySelector('.lu-v'), sbs = sec.querySelectorAll('.sb'); if (!caja) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var IDS = ['jj', 'tomas', 'emilio', 'shima', 'kaia', 'mere', 'yen'], movil = matchMedia('(max-width: 900px)'), T2 = Math.PI * 2;
  var cv = document.createElement('canvas'), c = cv.getContext('2d'); if (!c) return; cv.className = 'lu-c'; caja.appendChild(cv);
  var K = 1, X0 = 0, AN = 1600;
  function mide() { var m = movil.matches; AN = m ? 810 : 1600; X0 = m ? 395 : 0; K = m ? .4 : .42; cv.width = Math.round(AN * K); cv.height = Math.round(900 * K); }
  mide(); if (movil.addEventListener) movil.addEventListener('change', mide);
  function az(a, b) { return a + Math.random() * (b - a); }
  function lienzo(w, h) { var o = document.createElement('canvas'); o.width = w; o.height = h; return o; }
  // brillo redondo y suave, ya pintado
  var luz = lienzo(128, 128), lg = luz.getContext('2d'), gr = lg.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, .95], [.12, .62], [.3, .25], [.6, .07], [1, 0]].forEach(function (p) { gr.addColorStop(p[0], 'rgba(170,240,224,' + p[1] + ')'); }); lg.fillStyle = gr; lg.fillRect(0, 0, 128, 128);
  var som = lienzo(32, 32), sg = som.getContext('2d'); gr = sg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(5,26,25,.92)'); gr.addColorStop(.5, 'rgba(5,26,25,.75)'); gr.addColorStop(1, 'rgba(5,26,25,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 32, 32); // apaga un piloto
  // haz de luz en cono, con los bordes difuminados
  var haz = lienzo(128, 128), hg = haz.getContext('2d'), hd = hg.createImageData(128, 128);
  for (var hy = 0; hy < 128; hy++) for (var hx = 0; hx < 128; hx++) { var hk = Math.max(0, 1 - Math.abs(hx - 63.5) / (14 + 50 * hy / 127)), hi = (hy * 128 + hx) * 4; hk = hk * hk * (3 - 2 * hk); hd.data[hi] = 150; hd.data[hi + 1] = 235; hd.data[hi + 2] = 218; hd.data[hi + 3] = 255 * hk * Math.min(1, hy / 14) * Math.pow(1 - hy / 127, 1.1); }
  hg.putImageData(hd, 0, 0);
  /* El color de cada mundo: luz, haz, niebla y sombra */
  var COL = { jj: ['255,214,196', '255,176,170', '196,92,150', '14,6,24'], tomas: ['255,226,176', '255,214,150', '86,160,150', '5,22,24'], emilio: ['255,206,130', '255,190,110', '206,122,52', '22,11,4'], shima: ['255,178,110', '255,150,90', '206,72,52', '22,6,6'],
    kaia: ['222,206,255', '196,176,255', '118,96,206', '9,7,26'], mere: ['226,244,150', '206,230,130', '122,166,72', '6,16,8'], yen: ['150,226,255', '120,206,255', '52,130,214', '4,12,38'] };
  function tinte(o, col) { var g = o.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(' + col + ')'; g.fillRect(0, 0, o.width, o.height); g.restore(); }
  function mundo(id) { var q = COL[id]; tinte(luz, q[0]); tinte(haz, q[1]); tinte(nie, q[2]); tinte(som, q[3]); } // las formas son las mismas, solo cambian de color
  function cono(x, y, w, h, a) { c.globalAlpha = a; c.drawImage(haz, x - w / 2, y, w, h); c.globalAlpha = 1; }
  // niebla que se repite sin costura
  var nie = lienzo(512, 256), ng = nie.getContext('2d');
  for (var i = 0; i < 46; i++) { var r = az(34, 92), x = az(0, 512), y = az(70, 190); [-512, 0, 512].forEach(function (d) { var g = ng.createRadialGradient(x + d, y, 0, x + d, y, r); g.addColorStop(0, 'rgba(92,196,178,.13)'); g.addColorStop(1, 'rgba(92,196,178,0)'); ng.fillStyle = g; ng.fillRect(x + d - r, y - r, r * 2, r * 2); }); }
  function brillo(x, y, r, a) { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(luz, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  function niebla(t, y, h, v, a) { var w = h * 2.6, d = ((t * v) % w + w) % w; c.globalAlpha = a * .62; w = Math.round(w * K); d = Math.round((d - X0) * K); var al = Math.round(h * K); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (var q = d - w * 2; q < cv.width; q += w) if (q + w > 0) c.drawImage(nie, q, Math.round(y * K), w, al); c.restore(); c.globalAlpha = 1; }
  function onda(t, s, f) { return .5 + .27 * Math.sin(t * f + s) + .23 * Math.sin(t * f * 1.73 + s * 2.1); } // sube y baja sin repetirse a la vista
  function llama(t, s) { return .78 + .14 * Math.sin(t * 5.1 + s) + .08 * Math.sin(t * 8.3 + s * 3); }
  // motas: polvo que flota dentro de una zona
  function motas(n, x0, x1, y0, y1, vx, vy) { var L = []; for (var i = 0; i < n; i++) L.push({ x: az(x0, x1), y: az(y0, y1), z: az(.5, 1.5), f: az(0, 6) }); return function (t, dt, al) { L.forEach(function (m) { m.x += (vx + 9 * Math.sin(t * .5 + m.f)) * m.z * dt; m.y += (vy + 6 * Math.cos(t * .37 + m.f)) * m.z * dt; if (m.x < x0) m.x = x1; if (m.x > x1) m.x = x0; if (m.y < y0) m.y = y1; if (m.y > y1) m.y = y0; brillo(m.x, m.y, 7 * m.z, al(m) * (.45 + .4 * Math.sin(t * .9 + m.f))); }); }; }

  var L = {
    jj: function () {
      var F = [[536, 522, 1], [1066, 522, 1], [616, 523, .7], [981, 523, .7], [626, 386, .8], [738, 386, .6], [848, 386, .6], [958, 386, .8]], C = [], po = motas(26, 330, 1270, 250, 780, 26, -4), i;
      for (i = 0; i < 34; i++) C.push([az(80, 520), az(338, 428), az(0, 6), az(.5, 1.4)]);
      return function (t, dt) {
        niebla(t, 330, 430, 20, .55); niebla(t + 40, 470, 380, -31, .5);
        var m = 1 + .05 * Math.sin(t * 6.5); // el motor al ralentí
        F.forEach(function (f, i) { var a = f[2] * (.34 + .24 * onda(t, i * 1.3, .8)) * m; brillo(f[0], f[1], 150, a); brillo(f[0], f[1], 330, a * .42); });
        C.forEach(function (q) { brillo(q[0], q[1], 8, .5 * onda(t * q[3], q[2], 1.6)); });
        po(t, dt, function (p) { return p.y > 300 ? .55 : .3; });
      };
    },
    tomas: function () {
      var po = motas(34, 830, 1230, 380, 760, -5, -7), V = [], i; for (i = 0; i < 9; i++) V.push(i / 9);
      return function (t, dt) {
        var a = .5 + .5 * onda(t, 1, .7); brillo(1098, 392, 120, .55 * a); // la lámpara, con su cono de luz
        cono(1085, 372, 520, 400, .34 * a);
        po(t, dt, function (m) { return .75 * Math.max(0, 1 - Math.abs(m.x - 1080) / 210); });
        V.forEach(function (v, i) { var k = (v + t * .16) % 1; brillo(1216 + 20 * Math.sin(k * 5 + t * .6 + i), 700 - k * 170, 16 + k * 42, .26 * Math.sin(k * Math.PI)); }); // el café, que humea
        niebla(t, 60, 420, 9, .22);
      };
    },
    emilio: function () {
      var S = [], sal = 0, fu = 0, lu = 0;
      function sopla(x, n) { while (n-- > 0 && S.length < 150) { var a = az(-2.7, -.4), v = Math.abs(az(20, 330)); S.push({ x: x + az(-5, 5), y: az(-8, 12), vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v * .35 + 60, v: 0, d: az(1, 2.1), b: 0 }); } }
      return function (t, dt) {
        sal -= dt; if (sal < 0) { fu = fu ? 0 : 1; sal = fu ? az(1.8, 3.6) : az(.9, 2.2); } // corta un rato y para otro
        lu += ((fu ? 1 : .08) - lu) * Math.min(1, dt * 4); sopla(470, fu ? 90 * dt + Math.random() : Math.random() * .5); if (fu && Math.random() < .3) sopla(1085, 1);
        niebla(t, 20, 520, 14, .5); niebla(t + 30, 330, 420, -20, .34);
        brillo(470, 0, 420, lu * (.42 + .1 * Math.sin(t * 5))); brillo(470, 0, 110, lu * .9);
        c.lineCap = 'round';
        S = S.filter(function (s) {
          s.v += dt; if (s.v > s.d) return false; s.vy += 880 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > 716 && !s.b && Math.abs(s.x - 800) < 760) { s.b = 1; s.y = 716; s.vy *= -.28; s.vx *= .7; s.d = Math.min(s.d, s.v + .55); }
          var k = 1 - s.v / s.d; c.globalAlpha = Math.min(1, k * 1.5); c.strokeStyle = k > .55 ? '#fff1cf' : '#ffab45'; c.lineWidth = 1.2 + 2.2 * k; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * .035, s.y - s.vy * .035); c.stroke(); return true;
        }); c.globalAlpha = 1;
      };
    },
    shima: function () {
      var F = [[420, 653, 1], [1325, 646, 1], [661, 656, .6], [1040, 658, .6]], H = [], lz = motas(12, 300, 1300, 380, 800, 8, -3), i; for (i = 0; i < 26; i++) H.push({ x: az(0, 1700), y: az(-60, 900), s: az(.6, 1.5), f: az(0, 6), g: az(.7, 1.6) });
      return function (t, dt) {
        niebla(t, 330, 480, 17, .62); niebla(t + 50, 520, 360, -25, .55);
        F.forEach(function (f, i) { var a = llama(t * .8, i * 2.2); brillo(f[0], f[1], 170 * f[2] + 30, .5 * a); brillo(f[0], f[1], 60, .35 * a); });
        lz(t, dt, function () { return .85; });
        H.forEach(function (h) { // hojas de bambú que caen girando
          var w = 26 * Math.sin(t * h.g + h.f); h.y += (38 + 14 * Math.sin(t * h.g * 1.3 + h.f)) * h.s * dt; h.x += (w - 20) * h.s * dt; if (h.y > 920) { h.y = -30; h.x = az(100, 1700); } if (h.x < -40) h.x = 1640;
          c.save(); c.translate(h.x, h.y); c.rotate(.6 + Math.sin(t * h.g + h.f) * 1.1); c.scale(h.s, h.s * (.25 + .75 * Math.abs(Math.cos(t * h.g * .9 + h.f)))); c.fillStyle = 'rgba(255,150,84,.66)'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, -5, 17, 0); c.quadraticCurveTo(0, 5, -17, 0); c.fill(); c.restore();
        });
      };
    },
    kaia: function () {
      var po = motas(34, 300, 1300, 160, 800, 10, 5);
      return function (t, dt) {
        niebla(t, 150, 430, 16, .55); niebla(t + 30, 430, 420, -22, .42); // el humo de los disparos
        [[800, 165, 520, 0], [800, 282, 380, 2], [800, 340, 260, 4]].forEach(function (l) { c.save(); c.translate(l[0], l[1]); c.scale(1, .2); brillo(0, 0, l[2], .30 + .24 * onda(t, l[3], .9)); c.restore(); });
        po(t, dt, function () { return .5; });
      };
    },
    mere: function () {
      var po = motas(48, 760, 1290, 300, 860, -7, 6), paso = az(5, 9), hueco = function () { c.beginPath(); c.moveTo(1005, 362); c.lineTo(1082, 362); c.lineTo(1107, 553); c.lineTo(980, 553); }, VE = [[1341, 582], [1326, 598], [1347, 593]];
      return function (t, dt) {
        niebla(t, 480, 400, 11, .4);
        var W = [980, 362, 127, 191], a = .55 + .45 * onda(t, 0, .45); // las nubes tapan y destapan la luna
        c.fillStyle = 'rgba(8,18,8,' + .42 * (1 - a) + ')'; hueco(); c.fill(); brillo(W[0] + 64, W[1] + 96, 340, .34 * a);
        paso -= dt; if (paso < 0) { // algo cruza por detrás de la ventana
          var k = -paso / 4.2; if (k > 1) paso = az(11, 19); else { c.save(); hueco(); c.clip(); c.fillStyle = 'rgba(5,10,5,.82)'; var x = W[0] - 60 + (W[2] + 120) * k, y = W[1] + 82 + 3 * Math.sin(k * 26); c.beginPath(); c.ellipse(x, y, 24, 30, 0, 0, T2); c.fill(); c.beginPath(); c.ellipse(x, y + 98, 50, 76, 0, 0, T2); c.fill(); c.restore(); }
        }
        cono(1040, 350, 620, 540, .26 * a);
        po(t, dt, function () { return .7; }); VE.forEach(function (v, i) { var f = llama(t * 1.2, i * 2); brillo(v[0], v[1], 90, .6 * f); brillo(v[0], v[1], 22, .7 * f); });
      };
    },
    yen: function () {
      var Q = [717,456,11,1436,574,8,518,529,4,568,710,3,293,529,5,509,454,3,231,275,5,250,897,5,630,256,4,1365,432,3,526,868,4,1532,522,3,472,509,5,1486,652,3,183,325,6,1590,528,4,508,848,4,1424,580,3,1514,834,4,499,338,3,597,870,4,816,610,5,359,499,4,1540,480,3,1532,480,4,748,360,9,560,443,5,635,420,3,1580,759,4,528,528,3,1468,579,4,1525,480,3,7,443,7,1598,227,3,4,845,7,1479,368,3,272,735,5,641,479,3,647,371,3,26,68,6,1589,259,3,591,326,4,1487,817,4,1537,853,4,798,604,3,1584,671,6,600,258,4,1518,568,4,291,821,6,489,187,4,1518,641,3,251,784,6,291,768,6,404,610,4,1314,565,6,794,693,3,1540,675,3,1591,883,4,272,776,6,181,767,5,577,264,3,1516,895,5,591,601,4,1397,586,7,1314,728,10,1424,592,3,1424,509,3,274,340,5,1585,761,4,1396,574,7,519,379,4,1434,787,3,646,557,3,680,830,3,690,506,7,509,340,4,274,286,5,1422,569,11,641,421,3,1385,791,3,652,268,3,780,507,5,1335,338,8,1425,543,5,622,660,3,1533,671,3,695,288,3,578,248,3,403,860,6,780,542,3,1358,485,3,1365,513,3,475,871,4,1439,791,3,560,714,3,1437,291,4,757,496,4,584,267,4,1396,767,3,1537,634,3,1518,794,3,628,657,3,488,335,3,724,781,3,430,844,5,499,376,3,432,495,5,1439,818,3,590,698,4,1525,644,3,774,701,7,1532,571,3,45,75,4,1554,866,3,228,851,5,1487,757,3,1431,294,5,1312,512,5,519,202,4,229,793,6,575,706,3,498,454,3,1471,465,3,780,335,4,689,738,3,831,684,8,674,415,6,598,599,4,651,752,4,1550,863,4,1589,231,4,671,578,3,677,520,12,567,846,3,1386,652,4,794,640,5,1462,623,5,1356,679,3,182,416,6,1331,626,3,714,529,3,676,279,3,513,844,4,376,380,4,1431,544,5,1420,801,3,1589,417,3,681,507,8,1532,439,3,688,519,5,523,837,4,1518,665,4,1424,457,3,206,536,5,1525,629,4,509,378,3,714,429,3,724,804,3,469,875,4,271,886,5,724,606,7,690,331,3,683,805,5,359,717,4,1477,465,3,529,207,3,1312,663,6,508,530,3,623,562,3,671,631,3], P = [], i, B = [], N = [], O = [], paso = 0, X = 944, Y = 294, W = 113.6, H = 71.5;
      for (i = 0; i < Q.length; i += 3) P.push([Q[i], Q[i + 1], Q[i + 2] * .7 + 2, az(0, 9), az(.35, 1.5), Math.random() < .3]);
      for (i = 0; i < 16; i++) { B.push(az(.2, .9)); } for (i = 0; i < 40; i++) O.push(.5); for (i = 0; i < 12; i++) N.push([az(0, .3), az(.2, .9)]);
      function marco(cx, cy) { c.save(); c.translate(X + cx * W, Y + cy * H); c.beginPath(); c.rect(3, 3, W - 7, H - 7); c.clip(); c.fillStyle = 'rgb(5,20,56)'; c.fillRect(0, 0, W, H); }
      return function (t, dt) {
        P.forEach(function (p) { var k = Math.sin(t * p[4] * 2 + p[3]); if (p[5] ? k > .1 : k > .72) c.drawImage(som, p[0] - p[2] - 3, p[1] - p[2] - 3, p[2] * 2 + 6, p[2] * 2 + 6); else if (k < -.6) brillo(p[0], p[1], 13, .5); });
        paso += dt; if (paso > .22) { paso = 0; N.shift(); N.push([Math.random() < .5 ? .06 : az(.06, .3), az(.2, .92)]); O.shift(); O.push(Math.max(.1, Math.min(.9, O[O.length - 1] + az(-.22, .22)))); }
        var i;
        for (var j = 0; j < 4; j++) for (var q = 0; q < 2; q++) {
          var k = (j + q * 2) % 4; marco(q, j); c.fillStyle = c.strokeStyle = '#8fdcff';
          if (k === 0) for (i = 0; i < 12; i++) { c.globalAlpha = i === 11 ? 1 : .5; c.fillRect(6 + N[i][0] * W, 7 + i * 5, (N[i][1] - N[i][0]) * W * .8, 2.4); } // código que sube
          else if (k === 1) for (i = 0; i < 16; i++) { var h = (B[i] * .5 + .5 * onda(t, i * 1.7, 1.3)) * (H - 18); c.globalAlpha = .5 + .5 * B[i]; c.fillRect(7 + i * 6.3, H - 8 - h, 4.2, h); }
          else if (k === 2) { c.lineWidth = 1.8; c.beginPath(); O.forEach(function (o, i) { c.lineTo(5 + i * 2.6, 8 + o * (H - 18)); }); c.stroke(); c.globalAlpha = .4; c.beginPath(); O.forEach(function (o, i) { c.lineTo(5 + i * 2.6, 8 + (1 - O[39 - i]) * (H - 18)); }); c.stroke(); }
          else { c.lineWidth = 1.2; c.globalAlpha = .45; [12, 22, 31].forEach(function (r) { c.beginPath(); c.arc(W / 2, H / 2, r, 0, T2); c.stroke(); }); c.globalAlpha = .5; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, 31, t * 1.1, t * 1.1 + .7); c.fill(); for (i = 0; i < 5; i++) { var an = i * 1.3, d = ((t * 1.1 + .7 - an) % T2 + T2) % T2; c.globalAlpha = Math.max(0, 1 - d / 5); c.fillRect(W / 2 + Math.cos(an) * (9 + i * 4) - 2, H / 2 + Math.sin(an) * (9 + i * 4) - 2, 4, 4); } } // radar
          c.restore(); c.globalAlpha = 1;
        }
        brillo(1055, 440, 330, .16 + .10 * onda(t, 0, 1.1)); niebla(t, 560, 330, 14, .30);
      };
    }
  };

  var viva = {}, cerca = false, raf = 0, ant = 0, t0 = 0, cual = -1;
  function elegido() { for (var i = 0; i < sbs.length; i++) if (sbs[i].classList.contains('on')) return i; return 0; }
  function paso(now) {
    raf = 0; if (!cerca || document.hidden) return; raf = requestAnimationFrame(paso);
    var i = elegido(); if (now - ant < (movil.matches ? 40 : 31) && i === cual) return;
    var dt = Math.min(.06, (now - ant) / 1000); ant = now; t0 += dt; if (i !== cual) mundo(IDS[i]); cual = i;
    if (sec.classList.contains('lejos')) return;
    var id = IDS[i]; if (!viva[id]) { viva[id] = L[id](); for (var k = 0; k < 40; k++) { c.setTransform(1, 0, 0, 1, 0, 0); viva[id](t0 += .05, .05); } } // arranca ya en marcha
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(K, 0, 0, K, -X0 * K, 0); viva[id](t0, dt);
  }
  function mira() { sec.classList.toggle('vivo', cerca && !document.hidden); if (cerca && !document.hidden && !raf) raf = requestAnimationFrame(paso); }
  document.addEventListener('visibilitychange', mira);
  new IntersectionObserver(function (e) { cerca = e[e.length - 1].isIntersecting; mira(); }).observe(sec.querySelector('.sel-art').parentNode === sec ? sec : sec.querySelector('.sel-art').parentNode);
})();
