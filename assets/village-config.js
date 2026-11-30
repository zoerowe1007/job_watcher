/* Job Watcher village: the five houses and where their skiers go.
   page = which page the target is on, id = the element the skiers stop at. */
window.VILLAGE_CONFIG = {
  houses: [
    { label: 'New jobs',      page: 'index.html',  id: 'new-h',       x: 215, base: 268, style: 'gable',  wall: '#f3a6a6' },
    { label: 'Employers',     page: 'index.html',  id: 'employers-h', x: 405, base: 270, style: 'tall',   wall: '#fbeede' },
    { label: 'Find a job',    page: 'browse.html', id: 'finder',      x: 595, base: 268, style: 'chalet', wall: '#e2655a' },
    { label: 'Hiring pace',   page: 'market.html', id: 'h1',          x: 790, base: 270, style: 'gable',  wall: '#fbeede' },
    { label: 'How long open', page: 'market.html', id: 'h4',          x: 965, base: 268, style: 'tall',   wall: '#f3a6a6' }
  ],
  keystat: {
    index:  function (s) { return { label: 'Open postings', num: s.open.toLocaleString('en-US'), sub: 'at ' + s.sources.length + ' employers' }; },
    browse: function (s) { return { label: 'New today', num: s.new_today.toLocaleString('en-US'), sub: 'postings first seen in the latest run' }; },
    market: function (s) { return { label: 'Days of data', num: String(s.days_with_success), sub: 'tracking since ' + s.first_run_date }; }
  }
};
