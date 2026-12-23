// Run with: node tests/check-scales.js
// Every balance-scale level must be well formed, and what the child sees must leave exactly one
// answer: any weights that look the same on screen give the same box (pick) or the same number
// of tray items (fill). Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'scale-data.js', 'scale.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: SCALE_STAGES, others: CODING_STAGES.concat(GARDEN_STAGES), L: Scale.logic };', c);
const { stages, others, L } = c.out;

const ids = new Set();
for (const s of others) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], shown = level.kind === 'pick' ? level.scales : level.rules;
    const pans = (shown || []).flatMap(s => [s.l, s.r]).concat(level.kind === 'fill' ? [level.left, level.tray.join(' ')] : []);
    const used = new Set(pans.flatMap(p => L.list(p)));
    let answer = '';
    if (level.kind !== 'pick' && level.kind !== 'fill') problems.push('unknown kind');
    else if ([...used].some(id => !L.ITEMS[id] || !level.weights[id])) problems.push('item without name or weight');
    else if (Object.keys(level.weights).some(id => !used.has(id))) problems.push('weight for an item that is never shown');
    else if (pans.some(p => L.list(p).length > L.PAN_MAX)) problems.push('too many items on a pan');
    else if (level.kind === 'pick') {
      answer = L.pickAnswer(level);
      if (!answer) problems.push('two items share the answer');
      if (shown.length < 1 || shown.length > 3) problems.push('needs 1 to 3 scales');
      if (L.worlds(level, 6).some(w => L.extreme(w, level.ask) !== answer)) problems.push('the scales do not settle the answer');
    } else {
      answer = L.fillNeed(level, level.weights);
      if (level.tray.length !== 1) problems.push('needs exactly one tray item');
      if (level.rules.length > 2) problems.push('at most 2 sample scales');
      if (level.rules.some(r => L.tilt(L.list(r.l), L.list(r.r), level.weights) !== 0)) problems.push('a sample scale does not balance');
      if (!answer || answer > L.PAN_MAX) problems.push('answer must be 1..' + L.PAN_MAX + ' tray items');
      else if (L.worlds(level, 12).some(w => L.fillNeed(level, w) !== answer)) problems.push('the samples do not settle the answer');
    }
    if (!/^bal-/.test(level.id)) problems.push("id must start with 'bal-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, level.kind, 'answer', answer, problems.join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all scales ok');
process.exitCode = bad ? 1 : 0;
