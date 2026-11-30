/* Game layer shared by both sites: trail stamps, a daily streak, points with levels, badges,
   and the progress bar under the village. Everything is saved in this browser only (localStorage).
   Each site gives its own settings in window.GAME_CONFIG (storage key, extra badges, points text). */
(function (root) {
  'use strict';
  var LEVELS = [[0, 'Snow Pup'], [40, 'Trail Scout'], [120, 'Slope Analyst'], [260, 'Powder Pro'], [500, 'Summit Champion']];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayNum(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  function fromDay(n) { return new Date(n * 86400000).toISOString().slice(0, 10); }

  var Calc = {
    today: today, dayNum: dayNum, fromDay: fromDay,
    /* the streak after a visit on day t: same day keeps it, the next day adds one, a gap starts again at 1 */
    streakNext: function (st, t) {
      if (!st || !st.last) return { last: t, count: 1, best: 1 };
      if (st.last === t) return st;
      var count = dayNum(t) - dayNum(st.last) === 1 ? st.count + 1 : 1;
      return { last: t, count: count, best: Math.max(st.best || 0, count) };
    },
    levelFor: function (points) {
      var i = 0, k;
      for (k = 0; k < LEVELS.length; k++) if (points >= LEVELS[k][0]) i = k;
      var nxt = LEVELS[i + 1] || null;
      return { index: i, name: LEVELS[i][1], min: LEVELS[i][0], next: nxt ? nxt[0] : null, nextName: nxt ? nxt[1] : null,
        pct: nxt ? Math.round((points - LEVELS[i][0]) / (nxt[0] - LEVELS[i][0]) * 100) : 100 };
    },
    /* Monday of the week that contains the date, as YYYY-MM-DD */
    weekStart: function (s) { var n = dayNum(s); return fromDay(n - ((n + 3) % 7)); },
    LEVELS: LEVELS
  };
  root.GameCalc = Calc;

  var cfg = root.GAME_CONFIG;
  if (!cfg || typeof document === 'undefined') return;

  var DAILY_FLAKE_POINTS = 60;
  function fresh() { return { v: 1, stamps: [], streak: {}, points: 0, catches: 0, flakeDay: { d: '', n: 0 }, badges: {}, site: {} }; }
  var state = fresh();
  try { var raw = JSON.parse(localStorage.getItem(cfg.key) || 'null'); if (raw && raw.v === 1) state = Object.assign(fresh(), raw); } catch (e) { /* blocked or damaged: start fresh */ }
  var houses = (root.VILLAGE_CONFIG && root.VILLAGE_CONFIG.houses) || [];
  var SHARED = [
    { id: 'first-stamp', title: 'First Tracks', desc: 'Visit a house in the village', test: function (s) { return s.stamps.length >= 1; } },
    { id: 'all-stamps', title: 'Village Hero', desc: 'Visit every house', test: function (s) { return houses.length > 0 && s.stamps.length >= houses.length; } },
    { id: 'streak-3', title: 'Three in a Row', desc: 'Visit three days in a row', test: function (s) { return (s.streak.best || 0) >= 3; } },
    { id: 'streak-7', title: 'Week Warrior', desc: 'Visit seven days in a row', test: function (s) { return (s.streak.best || 0) >= 7; } },
    { id: 'snow-25', title: 'Snow Catcher', desc: 'Catch 25 snowflakes', test: function (s) { return s.catches >= 25; } },
    { id: 'snow-100', title: 'Blizzard', desc: 'Catch 100 snowflakes', test: function (s) { return s.catches >= 100; } },
    { id: 'level-3', title: 'Halfway Up', desc: 'Reach level 3', test: function (s) { return Calc.levelFor(s.points).index >= 2; } }
  ];
  var BADGES = SHARED.concat(cfg.badges || []);
  var toasts = [], showing = false, bar = null, toastEl = null;

  function save() { try { localStorage.setItem(cfg.key, JSON.stringify(state)); } catch (e) { /* storage blocked */ } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function toast(html) {
    toasts.push(html);
    if (!showing) next();
  }
  function next() {
    if (!toasts.length) { showing = false; return; }
    showing = true;
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'game-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = toasts.shift(); toastEl.classList.add('on');
    setTimeout(function () { toastEl.classList.remove('on'); setTimeout(next, 250); }, 2800);
  }

  function checkBadges() {
    BADGES.forEach(function (b) {
      if (!state.badges[b.id] && b.test(state, Calc)) {
        state.badges[b.id] = today();
        toast('<b>Badge unlocked</b> ' + esc(b.title) + '<small>' + esc(b.desc) + '</small>');
      }
    });
  }
  function change() {
    var lv = Calc.levelFor(state.points).index;
    if (lv !== (state._lv == null ? lv : state._lv)) toast('<b>Level up</b> ' + esc(Calc.levelFor(state.points).name));
    state._lv = lv;
    checkBadges(); save(); render();
    root.dispatchEvent(new CustomEvent('game:update', { detail: { stamps: state.stamps.length, points: state.points } }));
  }

  function flame() { return '<svg viewBox="0 0 16 20" width="14" height="17" aria-hidden="true"><path d="M8 1c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3-1-6 1-9z" fill="currentColor"/></svg>'; }
  function flake() { return '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M10 1v18M2.200 5.500l15.600 9M2.200 14.500l15.600-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'; }

  function render() {
    if (!bar) return;
    var lv = Calc.levelFor(state.points), earned = BADGES.filter(function (b) { return state.badges[b.id]; }).length, open = !bar.querySelector('.gb-panel[hidden]') && bar.querySelector('.gb-panel');
    var stamps = houses.map(function (h, i) {
      var on = state.stamps.indexOf(i) !== -1;
      return '<span class="gb-stamp' + (on ? ' on' : '') + '" title="' + esc(h.label) + (on ? ': visited' : ': not visited yet') + '"><svg viewBox="0 0 22 20" width="22" height="20" aria-hidden="true"><path d="M2 10 11 2l9 8v9H2z"/><rect x="9" y="12" width="4" height="7"/></svg></span>';
    }).join('');
    var hint = state.stamps.length >= houses.length ? 'Village complete' : (state.stamps.length < 2 ? 'Visit 2 houses: lights on the tree' : state.stamps.length < 3 ? 'Visit 3: northern lights' : state.stamps.length < 4 ? 'Visit 4: a flying sleigh' : 'Visit all ' + houses.length + ': fireworks');
    bar.innerHTML =
      '<div class="gb-group" aria-label="Houses visited"><div class="gb-stamps">' + stamps + '</div><small>' + esc(hint) + '</small></div>' +
      '<div class="gb-group"><span class="gb-big">' + flame() + ' ' + (state.streak.count || 0) + '</span><small>day streak</small></div>' +
      '<div class="gb-group gb-level"><span class="gb-big">' + esc(lv.name) + '</span><span class="gb-meter"><i style="width:' + lv.pct + '%"></i></span><small>' + state.points + ' points' + (lv.next ? ' · ' + (lv.next - state.points) + ' to ' + esc(lv.nextName) : ' · top level') + '</small></div>' +
      '<div class="gb-group gb-snow"><span class="gb-big">' + flake() + ' ' + state.catches + '</span><small>flakes caught</small></div>' +
      '<button type="button" class="gb-badges" aria-expanded="' + (open ? 'true' : 'false') + '">Badges ' + earned + '/' + BADGES.length + '</button>' +
      '<div class="gb-panel"' + (open ? '' : ' hidden') + '><ul>' + BADGES.map(function (b) {
        var d = state.badges[b.id];
        return '<li class="' + (d ? 'got' : 'locked') + '"><span class="gb-medal" aria-hidden="true">' + (d ? '★' : '·') + '</span><span><b>' + esc(b.title) + '</b><small>' + esc(b.desc) + (d ? ' · ' + d : '') + '</small></span></li>';
      }).join('') + '</ul></div>';
    var k = document.getElementById('keystat');
    if (k && k.hasAttribute('data-game')) {
      k.querySelector('.k-label').textContent = 'Your points'; k.querySelector('.k-num').textContent = String(state.points);
      k.querySelector('.k-sub').textContent = lv.name + (lv.next ? ' · ' + (lv.next - state.points) + ' to ' + lv.nextName : '');
    }
  }

  var Game = {
    get: function () { return state; },
    today: today,
    calc: Calc,
    badges: BADGES,
    /* add points (and a short toast saying why) */
    points: function (n, why) {
      if (!n) return;
      state.points += n;
      if (why) toast('<b>+' + n + '</b> ' + esc(why));
      change();
    },
    stamp: function (i) {
      if (state.stamps.indexOf(i) !== -1) return;
      state.stamps.push(i); state.points += 5;
      toast('<b>Stamp ' + state.stamps.length + '/' + houses.length + '</b> ' + esc(houses[i] ? houses[i].label : 'House') + '<small>+5 points</small>');
      change();
    },
    catchFlakes: function (n, pts) {
      var d = today(), room;
      if (state.flakeDay.d !== d) state.flakeDay = { d: d, n: 0 };
      room = Math.max(0, DAILY_FLAKE_POINTS - state.flakeDay.n);
      var give = Math.min(pts, room);
      state.catches += n; state.flakeDay.n += give; state.points += give;
      change();
    },
    /* call after changing Game.get().site so badges, the bar and listeners update */
    change: change,
    toast: toast
  };
  root.Game = Game;

  /* build the bar under the village */
  var mount = document.getElementById('village');
  if (mount) {
    bar = document.createElement('div'); bar.className = 'gamebar'; bar.id = 'gamebar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Your progress');
    mount.parentNode.insertBefore(bar, mount.nextSibling);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.gb-badges'); if (!b) return;
      var p = bar.querySelector('.gb-panel'), show = p.hidden;
      p.hidden = !show; b.setAttribute('aria-expanded', show ? 'true' : 'false');
    });
  }
  /* the first visit of a day: streak and a few points */
  var t = today();
  if (state.streak.last !== t) {
    state.streak = Calc.streakNext(state.streak, t);
    state.points += 3;
    if (state.streak.count > 1) toast('<b>' + state.streak.count + '-day streak</b> welcome back<small>+3 points</small>');
  }
  state._lv = Calc.levelFor(state.points).index;
  change();
})(typeof window !== 'undefined' ? window : globalThis);
