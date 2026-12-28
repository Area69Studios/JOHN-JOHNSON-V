/* Dos juegos de La banda, en una ventana a pantalla completa:
   · Duelo contra John: tres asaltos de reflejos. Él tarda cada vez menos (JOHN, en ms). Se abre desde su ficha.
   · ¿Quién eres de Costa Sur?: cinco preguntas (PREG) y sale tu personaje, en 3D. Se abre desde La banda y desde el cierre.
   Los dos acaban en una imagen vertical para compartir, hecha en el propio navegador: no se envía nada a ningún sitio. */
(function () {
  var sec = document.getElementById('personajes'); if (!sec) return;
  var root = document.documentElement, movil = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IDS = ['jj', 'tomas', 'emilio', 'shima', 'kaia', 'mere', 'yen'], VER = { jj: 3, tomas: 4, yen: 3 }, NOM = ['John Johnson', 'Tomás Carreta', 'Emilio Shuang-Ye', 'Shima Asuka', 'Kaia Vuković', 'Meregildo Smith', 'Yen Tsai'];
  var fija = function (id) { return 'img/p3-' + id + '.webp?v=' + (VER[id] || 2); };
  function suena(n, i) { if (window.JJSonido) JJSonido(n, i); }
  function crea(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }

  /* ---------- la ventana ---------- */
  var A = null;
  function abre(clase, titulo) {
    if (A) A.cierra(); var antes = document.activeElement, d = crea('div', 'jg ' + clase, '<div class="jg-es" aria-hidden="true"><img class="jg-an" src="img/anillo.webp?v=1" alt=""><div class="jg-pj"><canvas></canvas></div></div><div class="jg-tx"></div><button type="button" class="mg-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', titulo); document.body.appendChild(d); root.classList.add('mg-ab'); void d.offsetWidth; d.classList.add('on');
    if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(true); if (window.JJMusic && JJMusic.sala) JJMusic.sala(true);
    var o = { d: d, tx: d.querySelector('.jg-tx'), pj: d.querySelector('.jg-pj'), fig: null, cuadro: null, vivo: true };
    o.figura = function (id) { // el personaje en 3D; si no se puede, su render fijo
      if (o.fig) o.fig.fin(); var c = o.pj.querySelector('canvas'), im = o.pj.querySelector('img'); if (im) im.remove(); c.style.display = ''; var quita = window.JJCarga ? JJCarga(d.querySelector('.jg-es'), '84px') : function () {};
      o.fig = !calmo && window.JJ3D && JJ3D.suelto ? JJ3D.suelto(id, c, movil ? 900 : 1300) : null; o.quita = quita; if (!o.fig) fijo(id);
      o.id = id;
    };
    function fijo(id) { var im = new Image(); im.alt = ''; im.onload = im.onerror = function () { o.quita(); }; im.src = fija(id); o.pj.querySelector('canvas').style.display = 'none'; o.pj.appendChild(im); o.listo = true; }
    o.ax = 0; o.lx = 0; o.listo = false;
    (function paso(now) { if (!o.vivo) return; requestAnimationFrame(paso); if (o.cuadro) o.cuadro(now); if (!o.fig) return; if (o.fig.mal()) { o.fig.fin(); o.fig = null; fijo(o.id); return; } if (o.fig.pinta(o.ax, Math.sin(now * .0008) * .02, o.lx, now) && !o.listo) { o.listo = true; o.quita(); } })(performance.now());
    o.cierra = function () {
      if (!o.vivo) return; o.vivo = false; if (A === o) A = null; if (o.alCerrar) o.alCerrar(); if (o.fig) o.fig.fin(); removeEventListener('keydown', tecla, true); d.classList.remove('on'); root.classList.remove('mg-ab'); suena('cerrar');
      if (window.JJ3D && JJ3D.pausa) JJ3D.pausa(false); if (window.JJMusic && JJMusic.sala) JJMusic.sala(false); setTimeout(function () { d.remove(); }, 450); if (antes && antes.focus) antes.focus({ preventScroll: true });
    };
    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); o.cierra(); return; } if (o.tecla && o.tecla(e)) return; if (e.key !== 'Tab') return;
      var f = d.querySelectorAll('button, a'), a = f[0], z = f[f.length - 1], y = document.activeElement; if (!d.contains(y)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && y === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && y === z) { e.preventDefault(); a.focus(); }
    }
    addEventListener('keydown', tecla, true); d.querySelector('.mg-x').addEventListener('click', o.cierra); A = o; return o;
  }
  function pon(o, h) { o.tx.innerHTML = '<div class="jg-p">' + h + '</div>'; o.tx.scrollTop = 0; var b = o.tx.querySelector('button'); if (b) b.focus({ preventScroll: true }); return o.tx.firstChild; }

  /* ---------- la imagen para compartir (1080 × 1920) ---------- */
  function carga(src) { return new Promise(function (si) { var im = new Image(); im.onload = function () { si(im); }; im.onerror = function () { si(null); }; im.src = src; }); }
  function cartel(q) { // q: id, sobre, titulo (líneas), frase, dato
    var F = '"Big Shoulders Display", Impact, sans-serif', T = '"Inter Tight", system-ui, sans-serif', letra = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('500 40px "Inter Tight"')]).catch(function () {}) : null;
    return Promise.all([carga(fija(q.id)), carga('img/anillo.webp?v=1'), carga('img/a69.webp?v=3'), letra]).then(function (r) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), g; c.width = 1080; c.height = 1920;
      x.fillStyle = '#040507'; x.fillRect(0, 0, 1080, 1920); g = x.createRadialGradient(540, 720, 60, 540, 760, 1150); g.addColorStop(0, '#12463e'); g.addColorStop(.45, '#0a211e'); g.addColorStop(1, 'rgba(4,5,7,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
      if (r[1]) { var h = 1240 * r[1].naturalHeight / r[1].naturalWidth; x.drawImage(r[1], -80, 690 - h / 2, 1240, h); } if (r[0]) x.drawImage(r[0], -110, 250, 1300, 1300);
      g = x.createLinearGradient(0, 1000, 0, 1420); g.addColorStop(0, 'rgba(4,7,8,0)'); g.addColorStop(1, '#040708'); x.fillStyle = g; x.fillRect(0, 1000, 1080, 920);
      x.textAlign = 'center'; x.fillStyle = '#dee4ea'; x.font = '900 66px ' + F; x.fillText(q.sobre.toUpperCase(), 540, 190);
      var dos = q.titulo.length > 1, y = dos ? 1290 : 1390, m = dos ? 205 : 250; q.titulo.forEach(function (l) { x.font = '900 ' + m + 'px ' + F; var w = x.measureText(l.toUpperCase()).width; if (w > 960) m = Math.floor(m * 960 / w); }); y += m * .1;
      q.titulo.forEach(function (l) { x.font = '900 ' + m + 'px ' + F; g = x.createLinearGradient(0, y - m * .75, 0, y); g.addColorStop(0, '#dcfaf4'); g.addColorStop(1, '#4dc9b6'); x.fillStyle = g; x.fillText(l.toUpperCase(), 540, y); y += m * .86; }); y -= m * .86;
      function parte(t, w) { var o = [], l = ''; t.split(' ').forEach(function (p) { if (l && x.measureText(l + ' ' + p).width > w) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; }); o.push(l); return o; }
      y += 78; x.fillStyle = '#dee4ea'; x.font = '500 42px ' + T; parte(q.frase, 860).forEach(function (l) { x.fillText(l, 540, y); y += 56; }); if (q.dato) { x.fillStyle = '#4dc9b6'; x.fillText(q.dato, 540, y + 14); }
      if (r[2]) { var a = 74; x.drawImage(r[2], 540 - a / 2 * r[2].naturalWidth / r[2].naturalHeight, 1764, a * r[2].naturalWidth / r[2].naturalHeight, a); } x.fillStyle = 'rgba(222,228,234,.72)'; x.font = '500 30px ' + T; x.fillText('area69studios.github.io/JOHN-JOHNSON-V', 540, 1886);
      return new Promise(function (si) { c.toBlob(function (b) { c.width = c.height = 0; si(b); }, 'image/jpeg', .92); });
    });
  }
  function comparte(bt, q, nombre, texto) { // la imagen se prepara antes: en el iPhone hay que compartir en el mismo toque
    var f = null, pide = false; bt.disabled = true; cartel(q).then(function (b) { if (!b) { bt.remove(); return; } f = new File([b], nombre, { type: 'image/jpeg' }); bt.disabled = false; });
    var puede = function () { return movil && navigator.canShare && navigator.canShare({ files: [f] }); }; if (!(movil && navigator.share)) bt.textContent = 'Descargar imagen';
    bt.addEventListener('click', function () {
      if (!f || pide) return; if (puede()) { pide = true; navigator.share({ files: [f], text: texto }).catch(function () {}).then(function () { pide = false; }); return; }
      var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = nombre; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    });
  }

  /* ---------- duelo ---------- */
  var JOHN = [520, 410, 320];
  function duelo() {
    var o = abre('du', 'Duelo contra John Johnson'), d = o.d, fase = '', asalto = 0, T = [], tm = [], t0 = 0, ya = 0, pide = 0, suyo = 0, gr = crea('canvas', 'du-gr'); d.insertBefore(gr, o.tx); o.figura('jj'); suena('sala'); o.alCerrar = limpia;
    o.cuadro = function (now) {
      o.ax = fase === 'espera' ? Math.sin(now * .0011) * .10 : Math.sin(now * .0006) * .07; o.lx = fase === 'espera' ? -.5 + Math.sin(now * .0007) * .3 : 0;
      if (pide === 1) { d.classList.add('fuego'); pide = 2; } else if (pide === 2) { t0 = now; pide = 3; tm.push(setTimeout(function () { if (fase === 'fuego') acaba(false); }, suyo)); } // el reloj empieza en el cuadro en que ya se ve
    };
    function limpia() { tm.forEach(clearTimeout); tm = []; pide = 0; }
    function plano(c) { d.classList.remove('p-ojos', 'p-boca', 'p-lejos'); if (c) d.classList.add(c); }
    function inicio() {
      var mejor = 0; try { mejor = +localStorage.getItem('jjduelo') || 0; } catch (e) {}
      var p = pon(o, '<h2>Duelo contra <em>John</em></h2><p>Tres asaltos, y en cada uno desenfunda más rápido. Cuando se haga la luz, ' + (movil ? 'toca la pantalla' : 'haz clic o pulsa espacio') + '. Si te adelantas, pierdes.</p>' + (mejor ? '<p class="jg-da">Tu mejor disparo: <b>' + mejor + ' ms</b></p>' : '') + '<div class="mg-bo"><button type="button" class="mg-1">Empezar</button></div>');
      p.querySelector('button').addEventListener('click', function () { asalto = 0; T = []; ronda(); });
    }
    function ronda() {
      limpia(); fase = 'espera'; d.classList.remove('fuego', 'cae', 'muerto'); d.classList.add('juega'); gr.width = gr.height = 0; plano('p-lejos'); pon(o, '<p class="du-as">Asalto ' + (asalto + 1) + '</p>'); if (document.activeElement) document.activeElement.blur(); suyo = JOHN[asalto] + Math.random() * 30 - 15;
      // planos cortos, como en una del oeste; la espera nunca dura lo mismo
      var fin = 2600 + Math.random() * 3600, L = ['p-ojos', 'p-lejos', 'p-boca', 'p-ojos', 'p-lejos'], t = 1150, i = 0; while (t < fin - 500) { (function (c) { tm.push(setTimeout(function () { plano(c); suena('latido', .55); }, t)); })(L[i++ % L.length]); t += 850 + Math.random() * 500; }
      suena('latido', .4); tm.push(setTimeout(function () { plano(''); fase = 'fuego'; pide = 1; suena('senal'); o.tx.innerHTML = '<p class="du-fu">Dispara</p>'; }, fin)); ya = performance.now();
    }
    function dispara(e) {
      if (fase === 'espera') { if (performance.now() - ya < 350) return; limpia(); acaba(false, true); return; } if (fase !== 'fuego') return; var t = pide === 3 ? Math.round((e.timeStamp || performance.now()) - t0) : 0; if (t < 70) { acaba(false, true); return; } if (t >= suyo) { acaba(false); return; } T.push(t); acaba(true, false, t);
    }
    function grieta() { // el tiro da en el cristal de la pantalla
      var W = gr.width = Math.round(innerWidth * Math.min(devicePixelRatio || 1, 2)), H = gr.height = Math.round(d.clientHeight * W / innerWidth), x = gr.getContext('2d'), u = Math.max(W, H) / 1000, cx = W * (.40 + Math.random() * .2), cy = H * (.17 + Math.random() * .07), N = 19, R = [], i, j; x.lineCap = 'round';
      for (i = 0; i < N; i++) { var a = (i + Math.random() * .7) / N * 6.283, l = [[cx + Math.cos(a) * 9 * u, cy + Math.sin(a) * 9 * u]], r = 9; while (r < 1300) { r += 18 + r * .32 * (.6 + Math.random()); a += (Math.random() - .5) * .10; l.push([cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u]); if (r > 320 && Math.random() < .16) break; } R.push(l); }
      R.forEach(function (l, i) { for (j = 1; j < l.length; j++) { x.strokeStyle = 'rgba(205,255,246,' + (.85 / (1 + j * .22)) + ')'; x.lineWidth = u * (2.1 / (1 + j * .3) + .35); x.beginPath(); x.moveTo(l[j - 1][0], l[j - 1][1]); x.lineTo(l[j][0], l[j][1]); x.stroke(); var q = R[(i + 1) % N]; if (j < 8 && q[j] && Math.random() < .62) { x.globalAlpha = .7 / (1 + j * .3); x.beginPath(); x.moveTo(l[j][0], l[j][1]); x.lineTo(q[j][0], q[j][1]); x.stroke(); x.fillStyle = 'rgba(160,240,226,' + Math.random() * .10 + ')'; x.beginPath(); x.moveTo(l[j][0], l[j][1]); x.lineTo(q[j][0], q[j][1]); x.lineTo(q[j - 1][0], q[j - 1][1]); x.lineTo(l[j - 1][0], l[j - 1][1]); x.fill(); x.globalAlpha = 1; } } });
      var g = x.createRadialGradient(cx, cy, 0, cx, cy, 26 * u); g.addColorStop(0, '#000'); g.addColorStop(.42, '#010303'); g.addColorStop(.5, 'rgba(210,255,247,.85)'); g.addColorStop(1, 'rgba(210,255,247,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 26 * u, 0, 7); x.fill();
    }
    function acaba(gana, antes, t) {
      fase = 'fin'; pide = 0; limpia(); plano(''); d.classList.remove('juega'); d.classList.add('fuego', gana ? 'cae' : 'muerto'); if (!antes || gana) suena('disparo'); else tm.push(setTimeout(function () { suena('disparo'); }, 260)); if (movil && navigator.vibrate) navigator.vibrate(gana ? 40 : 260);
      if (!gana) { if (antes) tm.push(setTimeout(grieta, 260)); else grieta(); }
      if (gana && window.CustomEvent) dispatchEvent(new CustomEvent('jjsacude', { detail: { x: 1.4, y: -1 } })); o.tx.innerHTML = '';
      if (gana) try { var m = +localStorage.getItem('jjduelo') || 1e9; if (t < m) localStorage.setItem('jjduelo', t); } catch (e) {}
      tm.push(setTimeout(function () {
        var p, media = T.length ? Math.min.apply(0, T) : 0;
        if (gana && asalto < 2) { p = pon(o, '<p class="du-ms">' + t + '<i> ms</i></p><h2>Sigues en pie</h2><p>Johnson ha tardado ' + Math.round(suyo) + ' ms. Se está levantando, y ahora va más en serio.</p><div class="mg-bo"><button type="button" class="mg-1">Asalto ' + (asalto + 2) + '</button></div>'); p.querySelector('.mg-1').addEventListener('click', function () { asalto++; ronda(); }); return; }
        if (gana) p = pon(o, '<p class="du-ms">' + t + '<i> ms</i></p><h2>Has ganado a <em>John</em></h2><p>Tres de tres. Él dirá que le daba el sol en los ojos.</p>' + BOT); // los tres asaltos
        else p = pon(o, '<h2>' + (antes ? 'Te has adelantado' : 'Johnson te ha dado') + '</h2><p>' + (antes ? 'En un duelo no se dispara antes de tiempo. Y menos con él delante.' : 'Ha tardado ' + Math.round(suyo) + ' ms. Has caído en el asalto ' + (asalto + 1) + '.') + '</p>' + (media ? '<p class="jg-da">Tu mejor disparo de hoy: <b>' + media + ' ms</b></p>' : '') + (media ? BOT : BOT.replace(/<button type="button" class="jg-c".*?<\/button>/, '')));
        p.querySelector('.mg-1').addEventListener('click', function () { asalto = 0; T = []; ronda(); }); var c = p.querySelector('.jg-c');
        if (c) comparte(c, { id: 'jj', sobre: 'Duelo contra John Johnson', titulo: [media + ' ms'], frase: gana ? 'He ganado a John Johnson en los tres asaltos.' : 'He caído en el asalto ' + (asalto + 1) + ' contra John Johnson.', dato: '¿Tú cuánto tardas?' }, 'duelo-john-johnson.jpg', gana ? 'He ganado a John Johnson. ¿Tú cuánto tardas?' : 'John Johnson me ha ganado. ¿Tú cuánto tardas?');
      }, gana ? 1150 : 1500));
    }
    var BOT = '<div class="mg-bo"><button type="button" class="mg-1">Otra vez</button><button type="button" class="jg-c">Compartir</button></div>';
    d.addEventListener('pointerdown', function (e) { if (e.button || (e.target.closest && e.target.closest('button'))) return; if (fase === 'espera' || fase === 'fuego') { e.preventDefault(); dispara(e); } });
    o.tecla = function (e) { if (e.key !== ' ' && e.key !== 'Enter') return false; if (fase !== 'espera' && fase !== 'fuego') return false; e.preventDefault(); if (!e.repeat) dispara(e); return true; };
    inicio();
  }

  /* ---------- ¿quién eres? ---------- */
  // cada respuesta: texto, personaje que suma y, si lo hay, a quién le da un poco
  var PREG = [
    ['El coche de la huida no arranca.', [['Le pego un tiro al motor. Por educación.', 0], ['Lo abro, lo reviso y apunto la avería en una libreta.', 1], ['Le pongo dinamita detrás. Arrancar, arranca.', 2], ['Ya estoy al volante. Nadie me ha visto subir.', 5]]],
    ['Tienes que entrar en casa de los Krüger.', [['Por el tejado. Salgo antes de que se enfríe el café.', 3], ['Por la puerta. Con la puerta por delante.', 4], ['Desde el sofá. Sus cámaras ya son mías.', 6], ['Llamo al timbre y digo que vengo por lo del agua.', 0, 2]]],
    ['¿Qué llevas siempre encima?', [['Una grabadora y pilas de repuesto.', 1, 6], ['Algo afilado. No preguntes dónde.', 3, 4], ['Cable, cinta y una idea malísima.', 2, 6], ['Nada. No tengo bolsillos. Ni piel.', 5]]],
    ['Alguien del grupo la ha liado.', [['He sido yo. Y lo volvería a hacer.', 0, 2], ['Me pongo delante y que pasen de uno en uno.', 4, 3], ['Borro las grabaciones antes de que pregunten.', 6, 1], ['Me quedo mirando a la pared. Un buen rato.', 5]]],
    ['El golpe ha salido bien. ¿Cómo lo celebras?', [['Limpio el equipo. Mañana hay otro.', 4, 1], ['Con fuegos artificiales. Caseros.', 2, 0], ['Me voy sin despedirme. Ya me llegará mi parte.', 3, 6], ['Cuento el dinero dos veces y redacto el informe.', 1, 6]]]
  ];
  var DICE = ['No tienes un plan. Tienes puntería y mucha cara.', 'Alguien tiene que leerse las instrucciones. Te ha tocado.', 'Contigo todo tiene arreglo, y casi todo explota.', 'Cuando alguien te oye llegar, ya te has ido.', 'No levantas la voz. Nunca te ha hecho falta.', 'Nadie te ha visto moverte. Y, sin embargo, aquí estás.', 'Nadie sabe dónde estás. Tú sabes dónde están los demás.'];
  function gana(R) { // R: qué respuesta se ha dado en cada pregunta
    var p = [0, 0, 0, 0, 0, 0, 0], ult = [0, 0, 0, 0, 0, 0, 0]; R.forEach(function (r, i) { var q = PREG[i][1][r]; p[q[1]] += q[1] === 6 ? 2.5 : 2; ult[q[1]] = i + 1; if (q[2] !== undefined) p[q[2]] += .9; });
    var o = [0, 1, 2, 3, 4, 5, 6].sort(function (a, b) { return p[b] - p[a] || ult[b] - ult[a]; }); return { yo: o[0], otro: o[1], por: Math.min(99, Math.round(50 + p[o[0]] * 5 + (R[0] * 3 + R[4]) % 5)) };
  }
  function test() {
    var o = abre('qe', '¿Quién eres de Costa Sur?'), R = []; suena('abrir');
    o.cuadro = function (now) { var q = o.llega ? Math.min(1, (now - o.llega) / 1700) : 1; o.ax = Math.sin(now * .0007) * .13 * q - .25 * Math.pow(1 - q, 3); o.lx = .5 * Math.pow(1 - q, 3) + Math.sin(now * .0005) * .35; if (o.listo && !o.llega && o.id) { o.llega = now; o.d.classList.add('sale'); suena('personaje', IDS.indexOf(o.id)); } };
    function pregunta(i) {
      var q = PREG[i], p = pon(o, '<p class="qe-n" aria-label="Pregunta ' + (i + 1) + ' de 5">' + PREG.map(function (_, j) { return '<i' + (j <= i ? ' class="on"' : '') + '></i>'; }).join('') + '</p><h2>' + q[0] + '</h2><div class="qe-r">' + q[1].map(function (r, j) { return '<button type="button" data-r="' + j + '">' + r[0] + '</button>'; }).join('') + '</div>');
      [].forEach.call(p.querySelectorAll('.qe-r button'), function (b) { b.addEventListener('click', function () { if (R.length > i) return; R.push(+b.dataset.r); b.classList.add('si'); setTimeout(function () { if (!o.vivo) return; if (i < 4) pregunta(i + 1); else sale(); }, 320); }); });
    }
    function sale() {
      var g = gana(R), id = IDS[g.yo]; o.d.classList.add('res'); o.listo = false; o.llega = 0; o.figura(id);
      var p = pon(o, '<p class="qe-er">Eres</p><h2>' + NOM[g.yo] + '</h2><p>' + DICE[g.yo] + '</p><p class="jg-da">Coincidencia: <b>' + g.por + ' %</b></p><p class="jg-da">Darías el golpe con <b>' + NOM[g.otro] + '</b></p><div class="mg-bo"><button type="button" class="mg-1 jg-c">Compartir</button><button type="button" class="qe-o">Repetir</button></div>');
      p.querySelector('.qe-o').addEventListener('click', function () { R = []; if (o.fig) { o.fig.fin(); o.fig = null; } var im = o.pj.querySelector('img'); if (im) im.remove(); o.id = null; o.quita(); o.d.classList.remove('res', 'sale'); pregunta(0); });
      comparte(p.querySelector('.jg-c'), { id: id, sobre: '¿Quién eres de Costa Sur?', titulo: NOM[g.yo].split(' '), frase: DICE[g.yo], dato: 'Coincidencia: ' + g.por + ' %' }, 'costa-sur-' + id + '.jpg', 'Soy ' + NOM[g.yo] + '. ¿Quién eres tú de Costa Sur?');
    }
    pregunta(0);
  }

  /* ---------- por dónde se entra ---------- */
  var L = sec.querySelector('#sf-jj .sf-l'), H = sec.querySelector('.sel-head'), F = document.querySelector('.fin-btns');
  function boton(padre, c, t, f, antes) { if (!padre) return; var b = crea('button', c); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); padre.insertBefore(b, antes || null); }
  boton(L, 'jg-b', 'Retar a duelo', duelo); boton(H, 'jg-b jg-q', '¿Quién eres de Costa Sur?', test); boton(F, 'fin-q', '¿Quién eres de Costa Sur?', test, F && F.children[1]);
  window.JJJuegos = { tiempos: JOHN, duelo: duelo, test: test, gana: gana, cartel: cartel };
})();
