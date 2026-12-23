// Run with: node tests/check-gardens.js
// Every garden level must be well formed, have exactly one answer, and be solvable with the
// skill of its stage (see js/garden-data.js). Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'garden.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: GARDEN_STAGES, coding: CODING_STAGES, L: Garden.logic };', c);
const { stages, coding, L } = c.out;

const ids = new Set();
for (const s of coding) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const n = level.grid.length, problems = [];
    if (n !== 4 && n !== 6) problems.push('size must be 4 or 6');
    else if (level.grid.some(row => row.length !== n || !new RegExp('^[.1-' + n + ']+$').test(row))) problems.push('bad row');
    else {
      const board = L.parse(level.grid);
      const found = L.solutions(board.slice(), n, 2).length;
      if (Object.keys(L.conflicts(board, n)).length) problems.push('given vegetables repeat');
      else if (found !== 1) problems.push(found ? 'more than one answer' : 'no answer');
      else if (!L.solvable(board, n, stage.skill)) problems.push('needs more than skill ' + stage.skill);
    }
    if (!/^veg-/.test(level.id)) problems.push("id must start with 'veg-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    const given = level.grid.join('').replace(/\./g, '').length;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, n + 'x' + n, 'given', given, 'skill', stage.skill, problems.join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all gardens ok');
process.exitCode = bad ? 1 : 0;
