// Run with: node tests/check-bridges.js
// Every bridge level must be well drawn (islands on a grid, bridges between neighbours that do not
// cross), winnable, and a real puzzle: there is a way to get stuck. Where the child picks the
// start, some island must win and some must not. Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const OTHERS = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective', 'pour', 'sort', 'tower'];
for (const f of OTHERS.map(n => n + '-data.js').concat('bridge-data.js', 'bridge.js')) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: BRIDGE_STAGES, others: [' + OTHERS.map(n => n.toUpperCase() + '_STAGES').join(', ') + '], L: Bridge.logic };', c);
const { stages, others, L } = c.out;

const MAX_ISLANDS = 10, MAX_BRIDGES = 14, MAX_COLS = 4, MAX_ROWS = 3;

function drawingProblem(level) {
  const nodes = level.nodes, edges = level.edges;
  if (!Array.isArray(nodes) || nodes.length < 3 || nodes.length > MAX_ISLANDS) return '3 to ' + MAX_ISLANDS + ' islands';
  if (nodes.some(p => !Number.isInteger(p[0]) || !Number.isInteger(p[1]) || p[0] < 0 || p[1] < 0 || p[0] >= MAX_COLS || p[1] >= MAX_ROWS)) return 'islands on a grid of ' + MAX_COLS + ' x ' + MAX_ROWS;
  if (new Set(nodes.map(p => p.join())).size !== nodes.length) return 'two islands at the same place';
  if (!Array.isArray(edges) || !edges.length || edges.length > MAX_BRIDGES) return '1 to ' + MAX_BRIDGES + ' bridges';
  const seen = new Set(), slanted = new Set();
  for (const e of edges) {
    const a = nodes[e[0]], b = nodes[e[1]];
    if (!a || !b || e[0] === e[1]) return 'bridge to nowhere';
    if (Math.abs(a[0] - b[0]) > 1 || Math.abs(a[1] - b[1]) > 1) return 'bridge between islands that are not neighbours';
    if (seen.has(L.edgeKey(e[0], e[1]))) return 'same bridge twice';
    seen.add(L.edgeKey(e[0], e[1]));
    if (a[0] !== b[0] && a[1] !== b[1]) { // slanted: only one in its square
      const square = Math.min(a[0], b[0]) + ',' + Math.min(a[1], b[1]);
      if (slanted.has(square)) return 'two bridges cross';
      slanted.add(square);
    }
  }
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
    const problems = [];
    let note = '';
    if (level.kind !== 'islands' && level.kind !== 'bridges') problems.push('unknown kind');
    else if (drawingProblem(level)) problems.push(drawingProblem(level));
    else {
      const all = level.nodes.map((p, i) => i), wins = all.filter(s => L.outcome(level, [s]).win);
      note = level.kind + ' ' + level.nodes.length + ' islands ' + level.edges.length + ' bridges';
      if (level.start === undefined) {
        note += ', pick: ' + wins.length + ' of ' + all.length + ' win';
        if (!wins.length) problems.push('cannot be won');
        if (wins.length === all.length) problems.push('every start wins: nothing to choose');
      } else if (!all.includes(level.start)) problems.push('bad start');
      else {
        const o = L.outcome(level, [level.start]);
        if (!o.win) problems.push('cannot be won');
        // the very first level of a kind may be a plain walk
        else if (!o.trap && !/^bridge-(first|break)$/.test(level.id)) problems.push('no way to get stuck: not a puzzle');
      }
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^bridge-/.test(level.id)) problems.push("id must start with 'bridge-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all bridges ok');
process.exitCode = bad ? 1 : 0;
