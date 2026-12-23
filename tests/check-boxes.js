// Run with: node tests/check-boxes.js
// Every box level must be well formed: a 'count' or 'view' level has exactly one right option,
// a 'build' level shows pictures that pin down something to build. Level ids must not clash
// with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'scale-data.js', 'mirror-data.js', 'bead-data.js', 'box-data.js', 'box.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: BOX_STAGES, others: CODING_STAGES.concat(GARDEN_STAGES, SCALE_STAGES, MIRROR_STAGES, BEAD_STAGES), L: Box.logic };', c);
const { stages, others, L } = c.out;

const MAX_SIDE = 4, MAX_TALL = 4, VIEWS = ['front', 'side', 'top'];

const ids = new Set();
for (const s of others) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], rows = level.heights;
    let note = '';
    if (!Array.isArray(rows) || !rows.length || rows.some(r => r.length !== rows[0].length || !new RegExp('^[0-' + MAX_TALL + ']+$').test(r))) problems.push('bad heights');
    else if (rows.length > MAX_SIDE || rows[0].length > MAX_SIDE) problems.push('at most ' + MAX_SIDE + ' x ' + MAX_SIDE + ' cells');
    else {
      const S = L.shape(level), all = L.total(S.h);
      note = S.w + 'x' + S.d + ' boxes ' + all;
      if (!all) problems.push('no boxes');
      if (level.kind === 'count' || level.kind === 'view') {
        const right = L.answerOf(level), options = level.options || [];
        if (level.kind === 'view' && !VIEWS.includes(level.view)) problems.push('unknown view');
        if (options.length < 2 || options.length > 4) problems.push('2 to 4 options');
        if (new Set(options).size !== options.length) problems.push('same option twice');
        if (options.filter(o => o === right).length !== 1) problems.push('the right option (' + right + ') must be there once');
        if (level.kind === 'view') {
          // every picture must have the size of the right one, or its size gives the answer away
          const size = t => t.split('/').map(r => r.length).join('x');
          if (options.some(o => typeof o !== 'string' || size(o) !== size(right))) problems.push('options of another size than ' + right);
          if (level.view !== 'top' && options.some(o => /[^0-9]/.test(o) || Math.max(...o.split('').map(Number)) > S.tall)) problems.push('an option is taller than the pile');
        }
      } else if (level.kind === 'build') {
        const show = level.show || [];
        if (!show.length || show.some(v => !VIEWS.includes(v)) || new Set(show).size !== show.length) problems.push('bad show');
        else if (!show.includes('front') && !show.includes('side')) problems.push('show the front or the side: the top alone says nothing about heights');
        // an empty yard must not win
        else if (show.every(v => L.viewOf(S, S.h.map(() => 0), v) === L.viewOf(S, S.h, v))) problems.push('nothing to build');
      } else problems.push('unknown kind');
    }
    if (!/^box-/.test(level.id)) problems.push("id must start with 'box-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, level.kind, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all boxes ok');
process.exitCode = bad ? 1 : 0;
