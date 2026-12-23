// ENGINE: bridge puzzles (finding a way through, without getting stuck). Islands joined by bridges;
// the puppy walks from island to island and picks up bones. Two kinds of level:
// 'islands'  a bone lies on every island, and an island sinks when the puppy leaves it:
//            visit every island once;
// 'bridges'  a bone lies on every bridge, and a bridge breaks when the puppy has crossed it:
//            cross every bridge once.
// The level is won when no bone is left. Stuck is not lost: "Step back" takes the last step back.
// Stars go by how often the child stepped back or started again.

var Bridge = (function () {
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes
  var WALK_MS = 450;

  // ---------- logic (no page needed; tests/check-bridges.js uses it too) ----------
  // A walk is the list of islands the puppy has been on, in order.
  function edgeKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  function joined(level, a, b) {
    return level.edges.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
  }
  function usedEdges(walk) {
    var used = {}, i;
    for (i = 1; i < walk.length; i++) used[edgeKey(walk[i - 1], walk[i])] = true;
    return used;
  }
  // May the puppy step from the end of the walk to island `to`?
  function canStep(level, walk, to) {
    var at = walk[walk.length - 1];
    if (!joined(level, at, to)) return false;
    return level.kind === 'islands' ? walk.indexOf(to) < 0 : !usedEdges(walk)[edgeKey(at, to)];
  }
  function steps(level, walk) {
    return level.nodes.map(function (n, i) { return i; }).filter(function (to) { return canStep(level, walk, to); });
  }
  function bonesLeft(level, walk) {
    return level.kind === 'islands' ? level.nodes.length - walk.length : level.edges.length - (walk.length - 1);
  }
  // From this walk on: { win: can it still be won, trap: can the puppy still get stuck }.
  function outcome(level, walk) {
    var out = { win: false, trap: false }, next = steps(level, walk);
    if (!bonesLeft(level, walk)) { out.win = true; return out; }
    if (!next.length) { out.trap = true; return out; }
    next.forEach(function (to) {
      if (out.win && out.trap) return;
      var o = outcome(level, walk.concat(to));
      out.win = out.win || o.win;
      out.trap = out.trap || o.trap;
    });
    return out;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, walk, slips, done, busy, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  // Flat picture, shown only where the 3D one (js/bridge3d.js) cannot be drawn.
  function drawFlat() {
    var used = usedEdges(walk), at = walk[walk.length - 1], xs = level.nodes.map(function (n) { return n[0]; }), ys = level.nodes.map(function (n) { return n[1]; });
    var w = Math.max.apply(null, xs) + 1, h = Math.max.apply(null, ys) + 1, html = '<svg viewBox="0 0 ' + w * 100 + ' ' + h * 100 + '">';
    level.edges.forEach(function (e) {
      var gone = level.kind === 'islands' ? (walk.indexOf(e[0]) >= 0 && e[0] !== at) || (walk.indexOf(e[1]) >= 0 && e[1] !== at) : used[edgeKey(e[0], e[1])];
      var a = level.nodes[e[0]], b = level.nodes[e[1]];
      html += '<line class="' + (gone ? 'gone' : '') + '" x1="' + (a[0] * 100 + 50) + '" y1="' + (a[1] * 100 + 50) + '" x2="' + (b[0] * 100 + 50) + '" y2="' + (b[1] * 100 + 50) + '"/>';
    });
    level.nodes.forEach(function (n, i) {
      var sunk = level.kind === 'islands' && walk.indexOf(i) >= 0 && i !== at;
      html += '<g data-n="' + i + '"><circle class="' + (sunk ? 'gone' : '') + '" cx="' + (n[0] * 100 + 50) + '" cy="' + (n[1] * 100 + 50) + '" r="34"/>' +
        '<text x="' + (n[0] * 100 + 50) + '" y="' + (n[1] * 100 + 66) + '">' + (i === at ? '🐶' : level.kind === 'islands' && !sunk ? '🦴' : '') + '</text></g>';
    });
    el.map.innerHTML = html + '</svg>';
    el.map.querySelectorAll('g').forEach(function (g) { g.onclick = function () { tap(+g.dataset.n); }; });
  }

  function draw(walked) {
    if (is3d) Bridge3D.update({ walk: walk, walked: !!walked });
    else drawFlat();
    el.goal.innerHTML = '🦴 Còn <b>' + bonesLeft(level, walk) + '</b> khúc xương';
    el.count.innerHTML = 'Số lần đi lại: <b>' + slips + '</b>';
  }

  function tap(node) {
    if (done || busy) return;
    var id;
    if (!walk.length) { // the child chooses where the puppy starts
      walk = [node];
      cb.onSound('good');
      say('Cún đứng ở đây nhé. Giờ chạm đảo bên cạnh để Cún đi qua cầu!');
      return draw();
    }
    if (node === walk[walk.length - 1]) return;
    if (!canStep(level, walk, node)) {
      return say(!joined(level, walk[walk.length - 1], node) ? 'Không có cầu nối thẳng tới đảo đó. Chọn đảo có cầu nối với đảo Cún đang đứng nhé!'
        : level.kind === 'islands' ? 'Đảo đó chìm mất rồi, Cún không quay lại được!' : 'Cầu đó gãy mất rồi, Cún không qua được nữa!', 'soft');
    }
    walk = walk.concat(node);
    cb.onSound('good');
    if (el.say.classList.contains('oops')) say(level.intro);
    draw(true);
    if (!bonesLeft(level, walk)) return win();
    if (!steps(level, walk).length) {
      // let the puppy arrive before saying it is stuck
      id = ++runId;
      busy = true;
      setTimeout(function () {
        if (id !== runId) return;
        busy = false;
        if (is3d) Bridge3D.act('no');
        say('Hết đường đi mà vẫn còn xương! Bấm "Lùi lại" để đi lại bước vừa rồi nhé.', 'soft');
      }, is3d ? WALK_MS : 0);
    }
  }

  function back() {
    if (done || !walk.length || (walk.length === 1 && level.start !== undefined)) return;
    runId++;
    busy = false;
    walk = walk.slice(0, -1);
    slips++;
    cb.onSound('click');
    say(level.intro);
    draw();
  }

  function win() {
    var id = ++runId, stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;
    done = true;
    say('Nhặt hết xương rồi!');
    cb.onSound('item');
    setTimeout(function () { if (id === runId && is3d) Bridge3D.act('celebrate'); }, is3d ? WALK_MS : 0);
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: slips === 0 ? 'Con đi một mạch, không phải đi lại lần nào!'
        : 'Con phải đi lại ' + slips + ' lần. Lần sau nhìn hết các cây cầu rồi hãy đi nhé!' });
    }, is3d ? WIN_WAIT_MS + WALK_MS : 300);
  }

  function reset(counts) {
    runId++;
    busy = false;
    if (counts && walk.length > (level.start === undefined ? 0 : 1)) slips++;
    walk = level.start === undefined ? [] : [level.start];
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    el = { map: $('bridge-map'), say: $('bridge-say'), goal: $('bridge-goal'), count: $('bridge-count') };
    slips = 0;
    done = false;
    walk = [];
    is3d = Bridge3D.attach(el.map, { nodes: level.nodes, edges: level.edges, kind: level.kind, walkMs: WALK_MS }, tap);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('bridge-flat', !is3d);
    $('bridge-how').textContent = level.kind === 'islands' ? 'Cún rời đảo nào thì đảo đó chìm xuống. Chạm đảo có cầu nối để đi tiếp.'
      : 'Cún qua cầu nào thì cầu đó gãy. Chạm đảo có cầu nối để đi tiếp.';
    reset(false);
    say(level.intro);
    $('bridge-back').onclick = back;
    $('bridge-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(true); say(level.intro); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { joined: joined, canStep: canStep, steps: steps, bonesLeft: bonesLeft, outcome: outcome, edgeKey: edgeKey, usedEdges: usedEdges } };
})();
