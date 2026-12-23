// Run with: node tests/check-mirrors.js
// Every mirror level must be well formed: the finished picture looks the same in its mirror(s),
// and each cell the child fills has a partner cell that is given (so there is one answer).
// Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'scale-data.js', 'mirror-data.js', 'mirror.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: MIRROR_STAGES, others: CODING_STAGES.concat(GARDEN_STAGES, SCALE_STAGES), L: Mirror.logic };', c);
const { stages, others, L } = c.out;

const ids = new Set();
for (const s of others) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], s = L.shape(level), blocks = Object.keys(L.BLOCKS).join('');
    let toFill = 0;
    if (!['v', 'h', 'both'].includes(level.mirror)) problems.push('unknown mirror');
    else if (level.grid.some(row => row.length !== s.w || !new RegExp('^[.' + blocks + ']+$').test(row))) problems.push('bad row');
    else if (s.w > 6 || s.h > 6) problems.push('at most 6 x 6');
    else if ((level.mirror !== 'h' && s.w % 2) || (level.mirror !== 'v' && s.h % 2)) problems.push('the mirror needs an even number of cells across it');
    else if (Array.isArray(level.given) && (level.given.length !== s.h || level.given.some(row => row.length !== s.w))) problems.push('bad given rows');
    else if (!Array.isArray(level.given) && !['left', 'top', 'topleft'].includes(level.given)) problems.push('unknown given');
    else {
      const answer = L.solutionOf(level), given = L.givenOf(level);
      answer.forEach((v, i) => {
        const group = L.partners(s, i);
        if (group.some(j => answer[j] !== v)) problems.push('not the same in the mirror at cell ' + i);
        if (!given[i]) { toFill++; if (!group.some(j => given[j])) problems.push('nothing shows what goes in cell ' + i); }
      });
      if (!toFill) problems.push('nothing to fill');
      if (!answer.some((v, i) => !given[i] && v !== '.')) problems.push('no block to place');
    }
    if (!/^mir-/.test(level.id)) problems.push("id must start with 'mir-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, s.w + 'x' + s.h, level.mirror, 'to fill', toFill, [...new Set(problems)].slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all mirrors ok');
process.exitCode = bad ? 1 : 0;
