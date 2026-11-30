/* Goals, applications and the daily pick for the Play page.
   The pure rules (goalProgress, appliedStats, todaysPick) are tested by tests/play_check.mjs;
   the rest saves into the browser through the Game object (assets/game.js). */
(function (root) {
  'use strict';
  var JW = root.JW, Calc = root.GameCalc;

  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  var P = JW.play = {
    hash: hash,

    /* How many different postings were shortlisted since the Monday of this week */
    goalProgress: function (log, today, target) {
      var start = Calc.weekStart(today), ids = {};
      (log || []).forEach(function (e) { if (e.date >= start) ids[e.id] = 1; });
      var n = Object.keys(ids).length;
      return { week: start, count: n, target: target, pct: Math.min(100, Math.round(n / target * 100)), done: n >= target };
    },

    /* Totals for the applied list: all time, this week, and days in a row (counting back from today or yesterday) */
    appliedStats: function (applied, today) {
      var start = Calc.weekStart(today), days = {}, week = 0;
      (applied || []).forEach(function (a) { days[a.date] = 1; if (a.date >= start) week++; });
      var d = Calc.dayNum(today), streak = 0;
      if (!days[today]) d -= 1;
      while (days[Calc.fromDay(d)]) { streak++; d -= 1; }
      return { total: (applied || []).length, week: week, streak: streak };
    },

    /* One new posting a day, preferring my role. The same day always gives the same posting. */
    todaysPick: function (rows) {
      var latest = '', first = '', open;
      rows.forEach(function (r) { if (r.last_seen > latest) latest = r.last_seen; });
      open = rows.filter(function (r) { return r.status === 'open' && !r.first_run; });
      open.forEach(function (r) { if (r.first_seen > first) first = r.first_seen; });
      var fresh = open.filter(function (r) { return r.first_seen === first; });
      var role = fresh.filter(function (r) { return r.in_role; }), list = role.length ? role : fresh;
      if (!list.length) return null;
      list.sort(function (a, b) { return a.posting_id < b.posting_id ? -1 : a.posting_id > b.posting_id ? 1 : 0; });
      return list[hash(latest + first) % list.length];
    },

    /* ----- saved state (needs the Game object) ----- */
    site: function () {
      var s = root.Game.get().site;
      s.starLog = s.starLog || []; s.starAwarded = s.starAwarded || {}; s.applied = s.applied || []; s.appliedAwarded = s.appliedAwarded || {};
      s.goal = s.goal || { target: 5, done: {} }; s.pick = s.pick || { checked: {} }; s.appliedBest = s.appliedBest || 0;
      return s;
    },
    isApplied: function (id) { return !!root.Game && P.site().applied.some(function (a) { return a.id === id; }); },

    /* a posting was starred or unstarred (called by JW.shortlist.toggle) */
    onStar: function (id, on) {
      if (!root.Game) return;
      var s = P.site(), today = root.Game.today(), gain = 0, why = [];
      s.starLog = s.starLog.filter(function (e) { return e.id !== id; });
      if (on) {
        s.starLog.push({ id: id, date: today });
        if (!s.starAwarded[id]) { s.starAwarded[id] = today; gain += 2; why.push('Shortlisted'); }
        var g = P.goalProgress(s.starLog, today, s.goal.target);
        if (g.done && !s.goal.done[g.week]) { s.goal.done[g.week] = today; gain += 20; why = ['Weekly goal reached']; }
      }
      if (gain) root.Game.points(gain, why[0]); else root.Game.change();
    },

    /* the "Mark applied" button; info = {id, title, employer, location, url} */
    toggleApplied: function (info) {
      var s = P.site(), today = root.Game.today(), i, on;
      for (i = 0; i < s.applied.length; i++) if (s.applied[i].id === info.id) break;
      on = i === s.applied.length;
      if (on) {
        s.applied.push({ id: info.id, title: info.title, employer: info.employer, location: info.location || '', url: info.url || '', date: today });
        s.appliedBest = Math.max(s.appliedBest, P.appliedStats(s.applied, today).streak);
        if (!s.appliedAwarded[info.id]) { s.appliedAwarded[info.id] = today; root.Game.points(10, 'Application logged'); return on; }
      } else { s.applied.splice(i, 1); }
      root.Game.change();
      return on;
    },

    /* opening the daily pick counts once per day */
    pickChecked: function (id) {
      var s = P.site(), today = root.Game.today();
      if (s.pick.checked[today]) return;
      s.pick.checked[today] = id;
      root.Game.points(5, 'Checked today’s pick');
    }
  };

  /* every "Mark applied" button, on any page */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.applied-btn');
    if (!b || !root.Game) return;
    var on = P.toggleApplied({ id: b.getAttribute('data-id'), title: b.getAttribute('data-title'), employer: b.getAttribute('data-employer'), location: b.getAttribute('data-location'), url: b.getAttribute('data-url') });
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '✓ Applied' : 'Mark applied';
    root.dispatchEvent(new CustomEvent('applied:change'));
  });
})(typeof window !== 'undefined' ? window : globalThis);
