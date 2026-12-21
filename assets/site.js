(function () {
  'use strict';
  var root = document.documentElement;

  /* Sprache */
  function setLang(l) {
    root.lang = l;
    root.classList.toggle('lang-en', l === 'en');
    var b = document.querySelectorAll('.lang button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].dataset.lang === l));
  }
  setLang(root.classList.contains('lang-en') ? 'en' : 'de');
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lang button');
    if (!b) return;
    setLang(b.dataset.lang);
    try { localStorage.setItem('stein-lang', b.dataset.lang); } catch (err) {}
  });

  /* Leuchten unter dem Mauszeiger */
  var cur = document.querySelector('.cursor');
  if (cur && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var cx = 0, cy = 0, gx = 0, gy = 0, shown = false, cr = 0;
    var glide = function () {
      cx += (gx - cx) * 0.16; cy += (gy - cy) * 0.16;
      cur.style.setProperty('--mx', cx.toFixed(1) + 'px');
      cur.style.setProperty('--my', cy.toFixed(1) + 'px');
      cr = Math.abs(gx - cx) + Math.abs(gy - cy) > 0.4 ? requestAnimationFrame(glide) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      gx = e.clientX; gy = e.clientY;
      if (!shown) { shown = true; cx = gx; cy = gy; cur.classList.add('is-on'); }
      if (!cr) cr = requestAnimationFrame(glide);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { shown = false; cur.classList.remove('is-on'); });
  }

  /* Magnetische Schaltflaechen */
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !still) {
    var mags = [], nodes = document.querySelectorAll('.btn, .icon-link, .cta-go, .more'), mr = 0, mxp = -9999, myp = -9999;
    for (var m = 0; m < nodes.length; m++) {
      var soft = nodes[m].classList.contains('more');
      mags.push({ el: nodes[m], x: 0, y: 0, vx: 0, vy: 0, pull: soft ? 0.2 : 0.3, max: soft ? 5 : 9, reach: soft ? 18 : 30 });
    }
    var magStep = function () {
      var busy = false;
      for (var i = 0; i < mags.length; i++) {
        var g = mags[i], r = g.el.getBoundingClientRect();
        if (!r.width) continue;
        var dx = mxp - (r.left + r.width / 2 - g.x), dy = myp - (r.top + r.height / 2 - g.y), ax = 0, ay = 0;
        if (Math.abs(dx) < r.width / 2 + g.reach && Math.abs(dy) < r.height / 2 + g.reach) {
          ax = Math.max(-g.max, Math.min(g.max, dx * g.pull));
          ay = Math.max(-g.max, Math.min(g.max, dy * g.pull));
        }
        g.vx = (g.vx + (ax - g.x) * 0.14) * 0.72; g.vy = (g.vy + (ay - g.y) * 0.14) * 0.72;
        g.x += g.vx; g.y += g.vy;
        if (!ax && !ay && Math.abs(g.x) + Math.abs(g.y) + Math.abs(g.vx) + Math.abs(g.vy) < 0.02) { g.x = g.y = g.vx = g.vy = 0; }
        else busy = true;
        g.el.style.setProperty('--tx', g.x.toFixed(2) + 'px');
        g.el.style.setProperty('--ty', g.y.toFixed(2) + 'px');
      }
      mr = busy ? requestAnimationFrame(magStep) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      mxp = e.clientX; myp = e.clientY;
      if (!mr) mr = requestAnimationFrame(magStep);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { mxp = myp = -9999; if (!mr) mr = requestAnimationFrame(magStep); });
  }

  /* Lichtkegel im Abschlussfeld */
  var ctas = document.querySelectorAll('.cta');
  for (var k = 0; k < ctas.length; k++) {
    ctas[k].addEventListener('pointermove', function (e) {
      var r = this.getBoundingClientRect();
      this.style.setProperty('--cx', (e.clientX - r.left) + 'px');
      this.style.setProperty('--cy', (e.clientY - r.top) + 'px');
    });
  }

  /* Zeitstrahl */
  var tl = document.querySelector('.tl');
  if (tl && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var tlItems = tl.querySelectorAll('.tl-item'), tlTick = 0;
    var tlUpdate = function () {
      tlTick = 0;
      var r = tl.getBoundingClientRect(), trig = window.innerHeight * 0.8;
      var end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      tl.style.setProperty('--p', (end ? 1 : Math.max(0, Math.min(1, (trig - r.top) / r.height))).toFixed(4));
      for (var i = 0; i < tlItems.length; i++) {
        tlItems[i].classList.toggle('is-on', end || tlItems[i].getBoundingClientRect().top + 14 < trig);
      }
    };
    var tlAsk = function () { if (!tlTick) tlTick = requestAnimationFrame(tlUpdate); };
    tl.classList.add('tl--js');
    tlUpdate();
    window.addEventListener('scroll', tlAsk, { passive: true });
    window.addEventListener('resize', tlAsk);
  }

  /* Hintergrundfeld */
  var c = document.querySelector('canvas.field');
  if (!c || !c.getContext) return;
  var ctx = c.getContext('2d');
  var motif = c.getAttribute('data-motif') || 'waves';
  var css = getComputedStyle(root);
  var accent = (css.getPropertyValue('--accent') || '#ff6f61').trim();
  var ink = (css.getPropertyValue('--ink') || '#fbf0ed').trim();
  var gain = parseFloat(css.getPropertyValue('--field-gain')) || 1;
  var fink = (css.getPropertyValue('--field-ink') || ink).trim();
  var orbX = -1, orbY = -1, orbOn = 0;
  var quiet = /field--calm/.test(c.className) ? 0.45 : 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, px = -9999, py = -9999, tx = -9999, ty = -9999, raf = 0;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function waves(t) {
    var n = 13, top = H * 0.2, band = H * 0.46, step = Math.max(6, W / 200);
    ctx.lineWidth = 1; ctx.strokeStyle = accent;
    for (var i = 0; i < n; i++) {
      var f = i / (n - 1), y0 = top + band * f;
      ctx.globalAlpha = Math.min(1, (0.08 + 0.4 * Math.pow(Math.sin(Math.PI * f), 1.4)) * gain);
      ctx.beginPath();
      for (var x = -step, first = true; x <= W + step; x += step) {
        var u = x / W, env = 0.22 + 0.78 * u;
        var y = y0 + env * (
          Math.sin(u * 5.2 + t * 0.22 + f * 2.4) * H * 0.05 +
          Math.sin(u * 11 - t * 0.31 + f * 5.1) * H * 0.015 +
          Math.sin(u * 2.1 + t * 0.11 + f) * H * 0.03);
        var dx = x - px, dy = y - py;
        y += 30 * Math.tanh(dy / 46) * Math.exp(-(dx * dx + dy * dy) / 30000);
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /* Punkte treiben frei und ordnen sich hinter einer wandernden Front zum Raster */
  function grid(t) {
    var s = W < 700 ? 26 : 34, y0 = Math.max(118, H * 0.16), cols = Math.ceil(W / s) + 1, rows = Math.ceil((H * 0.8 - y0) / s) + 1;
    var cyc = (t * 0.035) % 1, f1 = cyc * 2.2 - 0.3, f2 = ((cyc + 0.5) % 1) * 2.2 - 0.3;
    for (var r = 0; r < rows; r++) {
      for (var q = 0; q < cols; q++) {
        var gx = q * s + s / 2, gy = y0 + r * s;
        var g = (gx / W) * 0.8 + (gy / H) * 0.2, d1 = g - f1, d2 = g - f2;
        var o = Math.max(
          d1 > 0 ? Math.max(0, 1 - d1 / 0.06) : Math.max(0, 1 + d1 / 0.6),
          d2 > 0 ? Math.max(0, 1 - d2 / 0.06) : Math.max(0, 1 + d2 / 0.6));
        var ddx = gx - px, ddy = gy - py;
        o = Math.max(o, Math.exp(-(ddx * ddx + ddy * ddy) / 26000));
        o = o * o * (3 - 2 * o);
        var k = 1 - o;
        var ox = k * 15 * Math.sin(gx * 0.013 + t * 0.55 + Math.sin(gy * 0.02 + t * 0.2) * 2);
        var oy = k * 15 * Math.cos(gy * 0.011 - t * 0.45 + Math.sin(gx * 0.017 - t * 0.3) * 2);
        var z = 1.7 + o * 1.1;
        ctx.globalAlpha = Math.min(1, (0.24 + 0.66 * o) * gain);
        ctx.fillStyle = o > 0.3 ? accent : fink;
        ctx.fillRect(gx + ox - z / 2, gy + oy - z / 2, z, z);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* Punktewolke: eine langsam wogende Flaeche aus runden Punkten. Auf der Startseite folgt ein Orb
     dem Mauszeiger, drueckt die Punkte auseinander und laesst sie aufleuchten; ohne Maus wandert er
     von selbst. Auf Unterseiten reagiert die Wolke nur noch dezent auf die Maus. */
  function cloud(t) {
    var cols = Math.max(40, Math.round(W / 17)), rows = W < 700 ? 20 : 26;
    var top = Math.max(96, H * 0.13), depth = H * 0.48;
    var R = Math.max(120, Math.min(W, H) * 0.25) * (quiet < 1 ? 0.8 : 1);
    var free = px < -9000, live = quiet === 1 || !free ? 1 : 0;
    var gxo = free ? W * (0.62 + 0.24 * Math.sin(t * 0.11)) : px;
    var gyo = free ? H * (0.36 + 0.11 * Math.sin(t * 0.17 + 1.2)) : py;
    if (orbX < 0) { orbX = gxo; orbY = gyo; }
    orbX += (gxo - orbX) * 0.06; orbY += (gyo - orbY) * 0.06;
    orbOn += (live - orbOn) * 0.05;
    var force = orbOn * quiet;

    if (force > 0.01) {
      var halo = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, R * 1.15);
      halo.addColorStop(0, 'rgba(255,111,97,.28)'); halo.addColorStop(0.45, 'rgba(255,111,97,.09)'); halo.addColorStop(1, 'rgba(255,111,97,0)');
      ctx.globalAlpha = force; ctx.fillStyle = halo;
      ctx.fillRect(orbX - R * 1.2, orbY - R * 1.2, R * 2.4, R * 2.4);
    }
    for (var j = 0; j < rows; j++) {
      var v = j / (rows - 1), near = 0.3 + 0.7 * v;
      var yb = top + depth * Math.pow(v, 1.35), amp = H * 0.042 * near;
      for (var i = 0; i < cols; i++) {
        var u = i / (cols - 1);
        var x = W / 2 + (u - 0.5) * W * (1.02 + 0.3 * v) + Math.sin(v * 7 + t * 0.1) * 5 * near;
        var ph = u * 6.2 + v * 3.4, w1 = Math.sin(ph + t * 0.27);
        var y = yb + amp * (w1 + 0.5 * Math.sin(u * 13 - t * 0.19 + v * 5.3) + 0.45 * Math.sin(v * 9 + t * 0.15 + u * 2.1));
        var dx = x - orbX, dy = y - orbY, d = Math.sqrt(dx * dx + dy * dy), k = 0;
        if (force > 0.01 && d < R) {
          k = 1 - d / R; k = k * k * (3 - 2 * k) * force;
          var push = 40 * k * (1 - k * 0.45) / (d + 0.001);
          x += dx * push; y += dy * push;
        }
        var crest = 0.5 + 0.5 * w1;
        var rad = (0.85 + 0.95 * v) * (1 + 1.3 * k);
        ctx.globalAlpha = Math.min(1, ((0.17 + 0.5 * v) * (0.55 + 0.45 * crest) + 0.85 * k) * gain);
        ctx.fillStyle = k > 0.08 || crest > 0.9 ? accent : fink;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    var t = Date.now() / 1000 % 100000;
    px += (tx - px) * 0.08; py += (ty - py) * 0.08;
    ctx.clearRect(0, 0, W, H);
    (motif === 'grid' ? grid : motif === 'cloud' ? cloud : waves)(t);
  }
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  function start() { if (!reduce && !raf) raf = requestAnimationFrame(loop); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  size(); draw(); start();
  window.addEventListener('resize', function () { size(); draw(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  if (!reduce) {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      if (px < -9000) { px = e.clientX; py = e.clientY; }
      tx = e.clientX; ty = e.clientY;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { tx = -9999; ty = -9999; px = -9999; py = -9999; });
  }
})();
