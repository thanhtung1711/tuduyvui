// ENGINE: pouring puzzles (planning several steps ahead). Jugs of different sizes; the child taps
// where the water comes from (a jug, or the tap), then where it goes (a jug, or the flower pot to
// throw it away). Pouring stops when the first jug is empty or the second is full. The level is
// won as soon as one jug holds exactly the wanted litres; stars go by the number of pours.
// A place is the number of a jug (from 0), 'tap' or 'pot'.

var Pour = (function () {
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-pours.js uses it too) ----------
  function startOf(level) { return level.start ? level.start.slice() : level.jugs.map(function () { return 0; }); }
  function won(level, amounts) { return amounts.indexOf(level.goal) >= 0; }
  // The jugs after pouring from one place to another; null = nothing would move.
  function pour(level, amounts, from, to) {
    var next = amounts.slice(), n;
    if (from === to) return null;
    if (from === 'tap') {
      if (!level.tap || typeof to !== 'number' || amounts[to] === level.jugs[to]) return null;
      next[to] = level.jugs[to];
    } else if (to === 'pot') {
      if (!level.tap || typeof from !== 'number' || !amounts[from]) return null;
      next[from] = 0;
    } else {
      if (typeof from !== 'number' || typeof to !== 'number') return null;
      n = Math.min(amounts[from], level.jugs[to] - amounts[to]);
      if (!n) return null;
      next[from] -= n;
      next[to] += n;
    }
    return next;
  }
  // Fewest pours to win; -1 = cannot be won.
  function fewest(level) {
    var first = startOf(level), seen = {}, queue = [[first, 0]], places = level.jugs.map(function (c, i) { return i; }), at, i, j, next;
    seen[first.join()] = true;
    while (queue.length) {
      at = queue.shift();
      if (won(level, at[0])) return at[1];
      for (i = 0; i < places.length + 1; i++) {
        for (j = 0; j < places.length + 1; j++) {
          next = pour(level, at[0], i < places.length ? i : 'tap', j < places.length ? j : 'pot');
          if (next && !seen[next.join()]) { seen[next.join()] = true; queue.push([next, at[1] + 1]); }
        }
      }
    }
    return -1;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, amounts, sel, moves, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  // Flat picture, shown only where the 3D one (js/pour3d.js) cannot be drawn.
  function drawFlat() {
    var cell = function (place, inside, cls) {
      return '<button class="pour-cell ' + cls + (place === sel ? ' sel' : '') + '" data-p="' + place + '">' + inside + '</button>';
    };
    var html = level.tap ? cell('tap', '🚰', '') : '';
    html += level.jugs.map(function (cap, i) {
      return cell(i, '<i style="height:' + amounts[i] / cap * 100 + '%"></i><b>' + amounts[i] + '</b><small>bình ' + cap + ' lít</small>', 'jug');
    }).join('');
    if (level.tap) html += cell('pot', '🪴', '');
    el.map.style.setProperty('--cols', level.jugs.length + (level.tap ? 2 : 0));
    el.map.style.setProperty('--rows', 1);
    el.map.innerHTML = html;
    el.map.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { tap(isNaN(b.dataset.p) ? b.dataset.p : +b.dataset.p); };
    });
  }

  function draw() {
    if (is3d) Pour3D.update({ amounts: amounts, sel: done ? null : sel, goal: level.goal });
    else drawFlat();
    el.count.innerHTML = 'Số lần rót: <b>' + moves + '</b>';
  }

  // First tap: where the water comes from. Second tap: where it goes.
  function tap(place) {
    if (done) return;
    var next;
    if (sel === null) {
      if (place === 'pot') return say('Chọn bình có nước trước, rồi mới chạm chậu cây để đổ nước đi nhé!', 'soft');
      if (place !== 'tap' && !amounts[place]) {
        return say('Bình này chưa có nước. Chọn ' + (level.tap ? 'vòi nước hoặc ' : '') + 'bình có nước nhé!', 'soft');
      }
      sel = place;
      cb.onSound('click');
      say(place === 'tap' ? 'Hứng nước vào bình nào? Chạm bình đó nhé!' : 'Rót sang đâu? Chạm bình khác' + (level.tap ? ' hoặc chậu cây' : '') + ' nhé!');
      return draw();
    }
    if (place === sel) { // changed their mind
      sel = null;
      cb.onSound('click');
      say(level.intro);
      return draw();
    }
    next = pour(level, amounts, sel, place);
    if (!next) {
      say(sel === 'tap' && place === 'pot' ? 'Vòi nước chỉ rót vào bình thôi. Chạm một bình nhé!'
        : place === 'tap' ? 'Không rót ngược vào vòi được. Chạm một bình' + (sel === 'tap' ? '' : ' hoặc chậu cây') + ' nhé!'
        : 'Bình này đầy rồi, không rót thêm được. Chọn bình khác nhé!', 'soft');
      return;
    }
    amounts = next;
    sel = null;
    moves++;
    if (won(level, amounts)) return win();
    cb.onSound('good');
    say('Cần một bình có đúng ' + level.goal + ' lít. Rót tiếp nhé!');
    draw();
  }

  function win() {
    var id = ++runId, stars = moves <= level.best ? 3 : moves <= level.best + 2 ? 2 : 1;
    done = true;
    draw();
    say('Đúng ' + level.goal + ' lít rồi!');
    cb.onSound('item');
    if (is3d) Pour3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: 'Con rót ' + moves + ' lần. ' +
        (stars < 3 ? 'Thử xem có cách nào rót ít lần hơn không?' : 'Ít lần nhất rồi đó!') });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    amounts = startOf(level);
    sel = null;
    moves = 0;
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    runId++;
    el = { map: $('pour-map'), say: $('pour-say'), count: $('pour-count') };
    done = false;
    is3d = Pour3D.attach(el.map, { jugs: level.jugs, tap: !!level.tap }, tap);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('pour-flat', !is3d);
    $('pour-goal').innerHTML = '🎯 Cần một bình có đúng <b>' + level.goal + ' lít</b>';
    reset();
    say(level.intro);
    $('pour-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(); say(level.intro); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop, logic: { startOf: startOf, pour: pour, won: won, fewest: fewest } };
})();
