/* White Way : la porte s'ouvre seule et l'image s'arrête entre leurs rangées de skis ; le défilement mène au comptoir. Aucune librairie.
   Sans ce fichier, sans WebGL ou en « animations réduites », la page reste complète (images et textes en flux normal). */
(function () {
  var R = document.documentElement; if (!R.classList.contains('pret')) return;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mel = function (a, b, t) { return a + (b - a) * t; };
  var pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var bloc = $('.descente'), cadre = $('.cadre', bloc), hero = $('.hero', cadre), titre = $('.hero-t', cadre), h1 = $('h1', titre), IMG = bloc.dataset.img;
  var W, H, VX, VY, portrait, petit = innerWidth <= 860, tete = 78, mort = false;

  /* ---------- souris, doigt, vent ---------- */
  var tx = 0, ty = 0, mx = 0, my = 0, vent = 0, lx = null, ang = 0, vang = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (lx !== null) vent = lim(vent + (e.clientX - lx) * .012, -3, 3); lx = e.clientX; }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { lx = null; tx = ty = 0; } }, { passive: true });

  function taille() {
    W = cadre.clientWidth; H = cadre.clientHeight; portrait = W / H < 1; petit = innerWidth <= 860; VX = W / 2; VY = H * .5; tete = $('header').offsetHeight;
    titre.style.transformOrigin = (W * .54 - titre.offsetLeft) + 'px ' + (H * .42 - titre.offsetTop) + 'px';
    tailleNeige(); if (gl) tailleGL();
  }

  /* ---------- neige en trois profondeurs, puis poussière dorée dans la boutique ---------- */
  var cn = $('.neige', cadre), g = cn.getContext('2d'), dn = 1, F = [], P = [], N = innerWidth < 700 ? 150 : 320, pastille = document.createElement('canvas'), pc = pastille.getContext('2d');
  pastille.width = pastille.height = 32; (function () { var d = pc.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(.45, 'rgba(255,255,255,.95)'); d.addColorStop(.62, 'rgba(112,154,204,.55)'); d.addColorStop(1, 'rgba(112,154,204,0)'); pc.fillStyle = d; pc.fillRect(0, 0, 32, 32); })();
  for (var i = 0; i < N; i++) F.push({ x: (Math.random() - .5) * 5, y: (Math.random() - .5) * 5, z: .28 + Math.pow(Math.random(), 1.9) * 2.9, a: Math.random() * 6.28, v: .7 + Math.random() * .6, r: .7 + Math.random() * .7 });
  function tailleNeige() { dn = Math.min(devicePixelRatio || 1, 1.25); cn.width = Math.round(W * dn); cn.height = Math.round(H * dn); }
  function poudre(x, y, vx, vy, v) { if (P.length < 260) P.push({ x: x, y: y, vx: vx, vy: vy, v: v, t: 0, r: .8 + Math.random() * 2.2 }); }
  function neige(dt, t, cam, force, or, voile) {
    g.setTransform(dn, 0, 0, dn, 0, 0); g.clearRect(0, 0, W, H); if (force < .01 && !P.length) return;
    if (voile > .01) { g.globalAlpha = 1; g.fillStyle = 'rgba(236,243,250,' + (voile * .96).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
    var U = Math.max(W, H) * .5, gx = .10 + vent * .55 + 2.6 * Math.exp(-t * 1.5), cx = VX * (1 - or) + W / 2 * or, cy = VY * (1 - or) + H / 2 * or; g.strokeStyle = or > .5 ? '#ffd9a0' : '#fff'; g.lineCap = 'round';
    for (var i = 0; i < N; i++) {
      var f = F[i]; if (or > .5 && i % 3) continue; f.a += dt * f.v; f.x += (gx * (.5 + f.v * .5) + Math.sin(f.a) * .06) * dt; f.y += (or > .5 ? .02 : .22 * f.v) * dt; f.z -= cam * dt;
      if (f.z < .2) { f.z += 2.9; f.x = (Math.random() - .5) * 5; f.y = (Math.random() - .5) * 5; } if (f.z > 3.2) f.z -= 2.9;
      if (f.x > 2.5) f.x -= 5; if (f.x < -2.5) f.x += 5; if (f.y > 2.5) f.y -= 5; if (f.y < -2.5) f.y += 5;
      var q = 1 / f.z, x = cx + f.x * q * U, y = cy + f.y * q * U, r = Math.min(or > .5 ? 9 : 13, or > .5 ? (1.5 + 1.1 * f.r) * q * .5 : (1.9 + 1.6 * f.r) * q); if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      var o = force * lim((f.z - .2) / .2, 0, 1) * lim((3.2 - f.z) / .5, 0, 1) * (r > 6 ? .8 : 1);
      if (Math.abs(cam) > .55 && or < .5) { var qa = 1 / (f.z + cam * .045), xa = cx + f.x * qa * U, ya = cy + f.y * qa * U; g.globalAlpha = o * .8; g.lineWidth = Math.max(.8, r * .62); g.beginPath(); g.moveTo(xa, ya); g.lineTo(x, y); g.stroke(); }
      else if (or > .5) { g.globalAlpha = o * .55; g.fillStyle = '#ffdca6'; g.beginPath(); g.arc(x, y, Math.max(.6, r * .6), 0, 6.3); g.fill(); }
      else { g.globalAlpha = o; g.drawImage(pastille, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); }
    }
    for (var j = P.length - 1; j >= 0; j--) { var b = P[j]; b.t += dt; if (b.t > b.v) { P.splice(j, 1); continue; } b.vy += 60 * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = (1 - b.t / b.v) * .95; g.drawImage(pastille, b.x - b.r * 2, b.y - b.r * 2, b.r * 4, b.r * 4); }
    g.globalAlpha = 1;
  }

  /* ---------- la boutique : photos en relief, une seule toile WebGL ---------- */
  var cv = $('.relief-gl', cadre), gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }), T = {}, un = {}, dg = 1, tamp, pretes = 0, otx = -1, qual = 1, lent = 0, nb = 0, dessin = '', mou = false;
  if (!gl) { R.classList.remove('pret'); return; }
  (function () {
    var vs = 'attribute vec3 p;attribute vec2 t;uniform vec2 e;varying vec2 u;void main(){u=t;gl_Position=vec4((p.x/e.x*2.-1.)*p.z,(1.-p.y/e.y*2.)*p.z,0.,p.z);}';
    var fs = 'precision highp float;varying vec2 u;uniform sampler2D a,b;uniform vec2 c,f,e;uniform float v,al,lum,rel,d1;uniform vec4 m,q,bo;uniform vec2 g;void main(){vec2 t=u,w=t;float d=.5;if(rel>.5){d=texture2D(b,t).r;for(int i=0;i<6;i++){w=f+(t-f)*(1.-v*(.10+.62*d))-c*(d-.45);d=mix(d,texture2D(b,w).r,.6);}}' +
      'vec2 s=vec2(gl_FragCoord.x,e.y*d1-gl_FragCoord.y)/d1;float o=al;if(m.z>0.)o*=1.-smoothstep(m.z*m.w,m.z,distance(s,m.xy));o*=smoothstep(q.x-1.5,q.x+1.5,s.x)*smoothstep(q.z+1.5,q.z-1.5,s.x)*smoothstep(q.y-1.5,q.y+1.5,s.y)*smoothstep(q.w+1.5,q.w-1.5,s.y);' +
      'o*=smoothstep(0.,bo.x,u.x)*smoothstep(0.,bo.y,u.y)*smoothstep(0.,bo.z,1.-u.x)*smoothstep(0.,bo.w,1.-u.y);if(g.y>.5)o*=smoothstep(d-.02,d+.16,1.18-g.x*1.36);else if(g.y<-.5)o*=smoothstep(1.02-g.x*1.24-.12,1.02-g.x*1.24+.06,d);vec3 k=texture2D(a,clamp(w,.002,.998)).rgb*lum;gl_FragColor=vec4(k*o,o);}';
    var S = function (y, s) { var x = gl.createShader(y); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram(); gl.attachShader(pr, S(35633, vs)); gl.attachShader(pr, S(35632, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    tamp = gl.createBuffer(); gl.bindBuffer(34962, tamp); var lp = gl.getAttribLocation(pr, 'p'), lt = gl.getAttribLocation(pr, 't'); gl.enableVertexAttribArray(lp); gl.enableVertexAttribArray(lt); gl.vertexAttribPointer(lp, 3, 5126, false, 20, 0); gl.vertexAttribPointer(lt, 2, 5126, false, 20, 12);
    ['a', 'b', 'c', 'f', 'e', 'v', 'al', 'lum', 'rel', 'd1', 'm', 'q', 'bo', 'g'].forEach(function (n) { un[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(un.a, 0); gl.uniform1i(un.b, 1); gl.enable(3042); gl.blendFunc(1, 771);
  })();
  /* sans vraie carte graphique : moins d'images, même histoire */
  (function () { var x = gl.getExtension('WEBGL_debug_renderer_info'); mou = !!x && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)); if (mou) qual = .7; })();
  function tailleGL() { dessin = ''; dg = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 1.5) * qual; cv.width = Math.round(W * dg); cv.height = Math.round(H * dg); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(un.e, W, H); gl.uniform1f(un.d1, dg); }
  function texture(i) { var x = gl.createTexture(); gl.bindTexture(3553, x); [[10242, 33071], [10243, 33071], [10241, 9729], [10240, 9729]].forEach(function (k) { gl.texParameteri(3553, k[0], k[1]); }); gl.texImage2D(3553, 0, 6407, 6407, 5121, i); return x; }
  /* d'abord ce que montre l'ouverture, ensuite le reste de la visite */
  var LISTE = [[['facade', 1, 1255, 835], ['porte', 0], ['couloir', 1]], [['casques', 1], ['comptoir', 1]]], demande = [];
  function charge(k) {
    if (demande[k]) return; demande[k] = true;
    LISTE[k].forEach(function (l) {
      var f = [IMG + 't-' + l[0] + '.webp']; if (l[1]) f.push(IMG + 'd-' + l[0] + '.jpg');
      Promise.all(f.map(function (u) { var i = new Image(); i.src = u; return i.decode().then(function () { return i; }); })).then(function (r) { gl.activeTexture(33984); T[l[0]] = { a: texture(r[0]), b: r[1] && texture(r[1]), w: l[2] || r[0].naturalWidth, h: l[3] || r[0].naturalHeight }; pretes++; })
        .catch(function () { mort = true; R.classList.remove('pret'); }); /* une photo manque : la page simple, complète */
    });
  }
  var PLEIN = [-9, -9, 1e5, 1e5], NET = [1e-5, 1e-5, 1e-5, 1e-5], q4 = new Float32Array(20);
  function pose(n, o) {
    var t = T[n]; if (!t) return; gl.activeTexture(33985); gl.bindTexture(3553, t.b || t.a); gl.activeTexture(33984); gl.bindTexture(3553, t.a);
    gl.uniform1f(un.al, o.al === undefined ? 1 : o.al); gl.uniform1f(un.lum, o.lum || 1); gl.uniform1f(un.rel, t.b && !o.coins ? 1 : 0); gl.uniform1f(un.v, o.v || 0); gl.uniform2f(un.f, o.px || .5, o.py || .5); gl.uniform2f(un.c, o.cx || 0, o.cy || 0);
    gl.uniform4fv(un.m, o.m || [0, 0, 0, 0]); gl.uniform4fv(un.q, o.q || PLEIN); gl.uniform4fv(un.bo, o.bo || NET); gl.uniform2f(un.g, o.g || 0, o.gs || 0);
    if (o.coins) q4.set(o.coins); else {
      var r = o.r || [0, 0, W, H], c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), k = 0;
      [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].forEach(function (p) { var dx = (p[0] - o.x) / o.e, dy = (p[1] - o.y) / o.e; q4[k++] = p[0]; q4[k++] = p[1]; q4[k++] = 1; q4[k++] = (o.fx + dx * c - dy * s) / t.w; q4[k++] = (o.fy + dx * s + dy * c) / t.h; });
    }
    gl.bufferData(34962, q4, 35048); gl.drawArrays(5, 0, 4);
  }
  /* cadrage : l'image couvre le rectangle r, le point (fx,fy) de l'image au plus près du centre */
  function cadrage(w, h, r, z, fx, fy) { var rw = r[2] - r[0], rh = r[3] - r[1], e = Math.max(rw / w, rh / h) * z; return { r: r, e: e, x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2, fx: lim(fx, rw / 2 / e, w - rw / 2 / e), fy: lim(fy, rh / 2 / e, h - rh / 2 / e) }; }
  function battant(x0, x1, dehors, th, px, py, e) {
    /* un battant de la porte pivote vers l'intérieur ; coordonnées dans la photo de la porte */
    var D = 1000, c = Math.cos(th), s = Math.sin(th), L = x1 - x0, o = [], y0 = 236, y1 = 890, f = 1 / (1 + L * s / D), t = T.porte, bx = dehors < 0 ? x0 + L * c : x1 - L * c, fixe = dehors < 0 ? x0 : x1;
    var pt = function (X, Y, f, u) { o.push(px + (X - 236) * f * e, py + (Y - 563) * f * e, 1 / f, u / t.w, Y / t.h); };
    if (dehors < 0) { pt(fixe, y0, 1, x0); pt(bx, y0, f, x1); pt(fixe, y1, 1, x0); pt(bx, y1, f, x1); } else { pt(bx, y0, f, x0); pt(fixe, y0, 1, x1); pt(bx, y1, f, x0); pt(fixe, y1, 1, x1); }
    pose('porte', { coins: o, lum: 1 - .5 * s });
  }
  /* le couloir de skis remplit tout ce qui se voit sous l'en-tête : casques, spatules, fixations et mur de chaussures */
  function allee(p, haut) {
    var o = cadrage(960, 1190, [0, haut, W, H], mel(petit ? 1.24 : 1.01, 1.36, pas(.52, .75, p)) + .035 * repos * (1 - pas(.52, .75, p)), mel(petit ? 338 : 518, 518, pas(.52, .68, p)), mel(petit ? 612 : 404, 600, pas(.52, .70, p)));
    o.lum = mel(1.16, 1.04, pas(.60, .74, p));
    o.v = .36 * pas(.52, .74, p) + .05 * repos * (1 - pas(.52, .74, p)); o.px = .54; o.py = .49; return o;
  }
  /* un mélange de deux photos ne reste jamais à mi-chemin : passé la moitié, il se termine tout seul */
  var FD = {}, accueil = $('.accueil');
  function fondu(n, x, d, dt) { var c = x > .5 ? 1 : 0, v = FD[n]; if (v === undefined) v = c; return FD[n] = c > v ? Math.min(c, v + dt / d) : Math.max(c, v - dt / d); }
  function boutique(p, t, dt, haut) {
    var fa = FD.facade || 0, ap = fondu('porte', (p - .31) / .05, .3, dt), ac = fondu('casques', (p - .725) / .07, .5, dt), ad = fondu('homme', (p - .79) / .07, .7, dt); ap = ap * ap * (3 - 2 * ap);
    /* téléphone : le bas de la photo suit le texte qui monte */
    var bas = petit && p > .7 ? lim(accueil.getBoundingClientRect().top - cadre.getBoundingClientRect().top, H * .5, H) : H;
    /* rien n'a bougé : on ne redessine pas ; si l'appareil peine, on baisse la définition, pas l'effet */
    var cle = p.toFixed(5) + pretes + [fa, ap, ac, ad, bas, haut].map(function (v) { return v.toFixed(3); }) + (mou ? Math.floor(t * 2) + mx.toFixed(1) : t); nb++; if (cle === dessin || (mou && nb % 2)) return; dessin = cle;
    if (!mou) { lent = lent * .95 + dt * .05; if (nb > 60 && lent > .026 && qual > .55) { qual *= .78; nb = 0; tailleGL(); } }
    gl.clearColor(0, 0, 0, 0); gl.clear(16384);
    var dx = mx * .5 + Math.sin(t * .5) * .35, dy = my * .4 + Math.cos(t * .37) * .2;
    if (p < .52) {
      /* on marche vers la porte, elle s'ouvre, on entre */
      var cf = Math.max(W / 1255, H / 835), s0 = portrait ? .76 * H / 654 : Math.max(.845 * H / 654, W / 1238), s1 = Math.max(W / 396, H / 654) * 1.7, l = Math.log;
      var ech = Math.exp(p < .265 ? mel(l(cf), l(cf * 1.06), lim((p - .085) / .18, 0, 1)) : p < .335 ? mel(l(cf * 1.06), l(s0 * 2.95), pas(.265, .335, p)) : p < .405 ? mel(l(s0 * 2.95), l(s0 * 2.95 * 1.1), (p - .335) / .07) : mel(l(s0 * 2.95 * 1.1), l(s1 * 2.95), Math.pow((p - .405) / .115, 1.7)));
      var fx = portrait ? mel(Math.max(222, W / 2 / cf), 545, pas(.215, .315, p)) : lim(627, W / 2 / cf, 1255 - W / 2 / cf), nx = W / 2 + (545 - fx) * Math.max(ech, cf), ny = H / 2 + 110 * Math.max(cf, Math.min(ech, cf * 1.1)), v = pas(.265, .335, p), sp = ech / 2.95, X = mel(nx, Math.min(W / 2, 236 * sp - 1), v), Y = mel(ny, Math.max(H * .5, H + 6 - 327 * Math.max(sp, s0 * .97)), v);
      var ouv = pas(.345, .435, p) * 1.75, x0 = X + (38 - 236) * sp, x1 = X + (434 - 236) * sp, y0 = Y + (236 - 563) * sp, y1 = Y + (890 - 563) * sp, dedans = x0 <= -2 && x1 >= W + 2 && y0 <= -2 && y1 >= H + 2;
      if (!dedans) {
        /* la photo de la porte couvre tout l'écran quand elle arrive : jamais posée en morceau sur la façade */
        if (ap < 1) pose('facade', { al: fa, fx: 545, fy: 527, x: X, y: Y, e: ech, cx: dx * .010 * (1 - v), cy: dy * .008 * (1 - v) });
        if (ap > 0) pose('porte', { fx: 236, fy: 563, x: X, y: Y, e: sp, al: ap });
      }
      if (ouv > 0) {
        var hw = (x1 - x0), hh = (y1 - y0), O = allee(.52, haut), ec = Math.min(O.e, Math.max(hh / 1190 * 1.22, hw / 960 * 1.08)), k = pas(.40, .5, p);
        pose('couloir', { r: O.r, fx: mel(518, O.fx, k), fy: mel(600, O.fy, k), x: mel((x0 + x1) / 2, O.x, k), y: mel((y0 + y1) / 2, O.y, k), e: ec, q: dedans ? 0 : [x0, y0, x1, y1], lum: mel(.62, O.lum, pas(.37, .49, p)), v: O.v, px: O.px, py: O.py, cx: dx * .026, cy: dy * .018 });
        if (!dedans && ouv < 1.55) { battant(38, 262, -1, ouv, X, Y, sp); battant(262, 434, 1, ouv, X, Y, sp); }
      }
      return;
    }
    /* le couloir de skis */
    var o;
    /* la photo suivante est derrière ; celle qu'on quitte se dissout du plus proche au plus loin, comme quand on la dépasse */
    if (ac > 0) {
      var fin = petit ? lim((H - bas) / (H * .38), 0, 1) : pas(.85, .915, p), r = [0, 0, petit ? W : mel(W, W * .55, fin), bas], zc = mel(1.24, 1.18, pas(.735, .86, p)) - .18 * pas(.86, .95, p); o = cadrage(897, 1196, r, zc, 446, petit ? mel(700, 720, fin) : 742); o.cx = dx * .02; o.cy = dy * .012; o.q = r;
      if (ad < 1) pose('casques', { r: r, x: o.x, y: o.y, e: o.e * .96, fx: (o.fx + 52) / .96, fy: (o.fy - 151.5) / .96, a: .0146, cx: o.cx, cy: o.cy, q: r });
      if (ad > 0) { if (ad < 1) { o.g = ad; o.gs = -1; } pose('comptoir', o); }
    }
    if (ac < 1) { o = allee(p, haut); o.cx = dx * .026; o.cy = dy * .018; if (ac > 0) { o.g = ac; o.gs = 1; } pose('couloir', o); }
  }

  /* ---------- la légende du couloir ---------- */
  var legendes = $$('.leg', cadre).map(function (m) { var d = m.dataset.m.split(',').map(Number); return { m: m, a: d[0], b: d[1], o: -1 }; });
  function ecrits(p) {
    legendes.forEach(function (l) { var o = pas(l.a, l.a + .02, p) * (l.b > 1 ? 1 : 1 - pas(l.b - .02, l.b, p)); if (o !== l.o) { l.o = o; l.m.style.opacity = o.toFixed(3); l.m.style.transform = 'translate3d(0,' + ((1 - o) * 14).toFixed(1) + 'px,0)'; } });
  }

  /* l'ouverture, jouée seule : [secondes, moment de la visite] ; puis un écran et demi de défilement : [écrans, moment] */
  var OUV = [[0, .19], [.75, .25], [1.3, .335], [1.6, .352], [2.35, .44], [3, .50], [3.4, .52]], FIN = 3.4, LONG = 1.6;
  var PAS = [[0, .52], [.30, .60], [.80, .735], [.92, .775], [1.08, .83], [1.2, .862], [1.42, .915], [1.54, .97], [1.6, 1]];
  function lit(T, s) { var i = 1; while (i < T.length - 1 && s > T[i][0]) i++; var a = T[i - 1], b = T[i]; return mel(a[1], b[1], lim((s - a[0]) / (b[0] - a[0]), 0, 1)); }

  /* ---------- l'horloge ---------- */
  var t0 = 0, avant = 0, p = .19, pv = 0, ti = 0, repos = 0, es = -1, marche = false, visible = true, T1 = 0, saut = 0, vtx = -1, texte = $('.accueil .shop-t');
  function boucle(n) {
    if (mort) return; if (!visible || document.hidden) { marche = false; avant = 0; return; }
    if (mou && ++saut % 4) { requestAnimationFrame(boucle); return; }
    var vrai = avant ? (n - avant) / 1000 : .016, dt = Math.min(.07, vrai); avant = n; T1 += dt; var t = t0 ? (n - t0) / 1000 : 0, r = bloc.getBoundingClientRect(), e = lim(-r.top / Math.max(1, r.height - H), 0, 1) * LONG;
    /* page rouverte plus bas : pas d'ouverture ; qui défile pendant l'ouverture la fait aller plus vite */
    if (es < 0) { es = e; if (e > .25) { ti = FIN; p = lit(PAS, e); } } es += (e - es) * (Math.abs(e - es) > .6 ? 1 : 1 - Math.exp(-dt * 11));
    if (ti < FIN && T.facade && t0) ti = Math.min(T.porte && T.couloir ? FIN : .7, ti + Math.min(1, vrai) * (e > .02 ? 3.2 : 1));
    var fini = ti >= FIN, c = fini ? lit(PAS, e) : lit(OUV, ti); if (fini || ti > 1.2) charge(1); if (fini) repos += (1 - repos) * (1 - Math.exp(-dt / 5));
    var pa = p; p += (c - p) * (Math.abs(c - p) > .3 ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(c - p) < 1e-5) p = c; pv += ((p - pa) / dt - pv) * .25;
    mx += (tx - mx) * .06; my += (ty - my) * .06; vent *= 1 - 1.6 * dt;
    /* le titre passe à côté de nous quand on avance */
    var ot = 1 - pas(.03, .17, es); if (ot !== otx) { otx = ot; titre.style.opacity = ot.toFixed(3); titre.style.pointerEvents = ot < .5 ? 'none' : ''; titre.style.transform = 'scale(' + (1 + .5 * pas(0, .2, es)).toFixed(4) + ')'; hero.style.setProperty('--bas', ot.toFixed(3)); }
    /* le vent découvre le titre */
    if (t0 && t < 1.7) { var v = lim((t - .1) / 1.05, 0, 1); v = v * v * (3 - 2 * v) * 1.25; h1.style.setProperty('--v', (v * 100).toFixed(1) + '%'); if (v > .02 && v < 1.16) { var b = h1.getBoundingClientRect(); for (var i = 0; i < 5; i++) poudre(b.left + b.width * (v - .10) + Math.random() * 26, b.top + Math.random() * b.height, 80 + Math.random() * 190, -50 + Math.random() * 50, .7 + Math.random() * .7); } } else if (t0) h1.style.setProperty('--v', '130%');
    if (!petit) { var vt = pas(.903, .945, p); if (vt !== vtx) { vtx = vt; texte.style.opacity = vt.toFixed(3); } }
    if (T.facade) FD.facade = Math.min(1, (FD.facade || 0) + dt / .35);
    if (T.facade || T.couloir) boutique(p, T1, dt, lim(tete - scrollY, 0, tete)); ecrits(fini ? p : 0);
    /* la neige du dehors nous suit jusqu'à la porte ; dedans, la poussière dorée sous les lampes */
    var dehors = p < .455; neige(dt, t0 ? t : 0, (dehors ? .05 : 0) + lim(pv * (fini ? 26 : 13), -4.5, 4.5), dehors ? 1 - pas(.39, .455, p) : .9 * pas(.455, .52, p) * (1 - pas(.93, 1, p)), dehors ? 0 : 1, 0);
    requestAnimationFrame(boucle);
  }
  function lance() { if (!marche) { marche = true; requestAnimationFrame(boucle); } }
  taille(); addEventListener('resize', function () { var w = W; if (cadre.clientWidth !== w || Math.abs(cadre.clientHeight - H) > 90) taille(); });
  new IntersectionObserver(function (l) { visible = l[0].isIntersecting; if (visible) lance(); }).observe(bloc);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) lance(); }); lance();
  charge(0); setTimeout(function () { t0 = performance.now(); R.classList.add('parti'); }, 60);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(taille);
})();
