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
    teal: '#2f6b62', tealDark: '#24544d', win: '#ffd98a', trunk: '#6b3b2e', skin: '#f6cfb5', gold: '#ffd36b',
    door: '#8c3b3f', farPine: '#79ada3', shutter: '#e2655a', bow: '#d9363e', berry: '#d9363e', ice: '#fdf2f0', edge: '#e7a9a4', glow: '#ffe2a0',
    jackets: [['#e2655a', '#fbeede'], ['#2f6b62', '#f3a6a6'], ['#f2b84b', '#6b2a2e']] };
  var pk; for (pk in (cfg.palette || {})) C[pk] = cfg.palette[pk];
  var JACKETS = C.jackets;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(v, t) { return (v / t * 100).toFixed(3); }
  function rnd(seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }

  /* ---------- drawing ---------- */
  function dims(s) {
    if (s === 'tall') return { w: 66, wh: 88, rh: 34 };
    if (s === 'chalet') return { w: 114, wh: 46, rh: 30 };
    return { w: 90, wh: 56, rh: 42 };
  }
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
  function sparkle(x, y, r, cls, delay) {
    return '<path class="' + cls + '" style="animation-delay:' + delay + 's" d="M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) +
      'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="#fff" stroke="' + C.edge + '" stroke-width=".6"/>';
  }
  function bow(x, y, col) {
    return '<polygon points="' + x + ',' + y + ' ' + (x - 6) + ',' + (y - 4) + ' ' + (x - 6) + ',' + (y + 4) + '" fill="' + col + '"/><polygon points="' + x + ',' + y + ' ' + (x + 6) + ',' + (y - 4) + ' ' + (x + 6) + ',' + (y + 4) + '" fill="' + col + '"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="' + col + '" stroke="#fff" stroke-width=".8"/>';
  }
  function bigTree(x, b, h) {
    var g = '<circle cx="' + x + '" cy="' + (b - h - 4) + '" r="22" fill="' + C.gold + '" opacity=".28" class="bulb"/>' + pine(x, b, h, 4, C.teal), cols = [C.coral, C.pink, C.cream, C.gold], i, ox, oy, a;
    for (i = 0; i < 3; i++) {
      var y0 = b - h * (0.28 + i * 0.2), sp = h * (0.22 - i * 0.05);
      g += '<path d="M' + (x - sp) + ' ' + y0 + 'Q' + (x - sp / 2) + ' ' + (y0 + 12) + ' ' + x + ' ' + (y0 - 2) + 'Q' + (x + sp / 2) + ' ' + (y0 - 14) + ' ' + (x + sp) + ' ' + (y0 - 8) + '" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>';
      g += '<path d="M' + (x - sp) + ' ' + (y0 + 3) + 'Q' + (x - sp / 2) + ' ' + (y0 + 15) + ' ' + x + ' ' + (y0 + 1) + 'Q' + (x + sp / 2) + ' ' + (y0 - 11) + ' ' + (x + sp) + ' ' + (y0 - 5) + '" fill="none" stroke="' + C.gold + '" stroke-width="1.4" stroke-dasharray="1.5 5" stroke-linecap="round"/>';
    }
    for (i = 0; i < 24; i++) {
      oy = b - h * (0.16 + 0.66 * rnd(i + 3)); ox = x + (rnd(i + 40) - 0.5) * h * 0.46 * (1 - (b - oy) / h * 0.78);
      g += '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="' + (i % 3 ? 3.4 : 4.4) + '" fill="' + cols[i % 4] + '" stroke="#fff" stroke-width=".7"/>';
      g += '<circle cx="' + (ox - 1).toFixed(1) + '" cy="' + (oy - 1.2).toFixed(1) + '" r="1" fill="#fff" opacity=".8"/>';
    }
    var sy = b - h - 4, p = [], k;
    for (k = 0; k < 10; k++) { var r = k % 2 ? 4.5 : 10; a = -Math.PI / 2 + k * Math.PI / 5; p.push((x + r * Math.cos(a)).toFixed(1) + ',' + (sy + r * Math.sin(a)).toFixed(1)); }
    return g + '<polygon points="' + p.join(' ') + '" fill="' + C.gold + '" stroke="#fff" stroke-width="1"/>';
  }
  function person(x, b, coat, hat) {
    return '<g><rect x="' + (x - 4) + '" y="' + (b - 15) + '" width="8" height="12" rx="3.5" fill="' + coat + '"/>' +
      '<rect x="' + (x - 3) + '" y="' + (b - 4) + '" width="6" height="4" rx="1.5" fill="#4a2a2a"/>' +
      '<circle cx="' + x + '" cy="' + (b - 18.5) + '" r="3.8" fill="' + C.skin + '"/>' +
      '<path d="M' + (x - 4) + ' ' + (b - 19.5) + 'a4 4 0 0 1 8 0z" fill="' + hat + '"/><circle cx="' + x + '" cy="' + (b - 24) + '" r="1.5" fill="#fff"/></g>';
  }
  function snowman(x, b) {
    var st = ' fill="#fff" stroke="' + C.edge + '" stroke-width="1.2"';
    return '<g><ellipse cx="' + x + '" cy="' + (b + 1) + '" rx="16" ry="4" fill="var(--shade)"/>' +
      '<path d="M' + (x - 14) + ' ' + (b - 22) + 'L' + (x - 24) + ' ' + (b - 32) + 'M' + (x + 14) + ' ' + (b - 22) + 'L' + (x + 24) + ' ' + (b - 30) + '" stroke="' + C.trunk + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="' + x + '" cy="' + (b - 9) + '" r="10"' + st + '/><circle cx="' + x + '" cy="' + (b - 25) + '" r="7.6"' + st + '/><circle cx="' + x + '" cy="' + (b - 37) + '" r="5.6"' + st + '/>' +
      '<rect x="' + (x - 6) + '" y="' + (b - 47) + '" width="12" height="7" rx="1" fill="' + C.rim + '"/><rect x="' + (x - 8.5) + '" y="' + (b - 41) + '" width="17" height="2.6" rx="1.3" fill="' + C.rim + '"/>' +
      '<polygon points="' + x + ',' + (b - 37) + ' ' + (x + 8) + ',' + (b - 35.5) + ' ' + x + ',' + (b - 34.5) + '" fill="#f08a3c"/>' +
      '<circle cx="' + (x - 2.2) + '" cy="' + (b - 39) + '" r=".9" fill="#222"/><circle cx="' + (x + 2.2) + '" cy="' + (b - 39) + '" r=".9" fill="#222"/>' +
      '<circle cx="' + x + '" cy="' + (b - 27) + '" r="1.1" fill="#222"/><circle cx="' + x + '" cy="' + (b - 22) + '" r="1.1" fill="#222"/><circle cx="' + x + '" cy="' + (b - 10) + '" r="1.1" fill="#222"/>' +
      '<path d="M' + (x - 6) + ' ' + (b - 31) + 'Q' + x + ' ' + (b - 27) + ' ' + (x + 6) + ' ' + (b - 31) + 'L' + (x + 9) + ' ' + (b - 21) + '" fill="none" stroke="' + C.coral + '" stroke-width="3" stroke-linecap="round"/></g>';
  }
  function lamp(x, b, n) {
    return '<g><circle cx="' + x + '" cy="' + (b - 56) + '" r="20" fill="' + C.glow + '" opacity=".3" class="bulb" style="animation-delay:' + n + 's"/>' +
      '<rect x="' + (x - 2) + '" y="' + (b - 50) + '" width="4" height="50" fill="#3a2c2c"/><rect x="' + (x - 5) + '" y="' + (b - 3) + '" width="10" height="3" rx="1.5" fill="#3a2c2c"/>' +
      '<rect x="' + (x - 6.5) + '" y="' + (b - 64) + '" width="13" height="14" rx="2" fill="' + C.win + '" stroke="#3a2c2c" stroke-width="2"/>' +
      '<path d="M' + (x - 9) + ' ' + (b - 64) + 'Q' + x + ' ' + (b - 76) + ' ' + (x + 9) + ' ' + (b - 64) + 'Z" fill="#fff" stroke="' + C.edge + '" stroke-width="1"/></g>';
  }
  function gift(x, b, w, h, col, rib) {
    return '<g><rect x="' + x + '" y="' + (b - h) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + col + '"/><rect x="' + (x + w / 2 - 1.8) + '" y="' + (b - h) + '" width="3.6" height="' + h + '" fill="' + rib + '"/>' +
      '<rect x="' + x + '" y="' + (b - h / 2 - 1.8) + '" width="' + w + '" height="3.6" fill="' + rib + '"/>' + bow(x + w / 2, b - h - 1, rib) +
      '<path d="M' + (x - 1) + ' ' + (b - h) + 'h' + (w + 2) + '" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  function fence(x0, b, n) {
    var FC = C.blush;
    var g = '<g><rect x="' + x0 + '" y="' + (b - 12) + '" width="' + (n * 10 + 2) + '" height="2.6" fill="' + FC + '" stroke="' + C.edge + '" stroke-width=".8"/><rect x="' + x0 + '" y="' + (b - 5) + '" width="' + (n * 10 + 2) + '" height="2.6" fill="' + FC + '" stroke="' + C.edge + '" stroke-width=".8"/>', i;
    for (i = 0; i < n; i++) g += '<path d="M' + (x0 + 2 + i * 10) + ' ' + b + 'V' + (b - 15) + 'L' + (x0 + 5.5 + i * 10) + ' ' + (b - 19) + 'L' + (x0 + 9 + i * 10) + ' ' + (b - 15) + 'V' + b + 'Z" fill="' + FC + '" stroke="' + C.edge + '" stroke-width=".8"/>' +
      '<path d="M' + (x0 + 1 + i * 10) + ' ' + (b - 16) + 'Q' + (x0 + 5.5 + i * 10) + ' ' + (b - 24) + ' ' + (x0 + 10 + i * 10) + ' ' + (b - 16) + 'Z" fill="#fff"/>';
    return g + '</g>';
  }
  function cane(x, b) {
    var d = 'M' + x + ' ' + b + 'V' + (b - 15) + 'q0 -7 6 -7 q6 0 6 6';
    return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + C.bow + '" stroke-width="3.6" stroke-dasharray="2.6 3.4"/>';
  }
  function windowAt(x, y, w, h, n) {
    return '<g><rect x="' + (x - 4) + '" y="' + y + '" width="3.4" height="' + h + '" rx="1" fill="' + C.shutter + '"/><rect x="' + (x + w + 0.6) + '" y="' + y + '" width="3.4" height="' + h + '" rx="1" fill="' + C.shutter + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + C.win + '" class="win" style="animation-delay:' + (n * 0.9).toFixed(1) + 's"/>' +
      '<path d="M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h / 2) + 'h' + w + '" stroke="' + C.maroon + '" stroke-width="1.4"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="none" stroke="' + C.maroon + '" stroke-width="1.6"/>' +
      '<path d="M' + (x - 2) + ' ' + (y + h + 4) + 'h' + (w + 4) + '" stroke="' + C.trunk + '" stroke-width="3" stroke-linecap="round"/><rect x="' + (x - 3) + '" y="' + (y + h + 1.5) + '" width="' + (w + 6) + '" height="3" rx="1.5" fill="#fff"/></g>';
  }
  function house(i, h) {
    var s = h.style, x = h.x, b = h.base, D = dims(s), w = D.w, wh = D.wh, rh = D.rh, ov = 8;
    var l = x - w / 2, r = x + w / 2, top = b - wh, ap = top - rh, g = '<g class="h" id="vh' + i + '">', n = i * 3, k;
    g += '<ellipse cx="' + x + '" cy="' + (b + 3) + '" rx="' + (w / 2 + 16) + '" ry="7" fill="var(--shade)"/>';
    var cx = x + w * 0.16 + 6;
    g += '<g class="smoke">';
    for (k = 0; k < 3; k++) g += '<circle cx="' + cx + '" cy="' + (ap - 12) + '" r="5" fill="#fff" stroke="' + C.edge + '" stroke-width=".8" style="animation-delay:' + (k * 1.4 + i * 0.5).toFixed(1) + 's"/>';
    g += '</g>';
    g += '<rect x="' + (x + w * 0.16) + '" y="' + (ap - 4) + '" width="12" height="' + (rh + 2) + '" fill="' + C.maroon + '"/><rect x="' + (x + w * 0.16 - 2) + '" y="' + (ap - 9) + '" width="16" height="6" rx="3" fill="#fff"/>';
    g += '<rect x="' + l + '" y="' + top + '" width="' + w + '" height="' + wh + '" fill="' + h.wall + '"/>';
    for (k = 1; k < Math.floor(wh / 11); k++) g += '<path d="M' + l + ' ' + (top + k * 11) + 'h' + w + '" stroke="#000" stroke-opacity=".05" stroke-width="1"/>';
    g += '<rect x="' + l + '" y="' + (b - 5) + '" width="' + w + '" height="5" fill="#000" fill-opacity=".1"/>';
    g += '<polygon points="' + (l - ov) + ',' + (top + 1) + ' ' + x + ',' + ap + ' ' + (r + ov) + ',' + (top + 1) + '" fill="' + C.maroon + '"/>';
    for (k = 1; k < 4; k++) g += '<path d="M' + (x - (w / 2 + ov) * k / 4) + ' ' + (ap + rh * (1 - k / 4)) + 'L' + (x + (w / 2 + ov) * k / 4) + ' ' + (ap + rh * (1 - k / 4)) + '" stroke="#000" stroke-opacity=".12" stroke-width="1.2"/>';
    g += '<rect x="' + (l - ov) + '" y="' + (top - 1) + '" width="' + (w + ov * 2) + '" height="5" rx="2" fill="' + C.rim + '"/>';
    var t = 0.62, Rx = x + (r + ov - x) * t + 2, Ry = ap + rh * t, Lx = x - (Rx - x), d = Rx - Lx, sn = 'M' + x + ' ' + (ap - 3) + 'L' + Rx + ' ' + Ry;
    for (k = 0; k < 4; k++) sn += 'Q' + (Rx - d * (k + 0.5) / 4) + ' ' + (Ry + 11) + ' ' + (Rx - d * (k + 1) / 4) + ' ' + Ry;
    g += '<path d="' + sn + 'Z" fill="#fff" stroke="' + C.edge + '" stroke-width="1"/>';
    for (k = 0; k <= Math.floor((w + 2 * ov - 8) / 7); k++) {
      var ix = l - ov + 4 + k * 7, len = 5 + rnd(i * 9 + k) * 8;
      g += '<polygon points="' + (ix - 2.2) + ',' + (top + 4) + ' ' + (ix + 2.2) + ',' + (top + 4) + ' ' + ix + ',' + (top + 4 + len) + '" fill="' + C.ice + '" stroke="' + C.edge + '" stroke-width=".5"/>';
    }
    var door, dy;
    if (s === 'tall') {
      g += windowAt(x - 8, top + 18, 16, 18, n) + windowAt(x - 8, top + 46, 16, 16, n + 1); door = [x - 8, b - 14, 16, 14]; dy = b - 8;
    } else if (s === 'chalet') {
      g += windowAt(l + 9, top + 14, 16, 16, n) + windowAt(r - 25, top + 14, 16, 16, n + 1) + windowAt(x - 8, top + 12, 16, 14, n + 2); door = [x - 8, b - 22, 16, 22]; dy = b - 16;
    } else {
      g += windowAt(l + 11, top + 12, 16, 16, n) + windowAt(r - 27, top + 12, 16, 16, n + 1); door = [x - 8, b - 28, 16, 28]; dy = b - 16;
    }
    g += '<rect x="' + (door[0] - 3) + '" y="' + (door[1] - 3) + '" width="' + (door[2] + 6) + '" height="' + (door[3] + 3) + '" rx="4" fill="' + C.rim + '"/>';
    g += '<rect x="' + door[0] + '" y="' + door[1] + '" width="' + door[2] + '" height="' + door[3] + '" rx="3" fill="' + C.door + '"/><circle cx="' + (x + 4.5) + '" cy="' + (b - door[3] / 2 + 3) + '" r="1.2" fill="' + C.gold + '"/>';
    g += '<rect x="' + (x - 12) + '" y="' + (b - 2) + '" width="24" height="3.4" rx="1.7" fill="#fff"/>';
    g += '<circle cx="' + x + '" cy="' + dy + '" r="5.6" fill="none" stroke="' + C.teal + '" stroke-width="3"/><circle cx="' + (x - 3.4) + '" cy="' + (dy + 2) + '" r="1.1" fill="' + C.berry + '"/><circle cx="' + (x + 3.4) + '" cy="' + (dy + 2) + '" r="1.1" fill="' + C.berry + '"/>' + bow(x, dy + 5.6, C.bow);
    return g + '</g>';
  }
  function lights(a, b2) {
    var Da = dims(a.style), Db = dims(b2.style), x0 = a.x + Da.w / 2 + 6, y0 = a.base - Da.wh + 9, x1 = b2.x - Db.w / 2 - 6, y1 = b2.base - Db.wh + 9, cy = Math.max(y0, y1) + 24, k, g = '', col = [C.coral, C.win, C.pink, C.teal];
    g += '<path d="M' + x0 + ' ' + y0 + 'Q' + ((x0 + x1) / 2) + ' ' + cy + ' ' + x1 + ' ' + y1 + '" fill="none" stroke="' + C.rim + '" stroke-width="1.2"/>';
    for (k = 1; k < 9; k++) {
      var t = k / 9, px = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * ((x0 + x1) / 2) + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
      g += '<circle class="bulb" cx="' + px.toFixed(1) + '" cy="' + (py + 3).toFixed(1) + '" r="6.5" fill="' + col[k % 4] + '" opacity=".28" style="animation-delay:' + (k * 0.3).toFixed(1) + 's"/>' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + (py + 3).toFixed(1) + '" r="2.8" fill="' + col[k % 4] + '" stroke="#fff" stroke-width=".7"/>';
    }
    return g;
  }

  function buildSvg() {
    var s = '<svg class="v-svg" viewBox="0 ' + Y0 + ' ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">', i;
    s += '<circle cx="150" cy="128" r="34" fill="' + C.glow + '" opacity=".3"/><circle cx="150" cy="128" r="19" fill="#fff8e0" stroke="' + C.edge + '" stroke-width="1.2"/>' +
      '<circle cx="144" cy="123" r="3.6" fill="#f1e3bd"/><circle cx="157" cy="133" r="2.6" fill="#f1e3bd"/><circle cx="153" cy="120" r="1.8" fill="#f1e3bd"/>';
    for (i = 0; i < 11; i++) s += sparkle(260 + rnd(i + 90) * 900, 96 + rnd(i + 120) * 60, 3.4 + rnd(i + 5) * 3, 'twinkle', (rnd(i) * 4).toFixed(1));
    s += '<path d="M0 215C140 168 290 196 440 178S740 128 900 176S1110 164 1200 215V320H0Z" fill="var(--hill-far)"/>';
    for (i = 0; i < 14; i++) s += pine(30 + i * 88 + rnd(i) * 40, 205 + 14 * rnd(i + 9) + (i % 3) * 4, 40 + rnd(i + 5) * 16, 3, C.farPine).replace('<g>', '<g opacity=".7">');
    s += '<path d="M0 240C210 196 390 244 610 222S1010 198 1200 240V320H0Z" fill="var(--hill-mid)"/>';
    s += '<path d="M0 268C300 250 520 282 760 266S1110 258 1200 268V320H0Z" fill="var(--ground)"/>';
    s += pine(58, 276, 112, 4, C.tealDark) + pine(128, 272, 72, 3, C.teal) + pine(1058, 272, 76, 3, C.tealDark) + bigTree(1128, 276, 150);
    s += pine(1180, 280, 96, 3, C.teal) + pine(20, 284, 84, 3, C.teal);
    s += lamp(470, 284, 0.4) + lamp(880, 284, 1.2) + fence(655, 288, 8) + snowman(318, 288) + snowman(1044, 291).replace(/^<g>/, '<g transform="translate(1044 291) scale(.8) translate(-1044 -291)">');
    cfg.houses.forEach(function (h, k) { s += house(k, h); });
    for (i = 0; i < cfg.houses.length - 1; i++) s += lights(cfg.houses[i], cfg.houses[i + 1]);
    cfg.houses.forEach(function (h) { if (h.style !== 'tall') s += cane(h.x - 22, h.base + 1) + cane(h.x + 18, h.base + 1); });
    s += gift(1078, 284, 18, 14, C.coral, '#fff') + gift(1098, 286, 14, 11, C.pink, C.bow) + gift(1152, 285, 20, 16, C.cream, C.coral) + gift(1134, 288, 12, 9, C.teal, '#fff');
    s += person(372, 290, C.coral, C.cream) + person(520, 288, C.gold, C.maroon) + person(600, 297, C.pink, C.teal) + person(745, 287, C.teal, C.coral) + person(1012, 289, C.coral, C.cream) + person(1074, 291, C.maroon, C.pink);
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
    '<div class="v-idle" aria-hidden="true">' + skierSvg(JACKETS[0][0], JACKETS[0][1]) + '</div>' +
    '<p class="v-hint"><span class="hd">Click a house and skiers take you there</span><span class="hm">Swipe sideways, tap a house</span></p>' + houses + '</div></div><div class="visually-hidden" role="status" id="v-live"></div>';
  var scroller = mount.querySelector('.v-scroll');
  scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;

  Array.prototype.forEach.call(mount.querySelectorAll('.house'), function (btn) {
    var g = mount.querySelector('#vh' + btn.getAttribute('data-i'));
    function on() { g.classList.add('on'); } function off() { g.classList.remove('on'); }
    btn.addEventListener('mouseenter', on); btn.addEventListener('mouseleave', off); btn.addEventListener('focus', on); btn.addEventListener('blur', off);
    btn.addEventListener('click', function () { go(+btn.getAttribute('data-i'), btn); });
  });

  /* ---------- the snow button ---------- */
  var snowBtn = document.createElement('button');
  snowBtn.type = 'button'; snowBtn.className = 'v-snowbtn'; snowBtn.setAttribute('aria-pressed', 'false');
  snowBtn.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 1v18M2.2 5.5l15.600 9M2.200 14.500l15.600-9M7 2.500L10 5.500l3-3M7 17.500l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Let it snow</span>';
  mount.appendChild(snowBtn);
  var snow = null;
  function snowStop() { if (snow) snow.on = false; }
  function snowStart() {
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), w = 0, h = 0, fl = [], k;
    cv.className = 'v-snowfall'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    var st = { on: true, pile: 0 };
    function size() { w = window.innerWidth; h = window.innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function flake(y) { return { x: Math.random() * w, y: y, r: 1.6 + Math.random() * 3.6, vy: 0.7 + Math.random() * 1.6, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.9 }; }
    size(); window.addEventListener('resize', size);
    var n = reduce ? 50 : clamp(Math.round(w * h / 6000), 100, 280), slow = reduce ? 0.4 : 1;
    for (k = 0; k < n; k++) fl.push(flake(-Math.random() * h));
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var j, f;
      for (j = fl.length - 1; j >= 0; j--) {
        f = fl[j]; f.y += f.vy * slow; f.ph += 0.02; f.x += Math.sin(f.ph) * f.sw * slow;
        if (f.y > h + 6) { if (st.on) { fl[j] = flake(-8); continue; } fl.splice(j, 1); continue; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = C.edge; ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (st.on) st.pile = Math.min(16, st.pile + 0.02); else st.pile = Math.max(0, st.pile - 0.18);
      if (st.pile > 0.3) {
        ctx.beginPath(); ctx.moveTo(0, h);
        for (j = 0; j <= w; j += 10) ctx.lineTo(j, h - st.pile - Math.sin(j * 0.035) * st.pile * 0.22 - Math.sin(j * 0.11) * st.pile * 0.1);
        ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.edge; ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (!st.on && !fl.length && st.pile <= 0.3) { window.removeEventListener('resize', size); if (cv.parentNode) cv.parentNode.removeChild(cv); if (snow === st) snow = null; return; }
      st.raf = requestAnimationFrame(draw);
    }
    st.raf = requestAnimationFrame(draw);
    return st;
  }
  snowBtn.addEventListener('click', function () {
    var on = !(snow && snow.on);
    if (on) { if (snow) { snow.on = true; } else { snow = snowStart(); } } else { snowStop(); }
    snowBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    snowBtn.querySelector('span').textContent = on ? 'Stop the snow' : 'Let it snow';
    live(on ? 'It is snowing' : 'The snow is stopping');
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
