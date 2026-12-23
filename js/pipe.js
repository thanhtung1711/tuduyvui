// ENGINE: pipe puzzles (joining a network in the mind before touching it). A board of pipe pieces;
// tapping a piece turns it a quarter clockwise. Water runs from the tap through every pipe that
// is joined on. The level is won when every bowl of the puppy gets water; stars go by the number
// of turns. Water that runs out of an open end does no harm.
// Sides are numbers: 0 = back (top of the picture), 1 = right, 2 = front, 3 = left.

var Pipe = (function () {
  // The sides a piece is open to before it is turned: straight, elbow, tee, cross.
  var OPEN = { I: [0, 2], L: [0, 1], T: [0, 1, 2], X: [0, 1, 2, 3] };
  var PERIOD = { I: 2, L: 4, T: 4, X: 1 }; // quarter turns after which a piece looks the same again
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-pipes.js uses it too) ----------
  // The board of a level: { w, h, type: [letter or ''], goal: [quarter turns that win], start: [turns at the start] }.
  function board(level) {
    var rows = level.pipes.map(function (row) { return row.split(' '); }), P = { w: rows[0].length, h: rows.length, type: [], goal: [], start: [] };
    rows.forEach(function (row, r) {
      row.forEach(function (cell, c) {
        var type = OPEN[cell.charAt(0)] ? cell.charAt(0) : '', turn = type ? +cell.charAt(1) : 0;
        P.type.push(type);
        P.goal.push(turn);
        P.start.push(type ? (turn + 4 - (+level.turns[r].charAt(c))) % 4 : 0); // `turns` taps away from the goal
      });
    });
    return P;
  }
  // An end on the rim, written 'L1' (left side, row 1), 'R0', 'T2' (top, column 2), 'B2': { cell, side }.
  function endOf(P, text) {
    var k = +text.slice(1);
    switch (text.charAt(0)) {
      case 'L': return { cell: k * P.w, side: 3 };
      case 'R': return { cell: k * P.w + P.w - 1, side: 1 };
      case 'T': return { cell: k, side: 0 };
      default: return { cell: (P.h - 1) * P.w + k, side: 2 };
    }
  }
  function isOpen(P, rot, cell, side) {
    return !!P.type[cell] && OPEN[P.type[cell]].indexOf((side - rot[cell] + 4) % 4) >= 0;
  }
  // Where the water gets to: { wet: [true per cell], fed: [true per bowl] }.
  function flow(level, P, rot) {
    var wet = [], from = endOf(P, level.tap), queue = [], cell, side, next;
    var step = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // column, row for each side
    if (isOpen(P, rot, from.cell, from.side)) { wet[from.cell] = true; queue.push(from.cell); }
    while (queue.length) {
      cell = queue.shift();
      for (side = 0; side < 4; side++) {
        if (!isOpen(P, rot, cell, side)) continue;
        var c = cell % P.w + step[side][0], r = Math.floor(cell / P.w) + step[side][1];
        if (c < 0 || r < 0 || c >= P.w || r >= P.h) continue;
        next = r * P.w + c;
        if (!wet[next] && isOpen(P, rot, next, (side + 2) % 4)) { wet[next] = true; queue.push(next); }
      }
    }
    return { wet: wet, fed: level.bowls.map(function (text) { var end = endOf(P, text); return !!wet[end.cell] && isOpen(P, rot, end.cell, end.side); }) };
  }
  function won(level, P, rot) { return flow(level, P, rot).fed.every(function (x) { return x; }); }
  // Turns from the start to the answer written in the level (there may be a shorter way; then the child gets three stars too).
  function bestOf(level) {
    var P = board(level);
    return P.type.reduce(function (n, type, i) { return n + (type ? (P.goal[i] - P.start[i] + 4) % PERIOD[type] : 0); }, 0);
  }
  // Turns over `best` that still earn two stars: a long level forgives more.
  function slack(best) { return Math.max(2, Math.ceil(best / 3)); }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, P, rot, taps, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  // Flat picture, shown only where the 3D one (js/pipe3d.js) cannot be drawn.
  function drawFlat(water) {
    var mark = {};
    mark[endOf(P, level.tap).cell] = '🚰';
    level.bowls.forEach(function (text, i) { mark[endOf(P, text).cell] = water.fed[i] ? '💧' : '🥣'; });
    el.map.style.setProperty('--cols', P.w);
    el.map.style.setProperty('--rows', P.h);
    el.map.innerHTML = P.type.map(function (type, i) {
      var arms = type ? OPEN[type].map(function (side) { return '<i class="s' + (side + rot[i]) % 4 + '"></i>'; }).join('') : '';
      return '<button class="pipe-cell' + (water.wet[i] ? ' wet' : '') + '" data-i="' + i + '">' + arms + (mark[i] ? '<b>' + mark[i] + '</b>' : '') + '</button>';
    }).join('');
    el.map.querySelectorAll('button').forEach(function (b) { b.onclick = function () { tap(+b.dataset.i); }; });
  }

  function draw() {
    var water = flow(level, P, rot);
    if (is3d) Pipe3D.update({ rot: rot, wet: water.wet, fed: water.fed });
    else drawFlat(water);
    el.count.innerHTML = 'Số lần xoay: <b>' + taps + '</b>';
    return water;
  }

  function tap(cell) {
    if (done) return;
    if (!P.type[cell]) return;
    if (P.type[cell] === 'X') return say('Ống chữ thập thì xoay kiểu gì cũng vậy. Thử ống khác nhé!', 'soft');
    rot[cell] = (rot[cell] + 1) % 4;
    taps++;
    cb.onSound('click');
    if (el.say.classList.contains('oops')) say(level.intro);
    if (draw().fed.every(function (x) { return x; })) win();
  }

  function win() {
    var id = ++runId, best = bestOf(level), stars = taps <= best ? 3 : taps <= best + slack(best) ? 2 : 1;
    done = true;
    say(level.bowls.length > 1 ? 'Bát nào cũng có nước rồi!' : 'Nước chảy tới bát của Cún rồi!');
    cb.onSound('item');
    if (is3d) Pipe3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: 'Con xoay ' + taps + ' lần. ' +
        (stars < 3 ? 'Chỉ cần ' + best + ' lần thôi. Lần sau nhìn đường ống trước rồi hãy xoay nhé!' : 'Không thừa lần nào!') });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    rot = P.start.slice();
    taps = 0;
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    P = board(level);
    el = { map: $('pipe-map'), say: $('pipe-say'), count: $('pipe-count') };
    done = false;
    is3d = Pipe3D.attach(el.map, { w: P.w, h: P.h, type: P.type, open: OPEN, tap: endOf(P, level.tap), bowls: level.bowls.map(function (text) { return endOf(P, text); }) }, tap);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('pipe-flat', !is3d);
    $('pipe-goal').innerHTML = '🥣 Đưa nước tới <b>' + (level.bowls.length > 1 ? level.bowls.length + ' bát' : 'bát') + '</b> của Cún';
    reset();
    say(level.intro);
    $('pipe-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(); say(level.intro); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { board: board, endOf: endOf, isOpen: isOpen, flow: flow, won: won, bestOf: bestOf, slack: slack, OPEN: OPEN, PERIOD: PERIOD } };
})();
