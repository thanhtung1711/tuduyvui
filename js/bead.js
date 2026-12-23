// ENGINE: bead puzzles (patterns). Beads sit on a string, or in a box of 3 x 3, and follow a rule;
// some are missing. One empty place is picked (orange ring): tapping a bead in the tray puts it
// there and the ring moves on to the next empty place. "Try" checks the whole string.
// A bead is two letters, colour then shape: 'ro' = red ball. '' = an empty place.

var Bead = (function () {
  var COLORS = { r: { name: 'đỏ', css: '#e5484d' }, b: { name: 'xanh dương', css: '#4a7dff' },
    y: { name: 'vàng', css: '#ffc933' }, g: { name: 'xanh lá', css: '#3fae5a' } };
  var SHAPES = { o: 'tròn', c: 'vuông', t: 'nón' };
  var SHOW_MS = 1700;    // wrong beads stay marked this long
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-beads.js uses it too) ----------
  function shapesOf(level) { return level.shapes || level.colors.replace(/./g, 'o'); }
  function solutionOf(level) {
    var shapes = shapesOf(level);
    return level.colors.split('').map(function (c, i) { return c + shapes.charAt(i); });
  }
  // Which places the child fills: list of true / false.
  function askedOf(level) {
    return level.colors.split('').map(function (c, i) { return level.ask.indexOf(i) >= 0; });
  }
  // The beads in the tray: every used colour in every used shape, one row of the tray per shape.
  function trayOf(level) {
    var shapes = shapesOf(level), out = [];
    Object.keys(SHAPES).forEach(function (s) {
      if (shapes.indexOf(s) < 0) return;
      Object.keys(COLORS).forEach(function (c) { if (level.colors.indexOf(c) >= 0) out.push(c + s); });
    });
    return out;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, answer, asked, tray, board, sel, bad, tries, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }
  function nameOf(id) {
    var plain = !level.shapes; // only balls: the colour says it all
    return (plain ? 'Hạt' : SHAPES[id.charAt(1)].charAt(0).toUpperCase() + SHAPES[id.charAt(1)].slice(1)) + ' ' + COLORS[id.charAt(0)].name;
  }
  function flat(id) {
    return '<span class="bead-pic s-' + id.charAt(1) + '" style="--c:' + COLORS[id.charAt(0)].css + '"></span>';
  }
  function picture(id) {
    var url = is3d && Bead3D.thumb(id);
    return url ? '<img src="' + url + '" alt="" draggable="false">' : flat(id);
  }

  function drawTray() {
    el.tray.style.setProperty('--cols', tray.length / Object.keys(SHAPES).filter(function (s) { return shapesOf(level).indexOf(s) >= 0; }).length);
    el.tray.innerHTML = tray.map(function (id) {
      return '<button class="veg" data-b="' + id + '">' + picture(id) + '<b>' + nameOf(id) + '</b></button>';
    }).join('');
    el.tray.querySelectorAll('.veg').forEach(function (b) { b.onclick = function () { pick(b.dataset.b); }; });
  }

  // Flat picture, shown only where the 3D one (js/bead3d.js) cannot be drawn.
  function drawFlat() {
    el.map.style.setProperty('--cols', level.grid ? 3 : board.length);
    el.map.style.setProperty('--rows', level.grid ? 3 : 1);
    el.map.innerHTML = board.map(function (v, i) {
      return '<button class="bead-cell' + (asked[i] ? ' ask' : '') + (i === sel ? ' sel' : '') + (bad[i] ? ' bad' : '') + '" data-i="' + i + '">' +
        (v ? flat(v) : '?') + '</button>';
    }).join('');
    el.map.querySelectorAll('.bead-cell').forEach(function (b) { b.onclick = function () { tapCell(+b.dataset.i); }; });
  }

  function draw() {
    if (is3d) Bead3D.update({ board: board, asked: asked, bad: bad, sel: done ? -1 : sel });
    else drawFlat();
  }

  // The next empty place after `from`, going round; -1 = none left.
  function nextEmpty(from) {
    for (var k = 1; k <= board.length; k++) {
      var i = (from + k) % board.length;
      if (asked[i] && !board[i]) return i;
    }
    return -1;
  }

  // A bead of the tray goes to the picked place.
  function pick(id) {
    if (done) return;
    board[sel] = id;
    bad = {};
    var next = nextEmpty(sel);
    if (next >= 0) sel = next;
    cb.onSound('good');
    draw();
  }

  // Tapping a place picks it; a bead the child put there comes off.
  function tapCell(i) {
    if (done) return;
    if (!asked[i]) return say('Hạt này có sẵn rồi. Mình tìm hạt cho các chỗ trống nhé!', 'soft');
    sel = i;
    board[i] = '';
    bad = {};
    cb.onSound('click');
    draw();
  }

  function check() {
    if (done) return;
    if (nextEmpty(-1) >= 0) { sel = nextEmpty(-1); draw(); return say('Vẫn còn chỗ trống. Chọn hạt cho đủ rồi hãy thử nhé!', 'soft'); }
    var id = ++runId, wrong = 0;
    bad = {};
    board.forEach(function (v, i) { if (v !== answer[i]) { bad[i] = true; wrong++; } });
    tries++;
    if (!wrong) return win();
    if (is3d) Bead3D.act('no');
    say('Còn ' + wrong + ' hạt chưa đúng (ô đang đỏ). Chạm vào hạt đó để đổi hạt khác nhé!', 'soft');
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
    say(level.grid ? 'Hộp hạt đủ rồi, đúng hết!' : 'Chuỗi hạt đẹp quá, đúng hết rồi!');
    cb.onSound('item');
    if (is3d) Bead3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: tries === 1 ? 'Con thử một lần là đúng hết!'
        : 'Con thử ' + tries + ' lần mới đúng. Lần sau xem kỹ các hạt có sẵn rồi hãy thử nhé!' });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    board = answer.map(function (v, i) { return asked[i] ? '' : v; });
    bad = {};
    sel = nextEmpty(-1);
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { map: $('bead-map'), say: $('bead-say'), tray: $('bead-tray') };
    answer = solutionOf(level);
    asked = askedOf(level);
    tray = trayOf(level);
    tries = 0;
    done = false;
    is3d = Bead3D.attach(el.map, { n: answer.length, grid: !!level.grid }, tapCell);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('bead-flat', !is3d);
    drawTray();
    reset();
    say(level.intro);
    $('bead-check').textContent = level.grid ? '🔍 Xem thử' : '🧵 Xâu thử';
    $('bead-check').onclick = check;
    $('bead-clear').onclick = function () { if (!done) { cb.onSound('click'); runId++; reset(); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { solutionOf: solutionOf, askedOf: askedOf, trayOf: trayOf, shapesOf: shapesOf, COLORS: COLORS, SHAPES: SHAPES } };
})();
