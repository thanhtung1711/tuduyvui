// Run with: node tests/check-stages.js
// Rules for every game together: the first stage of a game has at least 5 levels and every later
// stage at least 10; every stage and level has what the map shows (name, icon, title); no two
// levels of any game share an id (all stars are kept in one place).
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const GAMES = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective', 'pour', 'sort', 'tower', 'bridge', 'pipe'];
const FIRST = 5, LATER = 10;
const ids = new Map();
let bad = 0;
const say = text => { bad++; console.log('BAD ', text); };
for (const game of GAMES) {
  vm.runInContext(fs.readFileSync(__dirname + '/../js/' + game + '-data.js', 'utf8'), c);
  const stages = vm.runInContext(game.toUpperCase() + '_STAGES', c);
  stages.forEach((stage, i) => {
    const least = i ? LATER : FIRST;
    if (stage.lessons.length < least) say(game + ' ' + stage.id + ': ' + stage.lessons.length + ' levels, needs at least ' + least);
    if (!stage.id || !stage.name || !stage.sub || !stage.icon) say(game + ' stage ' + (i + 1) + ': id, name, sub and icon');
    for (const level of stage.lessons) {
      if (!level.id || !level.title || !level.intro) say(game + ' ' + stage.id + ': a level without id, title or intro');
      if (ids.has(level.id)) say(level.id + ' is in ' + ids.get(level.id) + ' and in ' + game);
      ids.set(level.id, game);
    }
  });
  console.log('ok  ', game.padEnd(10), stages.map(s => s.lessons.length).join(' + '));
}
console.log(bad ? bad + ' problem(s)' : 'all stages ok, ' + ids.size + ' levels');
process.exitCode = bad ? 1 : 0;
