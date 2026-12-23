// Run with: node tests/check-pipes.js
// Every pipe level must be well formed (a board of known pieces, the tap and the bowls on the rim),
// the board written in the level must win, and the start must not. Level ids must not clash with
// other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const OTHERS = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective', 'pour', 'sort', 'tower', 'bridge'];
for (const f of OTHERS.map(n => n + '-data.js').concat('pipe-data.js', 'pipe.js')) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: PIPE_STAGES, others: [' + OTHERS.map(n => n.toUpperCase() + '_STAGES').join(', ') + '], L: Pipe.logic };', c);
const { stages, others, L } = c.out;

const MAX_W = 5, MAX_H = 4, MAX_BOWLS = 3;

const ids = new Set();
for (const list of others) for (const s of list) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
stages.forEach((stage, i) => {
  const least = i ? 10 : 5; // the first stage is short, the others are long
  if (stage.lessons.length < least) { bad++; console.log('BAD ', stage.id, 'has ' + stage.lessons.length + ' levels, needs at least ' + least); }
});
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], rows = (level.pipes || []).map(r => r.split(' ')), h = rows.length, w = h ? rows[0].length : 0;
    const endOk = t => typeof t === 'string' && /^[LRTB]\d$/.test(t) && +t[1] < ('LR'.includes(t[0]) ? h : w);
    let note = '';
    if (!h || h > MAX_H || !w || w > MAX_W || rows.some(r => r.length !== w)) problems.push('a board of at most ' + MAX_W + ' x ' + MAX_H);
    else if (rows.some(r => r.some(cell => !/^(\.\.|[ILTX][0-3])$/.test(cell)))) problems.push('unknown piece');
    else if (!Array.isArray(level.turns) || level.turns.length !== h || level.turns.some(t => !new RegExp('^[0-3]{' + w + '}$').test(t))) problems.push('turns: one digit per cell');
    else if (!endOk(level.tap) || !Array.isArray(level.bowls) || !level.bowls.length || level.bowls.length > MAX_BOWLS || !level.bowls.every(endOk)) problems.push('tap and 1 to ' + MAX_BOWLS + ' bowls on the rim');
    else if (new Set(level.bowls.concat(level.tap)).size !== level.bowls.length + 1) problems.push('two things at the same place on the rim');
    else {
      const P = L.board(level), best = L.bestOf(level);
      note = w + 'x' + h + ' bowls ' + level.bowls.length + ' turns ' + best;
      // a turn that changes nothing must not be asked for
      rows.forEach((r, y) => r.forEach((cell, x) => { if (+level.turns[y][x] >= (cell === '..' ? 1 : L.PERIOD[cell[0]])) problems.push('turn of ' + cell + ' in row ' + y + ' does nothing'); }));
      if (!L.won(level, P, P.goal)) problems.push('the board written here does not win');
      if (L.won(level, P, P.start)) problems.push('won at the start');
      if (!best) problems.push('nothing to turn');
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^pipe-/.test(level.id)) problems.push("id must start with 'pipe-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all pipes ok');
process.exitCode = bad ? 1 : 0;
