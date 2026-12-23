// Run with: node tests/check-beads.js
// Every bead level must lead to one answer only. Colours and shapes are checked apart: of all
// the rules a child could think of (see below), the ones that agree with the beads shown must all
// put the same beads in the empty places, and those must be the answer of the level.
// Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
for (const f of ['coding-data.js', 'garden-data.js', 'scale-data.js', 'mirror-data.js', 'bead-data.js', 'bead.js']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: BEAD_STAGES, others: CODING_STAGES.concat(GARDEN_STAGES, SCALE_STAGES, MIRROR_STAGES), L: Bead.logic };', c);
const { stages, others, L } = c.out;

const MAX_STRING = 12, MAX_TRAY = 9;

// ---------- rules on a string ----------
// Every string of n letters that follows a rule: a group of up to n / 2 letters that repeats, or
// runs of letters that grow (run k is letter unit[k % m], a[k % m] + d[k % m] * floor(k / m) long).
// `fits(text)` says whether a candidate agrees with the beads shown.
function stringFills(n, letters, fits) {
  const found = new Set();
  const tryText = text => { if (fits(text)) found.add(text); };
  const units = (m, done) => {
    const go = unit => {
      if (unit.length === m) { if (m === 1 || unit[0] !== unit[m - 1]) done(unit); return; }
      for (const x of letters) if (!unit.length || unit[unit.length - 1] !== x) go(unit.concat(x));
    };
    go([]);
  };
  // repeat: any group, also with the same letter twice in a row
  for (let p = 1; p <= n / 2; p++) {
    const go = group => {
      if (group.length === p) { tryText(Array.from({ length: n }, (_, i) => group[i % p]).join('')); return; }
      for (const x of letters) {
        const next = group + x;
        if (fits(next.padEnd(n, '?'), next.length)) go(next); // cut early: the group itself is shown first
      }
    };
    go('');
  }
  // grow
  const counts = (m, lo, hi, done) => {
    const go = list => { if (list.length === m) return done(list); for (let v = lo; v <= hi; v++) go(list.concat(v)); };
    go([]);
  };
  for (let m = 1; m <= 3; m++) {
    units(m, unit => counts(m, 1, 3, a => counts(m, 0, 2, d => {
      let text = '';
      for (let k = 0; text.length < n; k++) text += unit[k % m].repeat(a[k % m] + d[k % m] * Math.floor(k / m));
      tryText(text.slice(0, n));
    })));
  }
  return found;
}

// ---------- rules in a box of 3 x 3 ----------
function boxOk(t) {
  const rows = [0, 1, 2].map(r => [t[r * 3], t[r * 3 + 1], t[r * 3 + 2]]);
  const cols = [0, 1, 2].map(k => [t[k], t[k + 3], t[k + 6]]);
  const same = line => line[0] === line[1] && line[1] === line[2];
  const differ = line => new Set(line).size === 3;
  return rows.every(same) || cols.every(same) || (rows.every(differ) && cols.every(differ));
}
function boxFills(letters, shown) {
  const found = new Set();
  const go = text => {
    if (text.length === 9) { if (boxOk(text)) found.add(text); return; }
    const s = shown[text.length];
    for (const x of (s === '?' ? letters : [s])) go(text + x);
  };
  go('');
  return found;
}

// The answers a child could reach for one of the two (colours or shapes).
function answers(level, full, asked) {
  const letters = [...new Set(full)], shown = full.split('').map((x, i) => asked[i] ? '?' : x);
  if (level.grid) return boxFills(letters, shown);
  const fits = (text, upTo) => shown.every((x, i) => i >= (upTo === undefined ? text.length : upTo) || x === '?' || x === text[i]);
  return stringFills(full.length, letters, fits);
}

const ids = new Set();
for (const s of others) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], n = level.colors.length, shapes = L.shapesOf(level);
    const colorLetters = Object.keys(L.COLORS).join(''), shapeLetters = Object.keys(L.SHAPES).join('');
    if (!new RegExp('^[' + colorLetters + ']+$').test(level.colors)) problems.push('bad colors');
    else if (shapes.length !== n || !new RegExp('^[' + shapeLetters + ']+$').test(shapes)) problems.push('bad shapes');
    else if (level.grid ? n !== 9 : n > MAX_STRING) problems.push(level.grid ? 'a box holds 9 beads' : 'at most ' + MAX_STRING + ' beads on a string');
    else if (!level.ask.length || level.ask.some(i => i < 0 || i >= n) || new Set(level.ask).size !== level.ask.length) problems.push('bad ask');
    else {
      const asked = L.askedOf(level);
      for (const [what, full] of [['colours', level.colors], ['shapes', shapes]]) {
        const found = answers(level, full, asked);
        if (!found.has(full)) problems.push(what + ' follow no known rule');
        else if (found.size > 1) problems.push(what + ' could also be ' + [...found].filter(x => x !== full).slice(0, 2).join(' or '));
      }
      if (L.trayOf(level).length > MAX_TRAY) problems.push('too many beads in the tray');
    }
    if (!/^bead-/.test(level.id)) problems.push("id must start with 'bead-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, level.grid ? 'box' : 'string of ' + n, 'to find', level.ask.length, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all beads ok');
process.exitCode = bad ? 1 : 0;
