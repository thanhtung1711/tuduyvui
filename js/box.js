// ENGINE: box puzzles (piles of boxes seen from different sides). Three kinds of level:
// 'count' pick how many boxes there are, 'view' pick the picture of the pile seen from one side,
// 'build' tap cells to pile boxes until the pile looks like the given pictures.
// A pile is a flat list of heights, row by row, back row first.

var Box = (function () {
  var VIEWS = { front: 'Nhìn từ phía trước', side: 'Nhìn từ bên phải', top: 'Nhìn từ trên xuống' };
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-boxes.js uses it too) ----------
  // tall = the highest pile of the level; a built pile may not go higher.
  function shape(level) {
    var h = level.heights.join('').split('').map(Number);
    return { w: level.heights[0].length, d: level.heights.length, h: h, tall: Math.max.apply(null, h) };
  }
  function total(h) { return h.reduce(function (a, b) { return a + b; }, 0); }

  // The picture of pile h from one side, written as in js/box-data.js.
  function viewOf(S, h, view) {
    var out = [], r, c, best;
    if (view === 'top') {
      for (r = 0; r < S.d; r++) out.push(h.slice(r * S.w, r * S.w + S.w).map(function (n) { return n ? 1 : 0; }).join(''));
      return out.join('/');
    }
    if (view === 'front') {
      for (c = 0; c < S.w; c++) { best = 0; for (r = 0; r < S.d; r++) best = Math.max(best, h[r * S.w + c]); out.push(best); }
    } else { // from the right: the front row is on the left of the picture
      for (r = S.d - 1; r >= 0; r--) { best = 0; for (c = 0; c < S.w; c++) best = Math.max(best, h[r * S.w + c]); out.push(best); }
    }
    return out.join('');
  }

  // What the child has to find: a number ('count'), a picture ('view').
  function answerOf(level) {
    var S = shape(level);
    return level.kind === 'count' ? total(S.h) : level.kind === 'view' ? viewOf(S, S.h, level.view) : null;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, S, pile, mode, wrong, out, tries, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  // A flat picture of a view: squares on a grid.
  function picture(view, text) {
    var rows = [], r, cols;
    if (view === 'top') rows = text.split('/').map(function (row) { return row.split('').map(Number); });
    else {
      cols = text.split('').map(Number);
      for (r = S.tall; r >= 1; r--) rows.push(cols.map(function (n) { return n >= r ? 1 : 0; }));
    }
    return '<span class="box-view' + (view === 'top' ? ' top' : '') + '" style="--cols:' + rows[0].length + '">' + rows.map(function (row) {
      return row.map(function (on) { return '<i class="' + (on ? 'on' : '') + '"></i>'; }).join('');
    }).join('') + '</span>';
  }

  function drawPanel() {
    var html, right = answerOf(level);
    if (level.kind === 'build') {
      html = '<div class="prog-title"><b>Hình cần xếp</b><small>đã đặt ' + total(pile) + ' hộp</small></div><div class="box-goals">' +
        level.show.map(function (v) { return '<div class="box-goal">' + picture(v, viewOf(S, S.h, v)) + '<b>' + VIEWS[v] + '</b></div>'; }).join('') +
        '</div><div class="box-tools">' +
        '<button class="veg' + (mode === 1 ? ' on' : '') + '" data-mode="1"><span class="emo">➕</span><b>Thêm hộp</b></button>' +
        '<button class="veg dig' + (mode === -1 ? ' on' : '') + '" data-mode="-1"><span class="emo">➖</span><b>Bớt hộp</b></button></div>' +
        '<div class="row"><button class="btn white" id="box-clear">↺ Làm lại</button><button class="btn green" id="box-check">🔍 Xem thử</button></div>';
    } else {
      html = '<div class="prog-title"><b>' + (level.kind === 'count' ? 'Có tất cả mấy hộp?' : VIEWS[level.view]) + '</b><small>chọn một ô</small></div>' +
        '<div class="box-options' + (level.kind === 'count' ? ' numbers' : '') + '">' + level.options.map(function (o, i) {
          return '<button class="veg' + (out[i] ? ' out' : '') + (done && o === right ? ' on' : '') + '" data-i="' + i + '"' + (out[i] ? ' disabled' : '') + '>' +
            (level.kind === 'count' ? '<span class="num">' + o + '</span>' : picture(level.view, o)) + '</button>';
        }).join('') + '</div>';
    }
    el.panel.innerHTML = html;
    el.panel.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { choose(+b.dataset.i); }; });
    el.panel.querySelectorAll('[data-mode]').forEach(function (b) {
      b.onclick = function () { if (!done) { mode = +b.dataset.mode; cb.onSound('click'); drawPanel(); } };
    });
    if ($('box-check')) {
      $('box-check').onclick = check;
      $('box-clear').onclick = function () { if (!done) { cb.onSound('click'); pile = pile.map(function () { return 0; }); draw(); } };
    }
  }

  // Flat picture, shown only where the 3D one (js/box3d.js) cannot be drawn: the pile from above,
  // each cell with its number of boxes.
  function drawFlat() {
    el.map.style.setProperty('--cols', S.w);
    el.map.style.setProperty('--rows', S.d);
    el.map.innerHTML = pile.map(function (n, i) { return '<button class="box-cell" data-c="' + i + '">' + (n || '') + '</button>'; }).join('');
    el.map.querySelectorAll('.box-cell').forEach(function (b) { b.onclick = function () { tapCell(+b.dataset.c); }; });
  }

  function draw() {
    if (is3d) Box3D.update({ h: pile });
    else drawFlat();
    drawPanel();
  }

  // ---------- 'count' and 'view': pick one ----------
  function choose(i) {
    if (done || out[i]) return;
    if (level.options[i] === answerOf(level)) {
      return win(level.kind === 'count' ? 'Đúng rồi, có ' + level.options[i] + ' hộp!' : 'Đúng rồi, Cún thấy đúng hình đó!',
        wrong === 0 ? 3 : wrong === 1 ? 2 : 1,
        wrong === 0 ? 'Con chọn đúng ngay lần đầu!' : 'Con chọn sai ' + wrong + ' lần. Lần sau xem kỹ rồi hãy chọn nhé!');
    }
    wrong++;
    out[i] = true;
    if (is3d) Box3D.act('no');
    say(level.kind === 'count' ? 'Chưa đúng. Đếm từng chồng một, nhớ cả hộp nằm dưới và hộp bị che nhé!'
      : level.view === 'top' ? 'Chưa đúng. Nhìn từ trên xuống: ô nào có hộp thì tô màu, ô nào trống thì để trắng.'
        : 'Chưa đúng. Vuốt ngang để xoay, thử nhìn từ chỗ Cún đứng xem sao!', 'soft');
    drawPanel();
  }

  // ---------- 'build': pile boxes ----------
  function tapCell(i) {
    if (done || level.kind !== 'build') return;
    if (mode === 1 && pile[i] >= S.tall) return say('Chồng cao thế là đủ rồi, không cần cao hơn đâu!', 'soft');
    if (mode === -1 && !pile[i]) return say('Ô này không có hộp để bớt.', 'soft');
    pile[i] += mode;
    cb.onSound(mode === 1 ? 'good' : 'click');
    draw();
  }

  function check() {
    if (done) return;
    if (!total(pile)) return say('Chưa có hộp nào. Chạm vào ô để đặt hộp nhé!', 'soft');
    var off = level.show.filter(function (v) { return viewOf(S, pile, v) !== viewOf(S, S.h, v); });
    tries++;
    if (!off.length) {
      return win('Giống hệt hình vẽ rồi!', tries === 1 ? 3 : tries <= 3 ? 2 : 1,
        tries === 1 ? 'Con xem thử một lần là đúng!' : 'Con xem thử ' + tries + ' lần mới đúng. Lần sau so kỹ từng hình rồi hãy thử nhé!');
    }
    if (is3d) Box3D.act('no');
    say('Chưa giống: ' + off.map(function (v) { return VIEWS[v].toLowerCase(); }).join(', ') + '. Sửa lại nhé!', 'soft');
  }

  function win(text, stars, more) {
    var id = ++runId;
    done = true;
    say(text);
    cb.onSound('item');
    if (is3d) Box3D.act('celebrate');
    drawPanel();
    setTimeout(function () {
      if (id === runId) cb.onWin({ level: level, stars: stars, text: more });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { map: $('box-map'), say: $('box-say'), panel: $('box-panel') };
    S = shape(level);
    pile = level.kind === 'build' ? S.h.map(function () { return 0; }) : S.h.slice();
    mode = 1;
    wrong = 0;
    out = {};
    tries = 0;
    done = false;
    is3d = Box3D.attach(el.map, { w: S.w, d: S.d, tall: S.tall, stand: level.kind === 'view' ? level.view : '' },
      function (cell) { tapCell(cell); });
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('box-flat', !is3d);
    draw();
    say(level.intro);
  }

  function stop() { runId++; }

  return { start: start, stop: stop, logic: { shape: shape, total: total, viewOf: viewOf, answerOf: answerOf } };
})();
