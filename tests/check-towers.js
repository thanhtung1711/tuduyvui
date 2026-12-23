// Run with: node tests/check-towers.js
// Every cake-tower level must be well formed (each cake once, never on a smaller one, start unlike
// the goal) and `best` must be the fewest moves (found by trying every way).
// Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const OTHERS = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective', 'pour', 'sort'];
for (const f of OTHERS.map(n => n + '-data.js').concat('tower-data.js', 'tower.js')) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: TOWER_STAGES, others: [' + OTHERS.map(n => n.toUpperCase() + '_STAGES').join(', ') + '], L: Tower.logic };', c);
const { stages, others, L } = c.out;

const MAX_CAKES = 5;
// What is wrong with three plates of n cakes ('' = fine).
function platesProblem(pegs, n) {
  if (!Array.isArray(pegs) || pegs.length !== 3 || pegs.some(p => !Array.isArray(p))) return 'three plates';
  const all = [].concat(...pegs).sort();
  if (all.length !== n || all.some((size, i) => size !== i + 1)) return 'every cake from 1 to ' + n + ' once';
  if (pegs.some(p => p.some((size, i) => i && size > p[i - 1]))) return 'a cake lies on a smaller one';
  return '';
}

const ids = new Set();
for (const list of others) for (const s of list) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
stages.forEach((stage, i) => {
  const least = i ? 10 : 5; // the first stage is short, the others are long
  if (stage.lessons.length < least) { bad++; console.log('BAD ', stage.id, 'has ' + stage.lessons.length + ' levels, needs at least ' + least); }
});
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], n = level.cakes;
    let note = '';
    if (!Number.isInteger(n) || n < 2 || n > MAX_CAKES) problems.push('2 to ' + MAX_CAKES + ' cakes');
    else if (platesProblem(level.start, n)) problems.push('start: ' + platesProblem(level.start, n));
    else if (platesProblem(level.goal, n)) problems.push('goal: ' + platesProblem(level.goal, n));
    else {
      const fewest = L.fewest(level);
      note = n + ' cakes, ' + fewest + ' moves';
      if (!fewest) problems.push('won at the start');
      else if (fewest !== level.best) problems.push('best should be ' + fewest);
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^tower-/.test(level.id)) problems.push("id must start with 'tower-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all towers ok');
process.exitCode = bad ? 1 : 0;
