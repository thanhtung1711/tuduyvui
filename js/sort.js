// ENGINE: sorting puzzles (groups that overlap). One or two hoops lie on the grass, each with a
// rule ("red beads", "round beads"). Every bead goes inside the hoops whose rule it follows: in
// one hoop, in the part where two hoops overlap, or outside. In later levels the rules are hidden
// and have to be worked out from the beads already lying there.
// A bead is two letters, colour then shape: 'ro' = red ball (as in js/bead.js). A rule is one
// letter, a colour or a shape, or '!' and that letter for "not" ('!r' = not red). A region is a number: 1 = in the first hoop, 2 = in the second,
// 3 = in both, 0 = outside.

var Sort = (function () {
  var COLORS = { r: { name: 'đỏ', css: '#e5484d' }, b: { name: 'xanh dương', css: '#4a7dff' },
    y: { name: 'vàng', css: '#ffc933' }, g: { name: 'xanh lá', css: '#3fae5a' } };
  var SHAPES = { o: 'tròn', c: 'vuông', t: 'nón' };
  var SHOW_MS = 1700;     // wrong beads stay marked this long
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-sorts.js uses it too) ----------
  function follows(rule, id) {
    if (rule.charAt(0) === '!') return !follows(rule.slice(1), id);
    return id.charAt(0) === rule || id.charAt(1) === rule;
  }
  function regionOf(rules, id) {
    return (follows(rules[0], id) ? 1 : 0) + (rules[1] && follows(rules[1], id) ? 2 : 0);
  }
  function ruleName(rule) {
    var no = rule.charAt(0) === '!', letter = no ? rule.slice(1) : rule;
    return 'Hạt ' + (no ? 'không ' : '') + (COLORS[letter] ? COLORS[letter].name : SHAPES[letter]);
  }
  // The rules a hidden hoop may have: never a "not".
  function allRules() { return Object.keys(COLORS).concat(Object.keys(SHAPES)); }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, given, where, sel, bad, tries, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }
  function beadName(id) { return SHAPES[id.charAt(1)].charAt(0).toUpperCase() + SHAPES[id.charAt(1)].slice(1) + ' ' + COLORS[id.charAt(0)].name; }
  function flat(id) {
    return '<span class="bead-pic s-' + id.charAt(1) + '" style="--c:' + COLORS[id.charAt(0)].css + '"></span>';
  }
  function picture(id) {
    var url = is3d && Sort3D.thumb(id);
    return url ? '<img src="' + url + '" alt="" draggable="false">' : flat(id);
  }
  function labels() {
    return level.rules.map(function (rule) { return level.hide && !done ? '?' : ruleName(rule); });
  }
  // The beads still in the tray.
  function waiting() { return level.items.filter(function (id) { return where[id] === undefined; }); }

  function drawTray() {
    var left = waiting();
    el.left.textContent = left.length ? 'còn ' + left.length + ' hạt' : 'hết hạt rồi';
    el.tray.innerHTML = left.map(function (id) {
      return '<button class="veg' + (id === sel ? ' sel' : '') + '" data-b="' + id + '">' + picture(id) + '<b>' + beadName(id) + '</b></button>';
    }).join('');
    el.tray.querySelectorAll('.veg').forEach(function (b) { b.onclick = function () { choose(b.dataset.b); }; });
  }

  // Flat picture, shown only where the 3D one (js/sort3d.js) cannot be drawn.
  function drawFlat() {
    var names = labels(), order = level.rules.length > 1 ? [1, 3, 2, 0] : [1, 0];
    var title = { 0: 'Ở ngoài', 1: names[0], 2: names[1], 3: 'Cả hai vòng' };
    el.map.innerHTML = order.map(function (region) {
      return '<button class="sort-zone z' + region + '" data-r="' + region + '"><b>' + title[region] + '</b><span>' +
        level.items.filter(function (id) { return where[id] === region; }).map(function (id) {
          return '<i class="' + (bad[id] ? 'bad' : '') + (given[id] ? ' given' : '') + '" data-b="' + id + '">' + flat(id) + '</i>';
        }).join('') + '</span></button>';
    }).join('');
    el.map.querySelectorAll('.sort-zone').forEach(function (zone) {
      zone.onclick = function (e) {
        var bead = e.target.closest('i');
        if (bead) tapBead(bead.dataset.b); else tapRegion(+zone.dataset.r);
      };
    });
  }

  function draw() {
    if (is3d) Sort3D.update({ where: where, given: given, bad: bad, labels: labels() });
    else drawFlat();
    drawTray();
  }

  function choose(id) {
    if (done) return;
    sel = id;
    cb.onSound('click');
    drawTray();
  }

  // The picked bead goes to the tapped region; the next bead of the tray is picked.
  function tapRegion(region) {
    if (done) return;
    if (!sel) return say('Hết hạt trong khay rồi. Bấm "Kiểm tra", hoặc chạm một hạt để lấy lại nhé!', 'soft');
    where[sel] = region;
    bad = {};
    sel = waiting()[0] || null;
    cb.onSound('good');
    draw();
  }

  // A bead the child put down comes back to the tray, picked.
  function tapBead(id) {
    if (done) return;
    if (given[id]) return say('Hạt này Cún đã đặt sẵn, đúng chỗ rồi. Con xem nó để đoán nhé!', 'soft');
    delete where[id];
    bad = {};
    sel = id;
    cb.onSound('click');
    draw();
  }

  function check() {
    if (done) return;
    if (waiting().length) return say('Trong khay vẫn còn hạt. Đặt hết rồi hãy kiểm tra nhé!', 'soft');
    var id = ++runId, wrong = 0;
    bad = {};
    level.items.forEach(function (b) { if (where[b] !== regionOf(level.rules, b)) { bad[b] = true; wrong++; } });
    tries++;
    if (!wrong) return win();
    if (is3d) Sort3D.act('no');
    say('Còn ' + wrong + ' hạt chưa đúng chỗ (đang đỏ). Chạm hạt đó để lấy lại rồi đặt chỗ khác nhé!', 'soft');
    draw();
    setTimeout(function () {
      if (id !== runId) return;
      bad = {};
      draw();
    }, SHOW_MS);
  }

  function win() {
    var id = ++runId, stars = tries === 1 ? 3 : tries <= 3 ? 2 : 1;
    done = true;
    draw();
    say(level.hide ? 'Đúng hết! Luật là: ' + level.rules.map(ruleName).join(', ').toLowerCase() + '.' : 'Hạt nào cũng đúng chỗ rồi!');
    cb.onSound('item');
    if (is3d) Sort3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: tries === 1 ? 'Con kiểm tra một lần là đúng hết!'
        : 'Con kiểm tra ' + tries + ' lần mới đúng. Lần sau xem kỹ từng hạt rồi hãy kiểm tra nhé!' });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    where = {};
    given = {};
    (level.given || []).forEach(function (id) { given[id] = true; where[id] = regionOf(level.rules, id); });
    bad = {};
    sel = waiting()[0] || null;
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { map: $('sort-map'), say: $('sort-say'), tray: $('sort-tray'), left: $('sort-left') };
    tries = 0;
    done = false;
    is3d = Sort3D.attach(el.map, { hoops: level.rules.length }, function (kind, what) { if (kind === 'bead') tapBead(what); else tapRegion(what); });
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('sort-flat', !is3d);
    reset();
    say(level.intro);
    $('sort-check').onclick = check;
    $('sort-clear').onclick = function () { if (!done) { cb.onSound('click'); runId++; reset(); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { regionOf: regionOf, follows: follows, allRules: allRules, ruleName: ruleName, COLORS: COLORS, SHAPES: SHAPES } };
})();
