// ENGINE: cake-tower puzzles (planning, thinking backwards). Cakes of different sizes are piled on
// three plates. Tapping a plate lifts its top cake, tapping another plate puts it down; a cake
// never goes on a smaller one. The level is won when the plates look like the picture in the
// panel; stars go by the number of moves.
// Plates are lists of cake sizes, bottom first: [[3, 2], [], [1]].

var Tower = (function () {
  var COLORS = ['', '#ff8fa8', '#ffc933', '#63d2a1', '#6aa8ff', '#b68cf0']; // by size of cake
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-towers.js uses it too) ----------
  function copy(pegs) { return pegs.map(function (p) { return p.slice(); }); }
  function key(pegs) { return pegs.map(function (p) { return p.join(''); }).join('|'); }
  function canMove(pegs, from, to) {
    var a = pegs[from], b = pegs[to];
    return from !== to && a.length > 0 && (!b.length || b[b.length - 1] > a[a.length - 1]);
  }
  function move(pegs, from, to) {
    var next = copy(pegs);
    next[to].push(next[from].pop());
    return next;
  }
  // Fewest moves from the start to the goal; -1 = cannot be done.
  function fewest(level) {
    var goal = key(level.goal), seen = {}, queue = [[level.start, 0]], at, a, b, next;
    seen[key(level.start)] = true;
    while (queue.length) {
      at = queue.shift();
      if (key(at[0]) === goal) return at[1];
      for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) {
        if (!canMove(at[0], a, b)) continue;
        next = move(at[0], a, b);
        if (!seen[key(next)]) { seen[key(next)] = true; queue.push([next, at[1] + 1]); }
      }
    }
    return -1;
  }
  // Moves over the fewest that still earn two stars: a long level forgives more.
  function slack(best) { return Math.max(2, Math.ceil(best / 3)); }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, pegs, lifted, moves, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  // Three plates drawn flat: the picture to copy, and the board where 3D cannot be drawn.
  function flat(state, tag, up) {
    return state.map(function (peg, i) {
      return '<' + tag + ' class="tower-peg" data-p="' + i + '">' + peg.map(function (size, k) {
        return '<i class="' + (up === i && k === peg.length - 1 ? 'up' : '') + '" style="--w:' + (28 + size * 14) + '%;--c:' + COLORS[size] + '"></i>';
      }).reverse().join('') + '<u></u></' + tag + '>';
    }).join('');
  }

  function draw() {
    if (is3d) Tower3D.update({ pegs: pegs, lifted: done ? -1 : lifted });
    else {
      el.map.innerHTML = flat(pegs, 'button', lifted);
      el.map.querySelectorAll('button').forEach(function (b) { b.onclick = function () { tap(+b.dataset.p); }; });
    }
    el.count.innerHTML = 'Số lần chuyển: <b>' + moves + '</b>';
  }

  // First tap lifts the top cake of a plate, second tap puts it on a plate.
  function tap(peg) {
    if (done) return;
    if (lifted < 0) {
      if (!pegs[peg].length) return say('Đĩa này chưa có bánh. Chạm đĩa có bánh để nhấc chiếc trên cùng nhé!', 'soft');
      lifted = peg;
      cb.onSound('click');
      return draw();
    }
    if (peg === lifted) { // put it back
      lifted = -1;
      cb.onSound('click');
      return draw();
    }
    if (!canMove(pegs, lifted, peg)) {
      if (is3d) Tower3D.act('no');
      return say('Bánh to không đặt lên bánh nhỏ được, bánh nhỏ sẽ bẹp mất! Chọn đĩa khác nhé!', 'soft');
    }
    pegs = move(pegs, lifted, peg);
    lifted = -1;
    moves++;
    if (key(pegs) === key(level.goal)) return win();
    cb.onSound('good');
    if (el.say.classList.contains('oops')) say(level.intro);
    draw();
  }

  function win() {
    var id = ++runId, stars = moves <= level.best ? 3 : moves <= level.best + slack(level.best) ? 2 : 1;
    done = true;
    draw();
    say('Giống hệt hình mẫu rồi!');
    cb.onSound('item');
    if (is3d) Tower3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: 'Con chuyển ' + moves + ' lần. ' +
        (stars < 3 ? 'Ít nhất là ' + level.best + ' lần. Thử lại xem có làm được không?' : 'Ít lần nhất rồi đó!') });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    pegs = copy(level.start);
    lifted = -1;
    moves = 0;
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { map: $('tower-map'), say: $('tower-say'), count: $('tower-count') };
    done = false;
    is3d = Tower3D.attach(el.map, { cakes: level.cakes }, tap);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('tower-flat', !is3d);
    $('tower-goal').innerHTML = flat(level.goal, 'span', -1);
    reset();
    say(level.intro);
    $('tower-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(); say(level.intro); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop, logic: { canMove: canMove, move: move, key: key, fewest: fewest, slack: slack } };
})();
