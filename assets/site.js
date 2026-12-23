/* White Way : la craie, le reflet sur la semelle, le dernier siège du soir. Aucune librairie. Sans ce fichier la page reste complète. */
(function () {
  var R = document.documentElement; if (!R.classList.contains('pret')) return;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var NS = 'http://www.w3.org/2000/svg', C = window.CHIFFRES || {}, L = document.body.dataset;
  function boucleVisible(el, f, marge) { /* f(dt, t) à chaque image, seulement quand el est à l'écran */
    var vu = false, m = false, a = 0, T = 0; function tour(n) { if (!vu || document.hidden) { m = false; a = 0; return; } var dt = a ? Math.min(.05, (n - a) / 1000) : .016; a = n; T += dt; if (f(dt, T) === false) { m = false; a = 0; return; } requestAnimationFrame(tour); }
    var va = function () { if (!m && vu) { m = true; requestAnimationFrame(tour); } }; new IntersectionObserver(function (l) { vu = l[0].isIntersecting; va(); }, { rootMargin: marge || '0px' }).observe(el); document.addEventListener('visibilitychange', va); return va;
  }

  /* ---------- l'ardoise s'écrit à la craie ---------- */
  var choix = [], note = null;
  function svg(cl, vb) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cl); if (vb) s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); return s; }
  function trait(s, d, w, clip) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if (clip) p.setAttribute('clip-path', clip); s.appendChild(p); return p; }
  function dash(p) { var n = p.getTotalLength(); p.style.strokeDasharray = n; p.style.strokeDashoffset = n; p._n = n; }
  var uid = 0;
  function chiffre(el) { /* le nombre se trace au contour, puis se remplit à la craie */
    var txt = el.textContent.trim(), w = 0, s = svg('trace'), id = 'g' + (++uid), g = document.createElementNS(NS, 'g'), cp = document.createElementNS(NS, 'clipPath'); cp.id = id; s.appendChild(cp); s.appendChild(g); var P = [];
    txt.split('').forEach(function (c) { var d = C[c]; if (!d) return; var p = trait(g, d[0], 26); p.setAttribute('transform', 'translate(' + w + ' 0)'); P.push(p); var q = document.createElementNS(NS, 'path'); q.setAttribute('d', d[0]); q.setAttribute('transform', 'translate(' + w + ' 0)'); cp.appendChild(q); w += d[1]; });
    s.setAttribute('viewBox', '0 -735 ' + w + ' 935'); g.setAttribute('transform', 'scale(1 -1)'); cp.setAttribute('transform', 'scale(1 -1)');
    var z = 'M-60 40'; for (var x = -60, i = 0; x < w + 60; x += 21, i++) z += i % 2 ? 'L' + (x) + ' 60' : 'L' + (x + 230) + ' -760'; var h = trait(s, z, 34, 'url(#' + id + ')'); el.classList.add('a-tracer'); el.appendChild(s); P.forEach(dash); dash(h);
    return function (q) { var a = lim(q / .5, 0, 1) * P.length, b = lim((q - .42) / .58, 0, 1); P.forEach(function (p, i) { p.style.strokeDashoffset = p._n * (1 - lim(a - i, 0, 1)); }); h.style.strokeDashoffset = h._n * (1 - b);
      var r = el.getBoundingClientRect(); if (q < .46) { var i = Math.min(P.length - 1, Math.floor(a)), k = P[i].getPointAtLength(P[i]._n * lim(a - i, 0, 1)), dx = 0; for (var j = 0; j < i; j++) dx += C[txt[j]][1]; return [r.left + (k.x + dx) / w * r.width, r.top + (735 - k.y) / 935 * r.height]; } var m = h.getPointAtLength(h._n * b); return [r.left + lim(m.x / w, 0, 1) * r.width, r.top + lim((m.y + 735) / 935, .05, .85) * r.height]; };
  }
  $$('.ardoise').forEach(function (sl) {
    var cv = document.createElement('canvas'), bt = document.createElement('i'), g, P = [], W, H, file = [], rond = null, tp = [0, 0], cible = null, vu = false, K = 1; cv.className = 'poussiere'; bt.className = 'baton'; cv.setAttribute('aria-hidden', 'true'); bt.setAttribute('aria-hidden', 'true'); sl.appendChild(cv); sl.appendChild(bt); g = cv.getContext('2d');
    var taille = function () { W = sl.clientWidth; H = sl.clientHeight; cv.width = W; cv.height = H; g.fillStyle = '#f6f1e7'; }; taille(); new ResizeObserver(taille).observe(sl);
    var essuie = function (el) { el.classList.add('a-ecrire'); return function (q) { el.style.clipPath = q >= 1 ? 'none' : 'inset(-20% ' + (100 - q * 100).toFixed(1) + '% -20% -4%)'; var r = el.getBoundingClientRect(); return [r.left + r.width * q, r.top + r.height * (.5 + .28 * Math.sin(q * r.width / 7))]; }; };
    var T = []; $$('h1,h2', sl).forEach(function (h) { T.push([h, .55, essuie(h)]); });
    $$('.rows>div', sl).forEach(function (row) {
      var dt = $('dt', row), pt = $('.dots', row), n = $('.n', row), ask = $('.ask', row); T.push([dt, .38, essuie(dt)]); if (pt) { pt.classList.add('a-ecrire'); T.push([pt, .14, essuie(pt)]); } if ($('dd i', row)) T.push([$('dd i', row), .1, essuie($('dd i', row))]); if (n) T.push([n, .62, chiffre(n)]); if (ask) T.push([ask, .2, essuie(ask)]);
      var b = document.createElement('button'), nom = dt.firstChild.textContent.trim(); b.type = 'button'; b.className = 'cerne'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', nom); row.appendChild(b);
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); row.classList.toggle('pris', on); var s = $('.rond', row);
        if (!on) { choix.splice(choix.indexOf(nom), 1); if (s) { s.classList.add('efface'); setTimeout(function () { s.remove(); }, 380); } } else {
          choix.push(nom); if (s) s.remove(); s = svg('rond'); row.appendChild(s); var w = row.offsetWidth + 40, h = row.offsetHeight + 20, d = '', N = 60; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.style.width = w + 'px'; s.style.height = h + 'px';
          for (var i = 0; i <= N; i++) { var a = -2.5 + i / N * 6.95, e = i / N, x = Math.cos(a), y = Math.sin(a), rx = w / 2 - 5 - 5 * e, ry = h / 2 - 5 + 3 * e - 3; x = Math.sign(x) * Math.pow(Math.abs(x), .62); y = Math.sign(y) * Math.pow(Math.abs(y), .82); d += (i ? 'L' : 'M') + (w / 2 + x * rx + Math.sin(i * .9) * 1.2).toFixed(1) + ' ' + (h / 2 + y * ry + Math.sin(i * .55 + 1) * 1.6).toFixed(1); }
          var p = trait(s, d, 3.4); dash(p); rond = { t: 0, d: .62, f: function (q) { p.style.strokeDashoffset = p._n * (1 - q); var k = p.getPointAtLength(p._n * q), r = s.getBoundingClientRect(); return [r.left + k.x, r.top + k.y]; } };
        }
        va(); ecritNote();
      });
    });
    var tot = T.reduce(function (s, t) { return s + t[1]; }, 0); K = Math.max(1, tot / 4.4); var pret = false, ici = 0, tq = 0, repos = 0;
    function grain(x, y, n) { while (n-- > 0 && P.length < 220) P.push([x + (Math.random() - .5) * 10, y + (Math.random() - .5) * 10, (Math.random() - .5) * 26, 8 + Math.random() * 26, .7 + Math.random() * 1, 0, .6 + Math.random() * 1.5]); }
    var va = boucleVisible(sl, function (dt) {
      var r0 = sl.getBoundingClientRect(), r = { left: r0.left + sl.clientLeft, top: r0.top + sl.clientTop }, pt = null; if (!pret && r.top < innerHeight * .74) pret = true;
      if (pret && ici < T.length) { tq += dt * K; var t = T[ici], q = lim(tq / t[1], 0, 1); pt = t[2](q); if (q >= 1) { ici++; tq = 0; if (ici >= T.length) sl.classList.add('ecrite'); } }
      if (rond) { rond.t += dt; var q2 = lim(rond.t / rond.d, 0, 1), e = q2 * q2 * (3 - 2 * q2); pt = rond.f(e); if (q2 >= 1) rond = null; }
      if (pt) { tp = [pt[0] - r.left, pt[1] - r.top]; grain(tp[0], tp[1], Math.random() < .75 ? 2 : 1); repos = 0; } else if (cible) { tp[0] += (cible[0] - tp[0]) * .3; tp[1] += (cible[1] - tp[1]) * .3; repos = 0; } else if (pret && ici >= T.length) { repos += dt; var bx = W - 70, by = H - 5; tp[0] += (bx - tp[0]) * .07; tp[1] += (by - tp[1]) * .07; }
      bt.style.opacity = pret ? 1 : 0; bt.style.transform = 'translate3d(' + tp[0].toFixed(1) + 'px,' + tp[1].toFixed(1) + 'px,0) rotate(' + (38 + 52 * pas(.3, 1.2, repos)).toFixed(1) + 'deg)';
      g.clearRect(0, 0, W, H); for (var i = P.length - 1; i >= 0; i--) { var b = P[i]; b[5] += dt; if (b[5] > b[4]) { P.splice(i, 1); continue; } b[3] += 46 * dt; b[0] += b[2] * dt; b[1] += b[3] * dt; b[2] *= .985; g.globalAlpha = .62 * (1 - b[5] / b[4]); g.beginPath(); g.arc(b[0], b[1], b[6], 0, 6.3); g.fill(); }
      if (pret && ici >= T.length && !rond && !cible && !P.length && repos > 2) return false;
    });
    addEventListener('scroll', function () { if (!pret) va(); }, { passive: true });
    if (matchMedia('(hover:hover)').matches) { sl.addEventListener('pointermove', function (e) { if (ici < T.length) return; var r = sl.getBoundingClientRect(); cible = [e.clientX - r.left - sl.clientLeft, e.clientY - r.top - sl.clientTop]; va(); }); sl.addEventListener('pointerleave', function () { cible = null; }); }
  });
  function ecritNote() {
    if (!note) { note = document.createElement('div'); note.className = 'note'; note.innerHTML = '<p aria-live="polite"></p><a class="btn main" target="_blank" rel="noopener"></a>'; document.body.appendChild(note); var o = $('.btn.main'), a = $('a', note); a.innerHTML = o.innerHTML; }
    if (choix.length) { $('p', note).textContent = choix.join(', '); $('a', note).href = L.tg + '?text=' + encodeURIComponent(L.msg.replace('…', choix.join(', '))); }
    requestAnimationFrame(function () { note.classList.toggle('la', !!choix.length); document.documentElement.classList.toggle('choisi', !!choix.length); });
  }

  /* ---------- le reflet glisse sur la semelle fartée ---------- */
  $$('.semelle').forEach(function (s) {
    var cv = $('canvas.reflet', s), ph = $('img', s), x = -.4, but = null, h = 0, W, H, g, m = new Image(), k, ox, oy, sale = 0; if (!cv) return; g = cv.getContext('2d'); m.src = cv.dataset.m;
    /* une bande de lumière, gardée seulement là où la semelle accroche (carte du grain) ; petite toile agrandie, donc légère */
    var taille = function () { var w = s.clientWidth, h2 = s.clientHeight, e = Math.min(1, 900 / w), o = getComputedStyle(ph).objectPosition.split(' ').map(parseFloat); W = cv.width = Math.round(w * e); H = cv.height = Math.round(h2 * e); k = Math.max(W / 1200, H / m.naturalHeight); ox = (W - 1200 * k) * o[0] / 100; oy = (H - m.naturalHeight * k) * o[1] / 100; };
    m.onload = function () { taille(); new ResizeObserver(taille).observe(s); };
    /* le texte couvre la photo : c'est toute la section qui écoute */
    (s.closest('.dark') || s).addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); but = (e.clientX - r.left) / r.width; h = 1.6; }, { passive: true });
    boucleVisible(s, function (dt, t) {
      if (!W || sale++ % 2) return; var r = s.getBoundingClientRect(), d = lim((innerHeight - r.top) / (innerHeight + r.height), 0, 1); h -= dt * 2; var c = h > 0 ? but : -.25 + ((t * .16 + d * 1.5) % 1.5); if (h <= 0 && Math.abs(c - x) > .8) x = c; x += (c - x) * (h > 0 ? .22 : .36);
      var X = x * W, l = W * .20, p = H * .13, q = g.createLinearGradient(X - l, H / 2 - p * .2, X + l, H / 2 + p); [[0, 0], [.28, .30], [.47, .98], [.53, .98], [.72, .30], [1, 0]].forEach(function (s, i) { q.addColorStop(s[0], (i === 2 || i === 3 ? 'rgba(240,250,255,' : 'rgba(110,190,250,') + s[1] + ')'); });
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = q; g.fillRect(X - l * 2, 0, l * 4, H); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, ox, oy, 1200 * k, m.naturalHeight * k);
    });
  });
  /* les copeaux de fart sautent sous le racloir */
  $$('.copeaux').forEach(function (cv) {
    var b = cv.parentElement, g = cv.getContext('2d'), P = [], W, H, T0 = 0, ph = $('img', b), src = cv.dataset.p.split(',').map(Number);
    var taille = function () { W = cv.width = b.clientWidth; H = cv.height = b.clientHeight; }; taille(); new ResizeObserver(taille).observe(b);
    var jet = function (x, y, n, f) { while (n-- > 0 && P.length < 150) { var a = -2.9 + Math.random() * 2.2, v = (60 + Math.random() * 190) * f; P.push([x, y, Math.cos(a) * v, Math.sin(a) * v, 1.1 + Math.random() * .9, 0, 1.5 + Math.random() * 4.5, Math.random() * 6, (Math.random() - .5) * 9]); } };
    var tip = function () { var o = getComputedStyle(ph).objectPosition.split(' ').map(parseFloat), k = Math.max(W / ph.naturalWidth, H / ph.naturalHeight); return [(W - ph.naturalWidth * k) * o[0] / 100 + src[0] * ph.naturalWidth * k, (H - ph.naturalHeight * k) * o[1] / 100 + src[1] * ph.naturalHeight * k]; };
    var der = 0; (b.closest('.dark') || b).addEventListener('pointermove', function (e) { if (e.timeStamp - der < 40) return; der = e.timeStamp; var r = b.getBoundingClientRect(); jet(e.clientX - r.left, e.clientY - r.top, 2, .5); va(); }, { passive: true });
    var va = boucleVisible(b, function (dt, t) {
      if (ph.naturalWidth && t > .35 && t < 1.7) { var q = tip(); jet(q[0], q[1], Math.random() < .8 ? 3 : 1, 1); }
      g.clearRect(0, 0, W, H); for (var i = P.length - 1; i >= 0; i--) { var c = P[i]; c[5] += dt; if (c[5] > c[4]) { P.splice(i, 1); continue; } c[3] += 430 * dt; c[2] *= 1 - .9 * dt; c[0] += c[2] * dt; c[1] += c[3] * dt; c[7] += c[8] * dt; g.save(); g.translate(c[0], c[1]); g.rotate(c[7]); g.globalAlpha = Math.min(1, (c[4] - c[5]) * 2.5); g.fillStyle = i % 3 ? '#fff' : '#dfe6ea'; g.beginPath(); g.moveTo(-c[6], -c[6] * .3); g.lineTo(c[6] * .6, -c[6] * .55); g.lineTo(c[6], c[6] * .3); g.lineTo(-c[6] * .4, c[6] * .5); g.fill(); g.restore(); }
      if (t > 2 && !P.length) return false;
    });
  });

  /* ---------- le soir : le dernier siège passe dans le ciel ---------- */
  var so = $('.soir'); if (so) (function () {
    var ch = $('.dernier', so), cv = $('canvas', so), g = cv.getContext('2d'), W, H, F = [], u = 0, coup = 0, vc = 0, l = $('line', so); for (var i = 0; i < 60; i++) F.push([Math.random(), Math.random(), .5 + Math.random() * 1.5, Math.random() * 6]);
    var taille = function () { W = cv.width = so.clientWidth; H = cv.height = so.clientHeight; g.fillStyle = '#fff'; }; taille(); new ResizeObserver(taille).observe(so);
    ch.addEventListener('pointerdown', function () { vc += 90; });
    boucleVisible(so, function (dt, t) {
      var r = so.getBoundingClientRect(), d = lim((innerHeight - r.top) / (innerHeight * .95), 0, 1.4); u += dt * .017;
      var q = (d * .42 + u) % 1.18, s = .34 + .92 * q, k = W < 700 ? .62 : 1, x = W * (1.06 - 1.02 * q), y = H * (.50 - .50 * q); vc += (-26 * coup - 1.6 * vc) * dt; coup += vc * dt;
      ch.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-20.9%,-2.9%) rotate(' + (Math.sin(t * 1.1) * 2 + coup).toFixed(2) + 'deg) scale(' + (s * k).toFixed(3) + ')';
      g.clearRect(0, 0, W, H); F.forEach(function (f) { f[3] += dt; f[1] += dt * .035 * f[2]; f[0] += Math.sin(f[3]) * .0003 + dt * .006; if (f[1] > 1) f[1] = 0; if (f[0] > 1) f[0] = 0; g.globalAlpha = .30 + .25 * f[2] / 2; g.beginPath(); g.arc(f[0] * W, f[1] * H, f[2], 0, 6.3); g.fill(); });
    });
  })();

  /* ---------- arrivées : seulement ce qui est encore sous l'écran ---------- */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.ice-t>*,.loc-h>*,.loc>*,.gal figure,.paper .wrap>h2,.ridge-t>*,.why>div,.end>*,.shop-t>*').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) return; e.style.setProperty('--d', Math.min(4, [].indexOf.call(e.parentElement.children, e)) * .07 + 's'); e.classList.add('av'); arr.observe(e); });
})();
