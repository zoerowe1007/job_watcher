/* Village menu.
   An illustrated winter village sits at the top of every page. Each house is a shortcut:
   click it and skiers ski down the page to the exact spot the house names.
   All artwork here is drawn from scratch as SVG; nothing is loaded from outside.
   The site's own settings (house names and targets) come from assets/village-config.js. */
(function () {
  'use strict';
  var cfg = window.VILLAGE_CONFIG, mount = document.getElementById('village');
  if (!cfg || !mount) return;

  var W = 1200, H = 250, Y0 = 70, NS = 'http://www.w3.org/2000/svg';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var here = (location.pathname.split('/').pop() || 'index.html');
  var C = { coral: '#e2655a', pink: '#f3a6a6', blush: '#f7d3cf', cream: '#fbeede', maroon: '#6b2a2e', rim: '#4f1f25',
    teal: '#2f6b62', tealDark: '#24544d', win: '#ffd98a', trunk: '#6b3b2e', skin: '#f6cfb5', gold: '#ffd36b' };
  var JACKETS = [['#e2655a', '#fbeede'], ['#2f6b62', '#f3a6a6'], ['#f2b84b', '#6b2a2e']];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(v, t) { return (v / t * 100).toFixed(3); }
  function rnd(seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }

  /* ---------- drawing ---------- */
  function pine(x, b, h, tiers, tone) {
    var g = '<g>', tierH = h * 0.4, step = (h - tierH - h * 0.1) / Math.max(1, tiers - 1), t, base, hw, ap;
    g += '<rect x="' + (x - h * 0.035) + '" y="' + (b - h * 0.14) + '" width="' + (h * 0.07) + '" height="' + (h * 0.14) + '" fill="' + C.trunk + '"/>';
    for (t = 0; t < tiers; t++) {
      base = b - h * 0.1 - t * step; ap = base - tierH; hw = h * 0.24 * (1 - t * (0.5 / tiers));
      g += '<polygon points="' + x + ',' + ap + ' ' + (x + hw) + ',' + base + ' ' + (x - hw) + ',' + base + '" fill="' + tone + '"/>';
      g += '<polygon points="' + x + ',' + (ap - 1) + ' ' + (x + hw * 0.46) + ',' + (ap + tierH * 0.42) + ' ' + (x + hw * 0.14) + ',' + (ap + tierH * 0.34) +
        ' ' + (x - hw * 0.14) + ',' + (ap + tierH * 0.46) + ' ' + (x - hw * 0.46) + ',' + (ap + tierH * 0.42) + '" fill="#fff"/>';
    }
    return g + '</g>';
  }
  function bigTree(x, b, h) {
    var g = pine(x, b, h, 4, C.teal), cols = [C.coral, C.pink, C.cream, C.gold], i, ox, oy;
    for (i = 0; i < 13; i++) {
      oy = b - h * (0.2 + 0.6 * rnd(i + 3)); ox = x + (rnd(i + 40) - 0.5) * h * 0.4 * (1 - (b - oy) / h * 0.75);
      g += '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="3.6" fill="' + cols[i % 4] + '"/>';
    }
    g += '<path d="M' + (x - h * 0.2) + ' ' + (b - h * 0.3) + ' Q' + x + ' ' + (b - h * 0.2) + ' ' + (x + h * 0.2) + ' ' + (b - h * 0.34) +
      ' M' + (x - h * 0.14) + ' ' + (b - h * 0.52) + ' Q' + x + ' ' + (b - h * 0.42) + ' ' + (x + h * 0.14) + ' ' + (b - h * 0.56) + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
    var sy = b - h - 4, p = [], k;
    for (k = 0; k < 10; k++) { var r = k % 2 ? 4.5 : 10, a = -Math.PI / 2 + k * Math.PI / 5; p.push((x + r * Math.cos(a)).toFixed(1) + ',' + (sy + r * Math.sin(a)).toFixed(1)); }
    return g + '<polygon points="' + p.join(' ') + '" fill="' + C.gold + '"/>';
  }
  function person(x, b, coat, hat) {
    return '<g><rect x="' + (x - 4) + '" y="' + (b - 15) + '" width="8" height="12" rx="3.5" fill="' + coat + '"/>' +
      '<rect x="' + (x - 3) + '" y="' + (b - 4) + '" width="6" height="4" rx="1.5" fill="#4a2a2a"/>' +
      '<circle cx="' + x + '" cy="' + (b - 18.5) + '" r="3.8" fill="' + C.skin + '"/>' +
      '<path d="M' + (x - 4) + ' ' + (b - 19.5) + 'a4 4 0 0 1 8 0z" fill="' + hat + '"/></g>';
  }
  function windowAt(x, y, w, h, n) {
    return '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + C.win + '" class="win" style="animation-delay:' + (n * 0.9).toFixed(1) + 's"/>' +
      '<path d="M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h / 2) + 'h' + w + '" stroke="' + C.maroon + '" stroke-width="1.4"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="none" stroke="' + C.maroon + '" stroke-width="1.6"/>' +
      '<rect x="' + (x - 2) + '" y="' + (y + h) + '" width="' + (w + 4) + '" height="3" rx="1.5" fill="#fff"/></g>';
  }
  function house(i, h) {
    var s = h.style, x = h.x, b = h.base, w, wh, rh, ov = 8;
    if (s === 'tall') { w = 66; wh = 88; rh = 34; } else if (s === 'chalet') { w = 114; wh = 46; rh = 30; } else { w = 90; wh = 56; rh = 42; }
    var l = x - w / 2, r = x + w / 2, top = b - wh, ap = top - rh, g = '<g class="h" id="vh' + i + '">', n = i * 3;
    g += '<ellipse cx="' + x + '" cy="' + (b + 3) + '" rx="' + (w / 2 + 16) + '" ry="7" fill="var(--shade)"/>';
    g += '<rect x="' + (x + w * 0.16) + '" y="' + (ap - 4) + '" width="12" height="' + (rh + 2) + '" fill="' + C.maroon + '"/><rect x="' + (x + w * 0.16 - 2) + '" y="' + (ap - 9) + '" width="16" height="6" rx="3" fill="#fff"/>';
    g += '<rect x="' + l + '" y="' + top + '" width="' + w + '" height="' + wh + '" fill="' + h.wall + '"/>';
    g += '<polygon points="' + (l - ov) + ',' + (top + 1) + ' ' + x + ',' + ap + ' ' + (r + ov) + ',' + (top + 1) + '" fill="' + C.maroon + '"/>';
    g += '<rect x="' + (l - ov) + '" y="' + (top - 1) + '" width="' + (w + ov * 2) + '" height="5" rx="2" fill="' + C.rim + '"/>';
    var t = 0.62, Rx = x + (r + ov - x) * t + 2, Ry = ap + rh * t, Lx = x - (Rx - x), d = Rx - Lx, k, sn = 'M' + x + ' ' + (ap - 3) + 'L' + Rx + ' ' + Ry;
    for (k = 0; k < 4; k++) sn += 'Q' + (Rx - d * (k + 0.5) / 4) + ' ' + (Ry + 11) + ' ' + (Rx - d * (k + 1) / 4) + ' ' + Ry;
    g += '<path d="' + sn + 'Z" fill="#fff" stroke="#f0dcd9" stroke-width="1"/>';
    for (k = 0; k <= 6; k++) g += '<circle cx="' + (l - ov + 4 + k * (w + 2 * ov - 8) / 6).toFixed(1) + '" cy="' + (top + 9) + '" r="2.1" fill="' + (k % 2 ? C.win : C.coral) + '"/>';
    if (s === 'tall') {
      g += windowAt(x - 8, top + 18, 16, 18, n) + windowAt(x - 8, top + 46, 16, 16, n + 1);
      g += '<rect x="' + (x - 8) + '" y="' + (b - 14) + '" width="16" height="14" rx="3" fill="#8c3b3f"/>';
    } else if (s === 'chalet') {
      g += windowAt(l + 9, top + 14, 16, 16, n) + windowAt(r - 25, top + 14, 16, 16, n + 1) + windowAt(x - 8, top + 12, 16, 14, n + 2);
      g += '<rect x="' + (x - 8) + '" y="' + (b - 22) + '" width="16" height="22" rx="3" fill="#8c3b3f"/>';
    } else {
      g += windowAt(l + 11, top + 12, 16, 16, n) + windowAt(r - 27, top + 12, 16, 16, n + 1);
      g += '<rect x="' + (x - 8) + '" y="' + (b - 28) + '" width="16" height="28" rx="3" fill="#8c3b3f"/>';
    }
    g += '<circle cx="' + x + '" cy="' + (b - (s === 'tall' ? 8 : 16)) + '" r="3.6" fill="none" stroke="' + C.teal + '" stroke-width="1.8"/>';
    return g + '</g>';
  }

  function buildSvg() {
    var s = '<svg class="v-svg" viewBox="0 ' + Y0 + ' ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">';
    s += '<path d="M0 215C140 168 290 196 440 178S740 128 900 176S1110 164 1200 215V320H0Z" fill="var(--hill-far)"/>';
    var i; for (i = 0; i < 14; i++) s += pine(30 + i * 88 + rnd(i) * 40, 205 + 14 * rnd(i + 9) + (i % 3) * 4, 40 + rnd(i + 5) * 16, 3, '#79ada3').replace('<g>', '<g opacity=".7">');
    s += '<path d="M0 240C210 196 390 244 610 222S1010 198 1200 240V320H0Z" fill="var(--hill-mid)"/>';
    s += '<path d="M0 268C300 250 520 282 760 266S1110 258 1200 268V320H0Z" fill="var(--ground)"/>';
    s += pine(58, 276, 112, 4, C.tealDark) + pine(128, 272, 72, 3, C.teal) + pine(1058, 272, 76, 3, C.tealDark) + bigTree(1128, 276, 150);
    s += pine(1180, 280, 96, 3, C.teal) + pine(20, 284, 84, 3, C.teal);
    cfg.houses.forEach(function (h, k) { s += house(k, h); });
    s += person(300, 284, C.coral, C.cream) + person(318, 286, C.teal, C.pink) + person(498, 288, '#f2b84b', C.maroon) + person(700, 286, C.pink, C.teal) +
      person(884, 287, C.teal, C.coral) + person(1006, 288, C.coral, C.cream) + person(1024, 289, C.maroon, C.pink);
    return s + '</svg>';
  }

  function skierSvg(j, hat) {
    return '<svg viewBox="0 0 44 52" width="44" height="52" aria-hidden="true" focusable="false">' +
      '<path d="M2 50h36c3 0 5-1.6 5.6-4-1.8 1.4-3.200 1.800-5.400 1.800H2z" fill="' + C.maroon + '"/>' +
      '<path d="M14 47l3.200-14h7l1.800 14z" fill="#2c4a45"/>' +
      '<path d="M15 34c-1.500-10 3-17 9-20l7 5c-4 3-5 9-5 15z" fill="' + j + '"/>' +
      '<path d="M27 19l11 12" stroke="' + j + '" stroke-width="3.600" stroke-linecap="round"/>' +
      '<path d="M38 31l5 17" stroke="' + C.maroon + '" stroke-width="1.600" stroke-linecap="round"/>' +
      '<circle cx="29" cy="10" r="5.400" fill="' + C.skin + '"/>' +
      '<path d="M23.200 9.500a5.800 5.800 0 0 1 11.600 0z" fill="' + hat + '"/><circle cx="29" cy="3.400" r="2.300" fill="#fff"/></svg>';
  }

  /* ---------- build the village ---------- */
  var flakes = '', i;
  for (i = 0; i < 26; i++) flakes += '<i style="left:' + (rnd(i + 70) * 100).toFixed(1) + '%;animation-delay:-' + (rnd(i + 11) * 9).toFixed(1) + 's;animation-duration:' + (6 + rnd(i + 21) * 5).toFixed(1) + 's;width:' + (3 + Math.round(rnd(i + 31) * 4)) + 'px;height:' + (3 + Math.round(rnd(i + 31) * 4)) + 'px"></i>';
  var houses = '';
  cfg.houses.forEach(function (h, k) {
    var bw = (h.style === 'tall' ? 66 : h.style === 'chalet' ? 114 : 90) + 24, bh = (h.style === 'tall' ? 122 : h.style === 'chalet' ? 76 : 98) + 8;
    houses += '<button type="button" class="house" data-i="' + k + '" style="left:' + pct(h.x - bw / 2, W) + '%;top:' + pct(h.base - bh - Y0, H) + '%;width:' + pct(bw, W) + '%;height:' + pct(bh, H) + '%" aria-label="' +
      esc(h.label) + ' — skiers will take you there"><span class="sign">' + esc(h.label) + '</span></button>';
  });
  mount.className = 'village';
  mount.innerHTML = '<div class="v-scroll"><div class="v-stage"><div class="v-snow" aria-hidden="true">' + flakes + '</div>' + buildSvg() +
    '<div class="v-idle" aria-hidden="true">' + skierSvg('#e2655a', '#fbeede') + '</div>' +
    '<p class="v-hint"><span class="hd">Click a house and skiers take you there</span><span class="hm">Swipe sideways, tap a house</span></p>' + houses + '</div></div><div class="visually-hidden" role="status" id="v-live"></div>';
  var scroller = mount.querySelector('.v-scroll');
  scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;

  Array.prototype.forEach.call(mount.querySelectorAll('.house'), function (btn) {
    var g = mount.querySelector('#vh' + btn.getAttribute('data-i'));
    function on() { g.classList.add('on'); } function off() { g.classList.remove('on'); }
    btn.addEventListener('mouseenter', on); btn.addEventListener('mouseleave', off); btn.addEventListener('focus', on); btn.addEventListener('blur', off);
    btn.addEventListener('click', function () { go(+btn.getAttribute('data-i'), btn); });
  });

  /* ---------- skiing ---------- */
  var current = null;
  function live(msg) { var el = document.getElementById('v-live'); if (el) el.textContent = msg; }
  function docH() { return Math.max(document.documentElement.scrollHeight, document.body.scrollHeight); }
  function ease(p) { return p * p * (3 - 2 * p); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function page(h) { return h.page || here; }
  function samePage(h) { return page(h) === here || (here === '' && page(h) === 'index.html'); }

  function reveal(el) { var d = el.closest && el.closest('details'); if (d) d.open = true; if (el.tagName === 'DETAILS') el.open = true; }
  function flash(el) {
    if (!el) return;
    el.classList.remove('ski-flash'); void el.offsetWidth; el.classList.add('ski-flash');
    setTimeout(function () { el.classList.remove('ski-flash'); }, 2300);
  }
  function jump(el) {
    reveal(el);
    var top = el.getBoundingClientRect().top + window.pageYOffset - Math.round(window.innerHeight * 0.28);
    window.scrollTo(0, Math.max(0, top));
    flash(el);
  }

  function stop(c) {
    if (!c) return;
    cancelAnimationFrame(c.raf);
    if (c.layer && c.layer.parentNode) c.layer.parentNode.removeChild(c.layer);
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.removeEventListener(ev, c.onUser, { passive: true }); });
  }

  function run(o) {
    stop(current);
    var layer = document.createElement('div'), n = 3, k;
    layer.className = 'v-layer';
    layer.style.height = docH() + 'px';
    layer.innerHTML = '<svg class="v-track" width="' + window.innerWidth + '" height="' + docH() + '" aria-hidden="true"></svg>';
    document.body.appendChild(layer);
    var track = layer.firstChild;
    var c = { layer: layer, skiers: [], userMoved: false, raf: 0 };
    c.onUser = function () { c.userMoved = true; };
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.addEventListener(ev, c.onUser, { passive: true }); });
    current = c;
    var end0 = o.getEnd(), dist = Math.abs(end0.y - o.start.y), dur = clamp(1500 + dist * 0.8, 1900, 4600);
    for (k = 0; k < n; k++) {
      var el = document.createElement('div'), path = document.createElementNS(NS, 'path');
      el.className = 'v-skier'; el.innerHTML = skierSvg(JACKETS[k][0], JACKETS[k][1]); el.style.opacity = '0'; layer.appendChild(el);
      path.setAttribute('class', 'v-trackline'); path.setAttribute('fill', 'none'); track.appendChild(path);
      c.skiers.push({ el: el, path: path, d: '', delay: k * 260, sx: o.start.x + (k - 1) * 18, sy: o.start.y, dx: (k - 1) * 54, amp: [1, 0.8, 1.15][k], flip: 1, px: o.start.x, py: o.start.y, rot: 0 });
    }
    var t0 = 0, turns = clamp(Math.round(dist / 380) + 3, 3, 8), burst = false;
    function frame(now) {
      if (!t0) t0 = now;
      var end = o.getEnd(), all = true, lead = null, vw = document.documentElement.clientWidth;
      c.skiers.forEach(function (s, idx) {
        var p = (now - t0 - s.delay) / dur;
        if (p < 0) return;
        if (p < 1) all = false; else p = 1;
        var e = ease(p), ex = end.x + s.dx, ey = end.y - 2;
        var x = s.sx + (ex - s.sx) * e + clamp(Math.abs(ey - s.sy) * 0.14 + 20, 20, 120) * s.amp * Math.sin(Math.PI * turns * p) * Math.pow(1 - p, 0.55);
        var y = s.sy + (ey - s.sy) * e;
        x = clamp(x, 26, vw - 26);
        var vx = x - s.px;
        if (vx > 0.3) s.flip = 1; else if (vx < -0.3) s.flip = -1;
        s.rot += (clamp(vx * 2.4, -24, 24) - s.rot) * 0.25;
        s.el.style.opacity = '1';
        s.el.style.transform = 'translate(' + (x - 22).toFixed(1) + 'px,' + (y - 50).toFixed(1) + 'px) rotate(' + (s.rot * s.flip).toFixed(1) + 'deg) scaleX(' + s.flip + ')';
        s.d += (s.d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); s.path.setAttribute('d', s.d);
        s.px = x; s.py = y;
        if (!lead) lead = { x: x, y: y };
      });
      if (o.follow && lead && !c.userMoved) {
        var want = lead.y - window.innerHeight * 0.45, cur = window.pageYOffset;
        want = clamp(want, 0, Math.max(0, docH() - window.innerHeight));
        window.scrollTo(0, cur + (want - cur) * 0.14);
      }
      if (all) { finish(); return; }
      c.raf = requestAnimationFrame(frame);
    }
    function finish() {
      var end = o.getEnd(), m, dots = '';
      if (o.onArrive) o.onArrive();
      if (!burst && o.burst) {
        burst = true;
        for (m = 0; m < 14; m++) {
          var d = document.createElement('i'), a = Math.PI * (1 + m / 13), r = 34 + rnd(m + 2) * 44;
          d.className = 'v-pop'; d.style.left = end.x + 'px'; d.style.top = (end.y - 8) + 'px';
          d.style.background = [C.coral, C.pink, C.teal, '#fff', C.gold][m % 5]; layer.appendChild(d);
          if (d.animate && !reduce) d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * r) + 'px,' + (Math.sin(a) * r * 0.9) + 'px) scale(.4)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        }
      }
      setTimeout(function () {
        if (current !== c) return;
        if (layer.animate) { var an = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }); an.onfinish = function () { if (current === c) { stop(c); current = null; } }; }
        else { stop(c); current = null; }
      }, o.hold || 1400);
      if (o.done) o.done();
    }
    c.raf = requestAnimationFrame(frame);
  }

  function go(i, btn) {
    var h = cfg.houses[i], r = btn.getBoundingClientRect(), start = { x: r.left + r.width / 2 + window.pageXOffset, y: r.top + r.height * 0.62 + window.pageYOffset };
    var target = samePage(h) ? document.getElementById(h.id) : null;
    live('Skiing to ' + h.label);
    if (samePage(h) && !target) return;
    if (reduce) {
      if (target) { jump(target); } else { location.href = page(h) + '#' + h.id; }
      return;
    }
    if (target) {
      reveal(target);
      run({
        start: start, follow: true, burst: true,
        getEnd: function () { var b = target.getBoundingClientRect(); return { x: clamp(b.left + 30 + window.pageXOffset, 60, window.innerWidth - 150), y: b.top + window.pageYOffset }; },
        onArrive: function () { flash(target); },
        done: function () {
          setTimeout(function () {
            var b = target.getBoundingClientRect();
            if ((b.top < 70 || b.top > window.innerHeight * 0.7) && !(current && current.userMoved)) jump(target);
            try { history.replaceState(null, '', '#' + h.id); } catch (e) { /* file:// */ }
          }, 500);
        }
      });
    } else {
      try { sessionStorage.setItem('village-run', JSON.stringify({ i: i, t: Date.now() })); } catch (e) { /* private mode */ }
      run({
        start: start, follow: true, hold: 600,
        getEnd: function () { return { x: start.x, y: start.y + Math.min(window.innerHeight * 0.8, 520) }; },
        done: function () { setTimeout(function () { location.href = page(h) + '#' + h.id; }, 900); }
      });
    }
  }

  /* arriving from another page: replay the run from the village to the target */
  function arrive() {
    var raw = null, info = null, hash = decodeURIComponent((location.hash || '').slice(1));
    try { raw = sessionStorage.getItem('village-run'); sessionStorage.removeItem('village-run'); } catch (e) { /* ignore */ }
    try { info = raw ? JSON.parse(raw) : null; } catch (e) { info = null; }
    var target = hash ? document.getElementById(hash) : null;
    if (!hash) return;
    if (!info || Date.now() - info.t > 15000 || !cfg.houses[info.i] || reduce) {
      var tries0 = 0, wait0 = setInterval(function () {
        target = document.getElementById(hash);
        if (target && target.getBoundingClientRect().height > 0) { clearInterval(wait0); reveal(target); setTimeout(function () { flash(target); }, 300); }
        if (++tries0 > 30) clearInterval(wait0);
      }, 100);
      return;
    }
    var btn = mount.querySelectorAll('.house')[info.i], tries = 0;
    window.scrollTo(0, 0);
    var wait = setInterval(function () {
      target = document.getElementById(hash); tries++;
      var ready = target && target.getBoundingClientRect().height > 0 && (tries > 6 || document.readyState === 'complete');
      if (!ready && tries <= 30) return;
      clearInterval(wait);
      if (!target) return;
      reveal(target);
      window.scrollTo(0, 0);
      var r = btn.getBoundingClientRect(), start = { x: r.left + r.width / 2 + window.pageXOffset, y: r.top + r.height * 0.62 + window.pageYOffset };
      live('Skiing to ' + cfg.houses[info.i].label);
      run({
        start: start, follow: true, burst: true,
        getEnd: function () { var b = target.getBoundingClientRect(); return { x: clamp(b.left + 30 + window.pageXOffset, 60, window.innerWidth - 150), y: b.top + window.pageYOffset }; },
        onArrive: function () { flash(target); }
      });
    }, 100);
  }

  /* the big number in the red card on each page */
  function keystat() {
    var key = document.body.getAttribute('data-page'), spec = cfg.keystat && cfg.keystat[key], card = document.getElementById('keystat');
    if (!spec || !card) return;
    fetch('data/status.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (s) {
      var v = spec(s);
      card.querySelector('.k-label').textContent = v.label;
      card.querySelector('.k-num').textContent = v.num;
      card.querySelector('.k-sub').textContent = v.sub;
    }).catch(function () { card.querySelector('.k-sub').textContent = 'Waiting for the first run'; });
  }

  keystat();
  if (document.readyState === 'complete') arrive(); else window.addEventListener('load', arrive);
  window.VillageDebug = { go: function (i) { go(i, mount.querySelectorAll('.house')[i]); } };
})();
