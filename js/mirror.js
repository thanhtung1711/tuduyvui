// ENGINE: mirror puzzles (symmetry). Half of a picture of blocks is given; the child picks a block
// from the tray and taps cells to build what the mirror would show, then presses "look in the
// mirror" to check. A board is a flat list of characters, row by row: '.' empty or a block id.

var Mirror = (function () {
  var BLOCKS = {
    r: { name: 'hộp đỏ', emoji: '🟥' }, b: { name: 'trụ xanh', emoji: '🟦' },
    y: { name: 'nón vàng', emoji: '🟨' }, g: { name: 'bóng xanh lá', emoji: '🟢' }
  };
  var SHOW_MS = 1700;    // wrong cells stay marked this long
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-mirrors.js uses it too) ----------
  function shape(level) { return { w: level.grid[0].length, h: level.grid.length, mirror: level.mirror }; }

  // The cells that show the same thing as cell i: its picture in each mirror, and itself.
  function partners(s, i) {
    var r = Math.floor(i / s.w), c = i % s.w, out = [i];
    if (s.mirror !== 'h') out.push(r * s.w + (s.w - 1 - c));
    if (s.mirror !== 'v') out.push((s.h - 1 - r) * s.w + c);
    if (s.mirror === 'both') out.push((s.h - 1 - r) * s.w + (s.w - 1 - c));
    return out;
  }

  // Which cells are there from the start: list of true / false.
  function givenOf(level) {
    var s = shape(level), g = level.given, out = [], r, c;
    for (r = 0; r < s.h; r++) {
      for (c = 0; c < s.w; c++) {
        out.push(g === 'left' ? c < s.w / 2 : g === 'top' ? r < s.h / 2 : g === 'topleft' ? c < s.w / 2 && r < s.h / 2
          : g[r].charAt(c) === '#');
      }
    }
    return out;
  }

  function solutionOf(level) { return level.grid.join('').split(''); }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, S, given, answer, board, brush, bad, tries, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  function picture(id) {
    var url = is3d && Mirror3D.thumb(id);
    return url ? '<img src="' + url + '" alt="" draggable="false">' : '<span class="emo">' + BLOCKS[id].emoji + '</span>';
  }

  function drawTray() {
    var used = Object.keys(BLOCKS).filter(function (id) { return answer.indexOf(id) >= 0; });
    el.tray.innerHTML = used.map(function (id) {
      return '<button class="veg' + (brush === id ? ' on' : '') + '" data-b="' + id + '">' + picture(id) + '<b>' + capital(BLOCKS[id].name) + '</b></button>';
    }).join('') + '<button class="veg dig' + (brush === '.' ? ' on' : '') + '" data-b="."><span class="emo">🧽</span><b>Bỏ khối</b></button>';
    el.tray.querySelectorAll('.veg').forEach(function (b) {
      b.onclick = function () { if (!done) { brush = b.dataset.b; cb.onSound('click'); drawTray(); } };
    });
  }

  // Flat picture, shown only where the 3D one (js/mirror3d.js) cannot be drawn.
  function drawFlat() {
    var html = '';
    el.map.style.setProperty('--cols', S.w);
    el.map.style.setProperty('--rows', S.h);
    board.forEach(function (v, i) {
      var r = Math.floor(i / S.w), c = i % S.w;
      html += '<button class="bed tile2' + (given[i] ? ' given' : '') + (bad[i] ? ' bad' : '') +
        (S.mirror !== 'v' && r === S.h / 2 ? ' bt' : '') + (S.mirror !== 'h' && c === S.w / 2 ? ' bl' : '') + '" data-i="' + i + '">' +
        (v === '.' ? '' : BLOCKS[v].emoji) + '</button>';
    });
    el.map.innerHTML = html;
    el.map.querySelectorAll('.bed').forEach(function (b) { b.onclick = function () { tapCell(+b.dataset.i); }; });
  }

  function draw() {
    if (is3d) Mirror3D.update({ board: board, given: given, bad: bad });
    else drawFlat();
    drawTray();
  }

  function tapCell(i) {
    if (done) return;
    if (given[i]) return say('Khối này có sẵn rồi. Mình xếp vào các ô sáng màu nhé!', 'soft');
    board[i] = board[i] === brush ? '.' : brush; // tapping the same block again takes it away
    bad = {};
    cb.onSound(board[i] === '.' ? 'click' : 'good');
    draw();
  }

  function check() {
    if (done) return;
    var id = ++runId, wrong = 0;
    bad = {};
    board.forEach(function (v, i) { if (v !== answer[i]) { bad[i] = true; wrong++; } });
    tries++;
    if (!wrong) return win();
    if (is3d) Mirror3D.act('no');
    say('Còn ' + wrong + ' ô chưa giống trong gương (ô đang đỏ). Sửa lại nhé!', 'soft');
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
    say('Giống hệt trong gương rồi!');
    cb.onSound('item');
    if (is3d) Mirror3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: tries === 1 ? 'Con soi gương một lần là đúng hết!'
        : 'Con soi gương ' + tries + ' lần mới đúng. Lần sau xem kỹ từng ô rồi hãy soi nhé!' });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    board = answer.map(function (v, i) { return given[i] ? v : '.'; });
    bad = {};
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { root: $('screen-mirror'), map: $('mirror-map'), say: $('mirror-say'), tray: $('mirror-tray') };
    S = shape(level);
    given = givenOf(level);
    answer = solutionOf(level);
    brush = Object.keys(BLOCKS).filter(function (id) { return answer.indexOf(id) >= 0; })[0];
    tries = 0;
    done = false;
    is3d = Mirror3D.attach(el.map, S, tapCell);
    el.map.classList.toggle('is-3d', is3d);
    reset();
    say(level.intro);
    $('mirror-check').onclick = check;
    $('mirror-clear').onclick = function () { if (!done) { cb.onSound('click'); runId++; reset(); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { shape: shape, partners: partners, givenOf: givenOf, solutionOf: solutionOf, BLOCKS: BLOCKS } };
})();
