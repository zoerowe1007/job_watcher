/* Job Watcher game settings: where progress is saved and the badges that belong to this site. */
window.GAME_CONFIG = {
  key: 'jobwatcher.game.v1',
  badges: [
    { id: 'first-star', title: 'First Star', desc: 'Shortlist a posting', test: function (s) { return Object.keys(s.site.starAwarded || {}).length >= 1; } },
    { id: 'stars-10', title: 'Ten on the List', desc: 'Shortlist 10 different postings', test: function (s) { return Object.keys(s.site.starAwarded || {}).length >= 10; } },
    { id: 'goal-1', title: 'Goal Getter', desc: 'Reach your weekly shortlist goal', test: function (s) { return Object.keys((s.site.goal || {}).done || {}).length >= 1; } },
    { id: 'goal-3', title: 'Three Weeks Strong', desc: 'Reach the weekly goal in 3 different weeks', test: function (s) { return Object.keys((s.site.goal || {}).done || {}).length >= 3; } },
    { id: 'applied-1', title: 'First Application', desc: 'Mark a posting as applied', test: function (s) { return Object.keys(s.site.appliedAwarded || {}).length >= 1; } },
    { id: 'applied-5', title: 'Five Down', desc: 'Apply to 5 different postings', test: function (s) { return Object.keys(s.site.appliedAwarded || {}).length >= 5; } },
    { id: 'applied-streak-3', title: 'On a Roll', desc: 'Apply on 3 days in a row', test: function (s) { return (s.site.appliedBest || 0) >= 3; } },
    { id: 'pick-3', title: 'Pick of the Day', desc: 'Open the daily pick on 3 different days', test: function (s) { return Object.keys((s.site.pick || {}).checked || {}).length >= 3; } }
  ]
};
