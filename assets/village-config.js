/* Job Watcher village: the five houses and where their skiers go.
   page = which page the target is on, id = the element the skiers stop at. */
window.VILLAGE_CONFIG = {
  /* frost colorway (blues and greens) so this site is easy to tell apart from Data Tracker */
  palette: {
    coral: '#2a9d8f', pink: '#9fd0e8', blush: '#d9eef7', cream: '#f1fbf7', maroon: '#1f3d5c', rim: '#14293f',
    teal: '#2f7d5b', tealDark: '#1f5f4a', door: '#2c5b7a', farPine: '#8dbfb0', shutter: '#2a9d8f', bow: '#2a8fc0', berry: '#f2b84b',
    ice: '#eef8fc', edge: '#8cc3d8', glow: '#e6f6ff', trunk: '#5b4638',
    jackets: [['#2a9d8f', '#f1fbf7'], ['#1f6f9a', '#9fd0e8'], ['#f2b84b', '#1f3d5c']]
  },
  houses: [
    { label: 'New jobs',      page: 'index.html',  id: 'new-h',       x: 170, base: 268, style: 'gable',  wall: '#9fd0e8' },
    { label: 'Employers',     page: 'index.html',  id: 'employers-h', x: 334, base: 270, style: 'tall',   wall: '#f1fbf7' },
    { label: 'Find a job',    page: 'browse.html', id: 'finder',      x: 498, base: 268, style: 'chalet', wall: '#3aa08f' },
    { label: 'Hiring pace',   page: 'market.html', id: 'h1',          x: 662, base: 270, style: 'gable',  wall: '#f1fbf7' },
    { label: 'How long open', page: 'market.html', id: 'h4',          x: 826, base: 268, style: 'tall',   wall: '#bfe3f2' },
    { label: 'Play',          page: 'play.html',   id: 'games',       x: 990, base: 270, style: 'chalet', wall: '#9fd0e8' }
  ],
  keystat: {
    index:  function (s) { return { label: 'Open postings', num: s.open.toLocaleString('en-US'), sub: 'at ' + s.sources.length + ' employers' }; },
    browse: function (s) { return { label: 'New today', num: s.new_today.toLocaleString('en-US'), sub: 'postings first seen in the latest run' }; },
    market: function (s) { return { label: 'Days of data', num: String(s.days_with_success), sub: 'tracking since ' + s.first_run_date }; }
  }
};
