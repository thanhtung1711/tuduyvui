// Run with: node tests/check-detectives.js
// Every detective level must be well formed and fair: exactly one way to fill the houses agrees
// with all the clues, and no clue could be left out (each one is needed). Clues must read well
// (see js/detective-data.js) and level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'scale-data.js', 'mirror-data.js', 'bead-data.js', 'box-data.js', 'detective-data.js', 'detective.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: DETECTIVE_STAGES, others: CODING_STAGES.concat(GARDEN_STAGES, SCALE_STAGES, MIRROR_STAGES, BEAD_STAGES, BOX_STAGES), L: Detective.logic };', c);
const { stages, others, L } = c.out;

const MAX_HOUSES = 4, MAX_CLUES = 6;
const SIZE = { same: 2, diff: 2, left: 2, right: 2, next: 2, apart: 2, edge: 1, between: 3 }; // things in a clue
const RANK = { animal: 0, food: 1, house: 2 };

// What is wrong with the wording of a clue ('' = fine).
function clueProblem(level, clue) {
  const type = clue[0], things = clue.slice(1), kinds = things.map(L.kindOf);
  const known = level.houses.split('').concat(level.animals, level.foods || []);
  if (!SIZE[type] || things.length !== SIZE[type]) return 'bad clue ' + clue.join(' ');
  if (things.some(t => !known.includes(t))) return 'clue about something not in the level: ' + clue.join(' ');
  if (new Set(things).size !== things.length) return 'same thing twice: ' + clue.join(' ');
  if (kinds[0] === 'house') return 'a house comes first: ' + clue.join(' ');
  if ((type === 'same' || type === 'diff') && RANK[kinds[0]] >= RANK[kinds[1]]) return 'animal, then fruit, then house: ' + clue.join(' ');
  if (type === 'apart' && kinds[0] !== kinds[1]) return "'apart' is for two animals or two fruits: " + clue.join(' ');
  if (type === 'between' && kinds.some(k => k !== 'animal')) return "'between' is for three animals: " + clue.join(' ');
  return '';
}

const ids = new Set();
for (const s of others) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], n = (level.houses || '').length;
    const listOk = (list, all) => Array.isArray(list) && list.length === n && new Set(list).size === n && list.every(x => all[x]);
    let note = '';
    if (n < 2 || n > MAX_HOUSES || new Set(level.houses).size !== n || [...level.houses].some(h => !L.HOUSES[h])) problems.push('bad houses');
    else if (!listOk(level.animals, L.ANIMALS)) problems.push('one animal per house, each once');
    else if (level.foods && !listOk(level.foods, L.FOODS)) problems.push('one fruit per house, each once');
    else if (!Array.isArray(level.clues) || !level.clues.length || level.clues.length > MAX_CLUES) problems.push('1 to ' + MAX_CLUES + ' clues');
    else {
      for (const clue of level.clues) { const p = clueProblem(level, clue); if (p) problems.push(p); }
      if (!problems.length) {
        const found = L.solutions(level, level.clues);
        note = n + ' houses' + (level.foods ? ' + fruits' : '') + ', ' + level.clues.length + ' clues';
        if (found.length !== 1) problems.push(found.length + ' answers');
        else level.clues.forEach((clue, i) => {
          if (L.solutions(level, level.clues.filter((x, k) => k !== i)).length === 1) problems.push('not needed: ' + L.textOf(clue));
        });
      }
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^det-/.test(level.id)) problems.push("id must start with 'det-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all detectives ok');
process.exitCode = bad ? 1 : 0;
