// Run with: node tests/check-pours.js
// Every pouring level must be winnable, not won at the start, and `best` must be the fewest pours
// (found by trying every way). Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const OTHERS = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective'];
for (const f of OTHERS.map(n => n + '-data.js').concat('pour-data.js', 'pour.js')) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: POUR_STAGES, others: [' + OTHERS.map(n => n.toUpperCase() + '_STAGES').join(', ') + '], L: Pour.logic };', c);
const { stages, others, L } = c.out;

const MAX_JUGS = 3, MAX_LITRES = 9;

const ids = new Set();
for (const list of others) for (const s of list) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
stages.forEach((stage, i) => {
  const least = i ? 10 : 5; // the first stage is short, the others are long
  if (stage.lessons.length < least) { bad++; console.log('BAD ', stage.id, 'has ' + stage.lessons.length + ' levels, needs at least ' + least); }
});
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], jugs = level.jugs;
    let note = '';
    if (!Array.isArray(jugs) || jugs.length < 2 || jugs.length > MAX_JUGS || jugs.some(n => !Number.isInteger(n) || n < 1 || n > MAX_LITRES)) problems.push('2 to ' + MAX_JUGS + ' jugs of 1 to ' + MAX_LITRES + ' litres');
    else if (level.start && (level.start.length !== jugs.length || level.start.some((n, i) => !Number.isInteger(n) || n < 0 || n > jugs[i]))) problems.push('bad start');
    else if (!Number.isInteger(level.goal) || level.goal < 1) problems.push('bad goal');
    else {
      const start = L.startOf(level), fewest = L.fewest(level);
      note = jugs.join('/') + (level.tap ? ' tap' : '') + ' -> ' + level.goal + ' in ' + fewest;
      if (!level.tap && !start.some(n => n)) problems.push('no water and no tap');
      if (L.won(level, start)) problems.push('won at the start');
      else if (fewest < 0) problems.push('cannot be won');
      else if (fewest !== level.best) problems.push('best should be ' + fewest);
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^pour-/.test(level.id)) problems.push("id must start with 'pour-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all pours ok');
process.exitCode = bad ? 1 : 0;
