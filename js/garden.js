// ENGINE: garden puzzles (picture sudoku). The child taps an empty bed, then a vegetable from the
// basket. Every row, column and plot must hold each vegetable once.
// A board is a flat list of numbers, row by row: 0 = empty, 1..n = a vegetable.

var Garden = (function () {
  var VEGS = [null,
    { name: 'cà rốt', emoji: '🥕' }, { name: 'bông cải', emoji: '🥦' }, { name: 'cà tím', emoji: '🍆' },
    { name: 'bắp ngô', emoji: '🌽' }, { name: 'cà chua', emoji: '🍅' }, { name: 'nấm', emoji: '🍄' }];
  var UNIT = { row: 'hàng', col: 'cột', box: 'luống' };
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-gardens.js uses it too) ----------
  // n = 4: plots of 2 x 2; n = 6: plots 3 wide and 2 high.
  function shape(n) { return { n: n, bw: n === 6 ? 3 : 2, bh: 2 }; }

  function parse(rows) {
    return rows.join('').split('').map(function (ch) { return ch === '.' ? 0 : +ch; });
  }

  // Every row, column and plot: { kind: 'row' | 'col' | 'box', cells: [index, ...] }
  var unitCache = {};
  function unitsOf(n) {
    if (unitCache[n]) return unitCache[n];
    var s = shape(n), list = [], i, j, k, row, col, box;
    for (i = 0; i < n; i++) {
      row = []; col = [];
      for (j = 0; j < n; j++) { row.push(i * n + j); col.push(j * n + i); }
      list.push({ kind: 'row', cells: row }, { kind: 'col', cells: col });
    }
    for (i = 0; i < n; i += s.bh) {
      for (j = 0; j < n; j += s.bw) {
        box = [];
        for (k = 0; k < n; k++) box.push((i + Math.floor(k / s.bw)) * n + j + k % s.bw);
        list.push({ kind: 'box', cells: box });
      }
    }
    return (unitCache[n] = list);
  }

  // Vegetables that can still go in cell i.
  function candidates(board, n, i) {
    var used = {}, out = [], v;
    unitsOf(n).forEach(function (u) {
      if (u.cells.indexOf(i) >= 0) u.cells.forEach(function (c) { used[board[c]] = true; });
    });
    for (v = 1; v <= n; v++) if (!used[v]) out.push(v);
    return out;
  }

  // Cells that repeat a vegetable: { index: kind of the row/column/plot where it repeats }
  function conflicts(board, n) {
    var bad = {};
    unitsOf(n).forEach(function (u) {
      var seen = {};
      u.cells.forEach(function (c) {
        var v = board[c];
        if (!v) return;
        if (seen[v] === undefined) { seen[v] = c; return; }
        bad[c] = bad[c] || u.kind;
        bad[seen[v]] = bad[seen[v]] || u.kind;
      });
    });
    return bad;
  }

  // Up to `limit` full boards that complete this one.
  function solutions(board, n, limit) {
    var found = [];
    (function fill() {
      var best = -1, options = null, i, c;
      for (i = 0; i < board.length; i++) {
        if (board[i]) continue;
        c = candidates(board, n, i);
        if (!options || c.length < options.length) { best = i; options = c; }
      }
      if (best < 0) { found.push(board.slice()); return; }
      for (i = 0; i < options.length && found.length < limit; i++) {
        board[best] = options[i];
        fill();
      }
      board[best] = 0;
    })();
    return found;
  }

  // One cell a child can work out now: { cell, value, why, unit }, or null.
  //   why 'last'  the only empty cell of a row/column/plot             (skill 1)
  //   why 'only'  only one vegetable fits the cell                     (skill 2)
  //   why 'place' in a row/column/plot, the vegetable fits only here   (skill 2)
  function nextStep(board, n, skill) {
    var units = unitsOf(n), u, i, v, c, empty, spots;
    for (u = 0; u < units.length; u++) {
      empty = units[u].cells.filter(function (cell) { return !board[cell]; });
      if (empty.length === 1) return { cell: empty[0], value: candidates(board, n, empty[0])[0], why: 'last', unit: units[u].kind };
    }
    if (skill < 2) return null;
    for (i = 0; i < board.length; i++) {
      if (board[i]) continue;
      c = candidates(board, n, i);
      if (c.length === 1) return { cell: i, value: c[0], why: 'only' };
    }
    for (u = 0; u < units.length; u++) {
      for (v = 1; v <= n; v++) {
        spots = units[u].cells.filter(function (cell) { return !board[cell] && candidates(board, n, cell).indexOf(v) >= 0; });
        if (spots.length === 1) return { cell: spots[0], value: v, why: 'place', unit: units[u].kind };
      }
    }
    return null;
  }

  // Can the board be finished with steps of this skill alone?
  function solvable(board, n, skill) {
    var b = board.slice(), step;
    while ((step = nextStep(b, n, skill))) {
      if (!step.value) return false;
      b[step.cell] = step.value;
    }
    return b.indexOf(0) < 0;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, n, given, board, solution, sel, slips, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  function emptyCells() { return board.filter(function (v) { return !v; }).length; }

  function picture(v) {
    var url = is3d && Garden3D.thumb(v);
    return url ? '<img src="' + url + '" alt="" draggable="false">' : '<span class="emo">' + VEGS[v].emoji + '</span>';
  }

  function drawBasket() {
    var html = '', v, left;
    for (v = 1; v <= n; v++) {
      left = n - board.filter(function (x) { return x === v; }).length;
      html += '<button class="veg' + (left > 0 ? '' : ' out') + '" data-v="' + v + '">' + picture(v) +
        '<b>' + capital(VEGS[v].name) + '</b><small>' + (left > 0 ? 'còn ' + left : 'đủ rồi') + '</small></button>';
    }
    html += '<button class="veg dig" data-v="0"><span class="emo">⛏️</span><b>Nhổ lên</b><small>bỏ cây đã trồng</small></button>';
    el.basket.innerHTML = html;
    el.basket.querySelectorAll('.veg').forEach(function (b) { b.onclick = function () { plant(+b.dataset.v); }; });
  }

  // Flat garden, shown only where the 3D one (js/garden3d.js) cannot be drawn.
  function drawFlat(bad) {
    var s = shape(n), html = '';
    el.map.style.setProperty('--cols', n);
    el.map.style.setProperty('--rows', n);
    board.forEach(function (v, i) {
      var r = Math.floor(i / n), c = i % n;
      html += '<button class="bed' + (given[i] ? ' given' : '') + (i === sel ? ' sel' : '') + (bad[i] ? ' bad' : '') +
        (r && r % s.bh === 0 ? ' bt' : '') + (c && c % s.bw === 0 ? ' bl' : '') + '" data-i="' + i + '">' +
        (v ? VEGS[v].emoji : '') + '</button>';
    });
    el.map.innerHTML = html;
    el.map.querySelectorAll('.bed').forEach(function (b) { b.onclick = function () { tapCell(+b.dataset.i); }; });
  }

  function draw() {
    var bad = conflicts(board, n);
    if (is3d) Garden3D.update({ board: board, given: given, sel: sel, bad: bad });
    else drawFlat(bad);
    drawBasket();
    el.left.textContent = 'Còn ' + emptyCells() + ' ô trống';
  }

  function tapCell(i) {
    if (done) return;
    if (given[i]) return say('Cây này trồng sẵn rồi, mình không đổi được.', 'soft');
    sel = i;
    cb.onSound('click');
    draw();
  }

  // Put vegetable v in the chosen bed; 0 digs it up.
  function plant(v) {
    if (done) return;
    if (sel < 0) return say('Chạm vào một ô đất trống trước nhé!', 'soft');
    if (board[sel] === v) return;
    board[sel] = v;
    var bad = conflicts(board, n);
    if (v && bad[sel]) {
      slips++;
      say(capital(UNIT[bad[sel]]) + ' này có hai cây ' + VEGS[v].name + ' rồi! Đổi cây đang rung nhé.', 'soft');
      if (is3d) Garden3D.act('no');
    } else if (v) {
      cb.onSound('good');
      if (is3d) Garden3D.act('happy');
      say(emptyCells() ? 'Còn ' + emptyCells() + ' ô trống nữa.' : 'Kín vườn rồi! Sửa nốt mấy cây đang rung nhé.');
    } else {
      cb.onSound('click');
    }
    draw();
    if (!emptyCells() && !Object.keys(bad).length) win();
  }

  function hint() {
    if (done) return;
    if (Object.keys(conflicts(board, n)).length) return say('Sửa mấy cây đang rung trước đã nhé!', 'soft');
    cb.onSound('click');
    slips++;
    if (is3d) Garden3D.act('think');
    var wrong = -1, step;
    board.forEach(function (v, i) { if (wrong < 0 && v && v !== solution[i]) wrong = i; });
    if (wrong >= 0) {
      sel = wrong;
      say('Hừm, cây ở ô đang sáng có vẻ chưa đúng chỗ. Thử loại rau khác xem!');
    } else {
      step = nextStep(board, n, 2) || { cell: board.indexOf(0), why: 'only' };
      sel = step.cell;
      say(step.why === 'last' ? 'Ô đang sáng là ô trống cuối cùng của ' + UNIT[step.unit] + ' đó. Còn thiếu rau gì nhỉ?'
        : step.why === 'place' ? 'Trong ' + UNIT[step.unit] + ' này, ' + VEGS[step.value].name + ' chỉ còn trồng được ở ô đang sáng!'
        : 'Nhìn hàng, cột và luống của ô đang sáng: chỉ còn một loại rau trồng được!');
    }
    draw();
  }

  function reset() {
    board = given.slice();
    sel = -1;
    slips = 0;
    done = false;
    draw();
    say(level.intro);
  }

  function win() {
    var id = ++runId, stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;
    done = true;
    sel = -1;
    draw();
    say('Vườn rau đẹp quá!');
    cb.onSound('item');
    if (is3d) Garden3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: slips ? 'Con cần ' + slips + ' lần sửa hoặc gợi ý. Thử lại xem có trồng đúng hết ngay không?'
        : 'Con trồng đúng hết mà không cần sửa lần nào!' });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { root: $('screen-garden'), map: $('garden-map'), say: $('garden-say'), basket: $('garden-basket'), left: $('garden-left') };
    n = level.grid.length;
    given = parse(level.grid);
    solution = solutions(given.slice(), n, 1)[0];
    is3d = Garden3D.attach(el.map, shape(n), tapCell);
    el.map.classList.toggle('is-3d', is3d);
    el.root.classList.toggle('big', n > 4);
    reset();
    $('garden-hint').onclick = hint;
    $('garden-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { shape: shape, parse: parse, unitsOf: unitsOf, candidates: candidates, conflicts: conflicts,
      solutions: solutions, nextStep: nextStep, solvable: solvable } };
})();
