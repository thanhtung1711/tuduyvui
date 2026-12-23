// Run with: node tests/check-sorts.js
// Every sorting level must be well formed: beads and rules that exist, room for the beads of every
// part of the picture, something left to sort. Where the rules are hidden, every choice of rules
// that agrees with the beads lying there must sort all the other beads the same way.
// Level ids must not clash with other games.
const fs = require('fs'), vm = require('vm'), c = {};
vm.createContext(c);
const OTHERS = ['coding', 'garden', 'scale', 'mirror', 'bead', 'box', 'detective', 'pour'];
for (const f of OTHERS.map(n => n + '-data.js').concat('sort-data.js', 'sort.js')) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f, 'utf8'), c);
vm.runInContext('this.out = { stages: SORT_STAGES, others: [' + OTHERS.map(n => n.toUpperCase() + '_STAGES').join(', ') + '], L: Sort.logic };', c);
const { stages, others, L } = c.out;

const MAX_BEADS = 9, ROOM = { 0: 7, 1: 7, 2: 7, 3: 6 }; // places drawn for each part (js/sort3d.js)
const isBead = id => typeof id === 'string' && id.length === 2 && L.COLORS[id[0]] && L.SHAPES[id[1]];
const isRule = r => typeof r === 'string' && L.allRules().includes(r.replace(/^!/, ''));

const ids = new Set();
for (const list of others) for (const s of list) for (const l of s.lessons) ids.add(l.id);
let bad = 0;
stages.forEach((stage, i) => {
  const least = i ? 10 : 5; // the first stage is short, the others are long
  if (stage.lessons.length < least) { bad++; console.log('BAD ', stage.id, 'has ' + stage.lessons.length + ' levels, needs at least ' + least); }
});
for (const stage of stages) {
  for (const level of stage.lessons) {
    const problems = [], rules = level.rules, items = level.items, given = level.given || [];
    let note = '';
    if (!Array.isArray(rules) || rules.length < 1 || rules.length > 2 || !rules.every(isRule) || rules[0] === rules[1]) problems.push('1 or 2 different rules');
    else if (!Array.isArray(items) || items.length < 3 || items.length > MAX_BEADS || !items.every(isBead) || new Set(items).size !== items.length) problems.push('3 to ' + MAX_BEADS + ' different beads');
    else if (given.some(id => !items.includes(id)) || new Set(given).size !== given.length) problems.push('given beads must be beads of the level, each once');
    else {
      const count = {};
      for (const id of items) { const r = L.regionOf(rules, id); count[r] = (count[r] || 0) + 1; }
      note = rules.join('+') + (level.hide ? ' hidden' : '') + ' ' + Object.keys(count).map(r => r + ':' + count[r]).join(' ') + (given.length ? ' given ' + given.length : '');
      for (const r of Object.keys(count)) if (count[r] > ROOM[r]) problems.push('no room for ' + count[r] + ' beads in part ' + r);
      if (Object.keys(count).length < 2) problems.push('all beads go to the same part');
      if (items.length - given.length < 2) problems.push('nothing left to sort');
      if (level.hide) {
        if (rules.some(r => r[0] === '!')) problems.push('a hidden rule cannot be a "not"');
        if (!given.length) problems.push('hidden rules need given beads');
        let fits = 0;
        for (const a of L.allRules()) for (const b of rules.length > 1 ? L.allRules() : [null]) {
          if (a === b) continue;
          const guess = b ? [a, b] : [a];
          if (!given.every(id => L.regionOf(guess, id) === L.regionOf(rules, id))) continue;
          fits++;
          const off = items.find(id => L.regionOf(guess, id) !== L.regionOf(rules, id));
          if (off) { problems.push('rules ' + guess.join('+') + ' fit the given beads too, but put ' + off + ' elsewhere'); break; }
        }
        note += ' (' + fits + ' rules fit)';
      } else if (given.length) problems.push('given beads are for hidden rules');
    }
    if (!level.title || !level.intro) problems.push('title and intro');
    if (!/^sort-/.test(level.id)) problems.push("id must start with 'sort-'");
    if (ids.has(level.id)) problems.push('id used twice');
    ids.add(level.id);
    if (problems.length) bad++;
    console.log(problems.length ? 'BAD ' : 'ok  ', level.id, note, problems.slice(0, 3).join('; '));
  }
}
console.log(bad ? bad + ' level(s) need fixing' : 'all sorts ok');
process.exitCode = bad ? 1 : 0;
