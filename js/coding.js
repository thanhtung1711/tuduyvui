// ENGINE: puppy puzzles (block coding). The child taps blocks to build a program, then runs
// it and watches the puppy follow it.
// Program = list of nodes { type, n?, body? }; 'repeat' and 'iftree' have a body.

var Coding = (function () {
  var BLOCKS = {
    forward: { icon: '⬆️', name: 'Đi tới' },
    left: { icon: '↩️', name: 'Rẽ trái' },
    right: { icon: '↪️', name: 'Rẽ phải' },
    repeat: { icon: '🔁', name: 'Lặp lại', holds: true },
    iftree: { icon: '🌳', name: 'Nếu gặp cây', holds: true }
  };
  var DIRS = ['up', 'right', 'down', 'left'];
  var MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // [row, column]
  var MOVE_MS = 550; // one step or turn of the puppy
  var REST_MS = 350; // stands still before the next block starts
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes
  var MAX_STEPS = 400;

  // Flat puppy seen from above, looking up; turned with CSS rotate. The flat map and puppy are
  // shown only where the 3D ones (js/pup3d.js) cannot be drawn.
  var PUPPY = '<svg viewBox="0 0 100 100">' +
    '<path class="tail" d="M50 84 Q50 97 60 97" fill="none" stroke="#b9713a" stroke-width="7" stroke-linecap="round"/>' +
    '<g fill="#f3c998"><ellipse cx="31" cy="55" rx="6" ry="8"/><ellipse cx="69" cy="55" rx="6" ry="8"/>' +
    '<ellipse cx="32" cy="83" rx="6" ry="7"/><ellipse cx="68" cy="83" rx="6" ry="7"/></g>' +
    '<ellipse cx="50" cy="66" rx="20" ry="24" fill="#d98f4e"/><ellipse cx="55" cy="72" rx="9" ry="11" fill="#f3c998"/>' +
    '<rect x="35" y="45" width="30" height="7" rx="3.5" fill="#e5484d"/>' +
    '<circle cx="50" cy="31" r="20" fill="#d98f4e"/><ellipse cx="50" cy="19" rx="10" ry="10" fill="#f3c998"/>' +
    '<ellipse cx="29" cy="34" rx="7" ry="13" fill="#8a4f22" transform="rotate(14 29 34)"/>' +
    '<ellipse cx="71" cy="34" rx="7" ry="13" fill="#8a4f22" transform="rotate(-14 71 34)"/>' +
    '<circle cx="42" cy="27" r="3.4" fill="#1f2a44"/><circle cx="58" cy="27" r="3.4" fill="#1f2a44"/>' +
    '<ellipse cx="50" cy="12" rx="5" ry="3.6" fill="#1f2a44"/></svg>';

  var el = {}, cb = {};
  var level, grid, program, target; // target: list that receives the next block
  var pup, bones, running = false, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }

  // ---------- map ----------
  function buildGrid() {
    var w = level.map[0].length + 2, edge = new Array(w + 1).join('#');
    grid = [edge].concat(level.map.map(function (r) { return '#' + r + '#'; }), edge);
  }

  function resetPup() {
    bones = {};
    grid.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        if (ch === 'S') pup = { r: r, c: c, dir: DIRS.indexOf(level.dir), angle: DIRS.indexOf(level.dir) * 90 };
        if (ch === 'b') bones[r + ',' + c] = true;
      });
    });
  }

  function drawMap() {
    is3d = Pup3D.attach(el.map, grid);
    el.map.classList.toggle('is-3d', is3d);
    if (is3d) return drawPup(false);
    var cols = grid[0].length;
    el.map.style.setProperty('--cols', cols);
    el.map.style.setProperty('--rows', grid.length);
    var html = '';
    grid.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        html += '<div class="cell ' + (ch === '#' ? 'tree' : 'grass') + '" data-at="' + r + ',' + c + '">' +
          (ch === '#' ? '🌳' : ch === 'G' ? '🏠' : ch === 'b' ? '<span class="bone">🦴</span>' : '') + '</div>';
      });
    });
    el.map.innerHTML = html + '<div class="pup" id="pup">' + PUPPY + '<i class="nose-arrow"></i></div>';
    el.pup = $('pup');
    el.map.style.setProperty('--move', MOVE_MS + 'ms');
    drawPup(false);
  }

  function drawPup(animate) {
    if (is3d) {
      Pup3D.place(pup.c, pup.r, pup.angle, animate ? MOVE_MS : 0);
      return Pup3D.bones(bones);
    }
    el.pup.style.transition = animate ? '' : 'none';
    el.pup.style.transform = 'translate(' + pup.c * 100 + '%,' + pup.r * 100 + '%) rotate(' + pup.angle + 'deg)';
    if (!animate) el.pup.getBoundingClientRect(); // apply before transitions return
    el.map.querySelectorAll('.bone').forEach(function (b) {
      b.classList.toggle('taken', !bones[b.parentNode.dataset.at]);
    });
  }

  function treeAhead() {
    var m = MOVES[pup.dir];
    return grid[pup.r + m[0]][pup.c + m[1]] === '#';
  }

  // ---------- program ----------
  function countBlocks(list) {
    return list.reduce(function (n, b) { return n + 1 + (b.body ? countBlocks(b.body) : 0); }, 0);
  }

  // How many holding blocks surround a list (0 = main list).
  function depthOf(list, from, d) {
    if (list === from) return d;
    for (var i = 0; i < from.length; i++) {
      var f = from[i].body ? depthOf(list, from[i].body, d + 1) : -1;
      if (f >= 0) return f;
    }
    return -1;
  }

  function add(type) {
    if (running) return;
    if (level.max && countBlocks(program) >= level.max) {
      return say('Màn này chỉ được dùng ' + level.max + ' khối thôi. Bỏ bớt khối nào nhỉ?', 'bad');
    }
    var node = { type: type };
    if (BLOCKS[type].holds) {
      if (depthOf(target, program, 0) >= 2) return say('Lồng nhiều lớp quá rồi, để ra ngoài nhé!', 'bad');
      node.body = [];
      if (type === 'repeat') node.n = 2;
    }
    target.push(node);
    if (node.body) target = node.body; // next blocks go inside
    cb.onSound('click');
    putPupBack();
    drawProgram();
  }

  function removeNode(list, node) {
    var i = list.indexOf(node);
    if (i >= 0) { list.splice(i, 1); return true; }
    return list.some(function (b) { return b.body && removeNode(b.body, node); });
  }

  function tile(type, extra) {
    return '<span class="ico">' + BLOCKS[type].icon + '</span><span>' + (extra || BLOCKS[type].name) + '</span>';
  }

  function drawList(list) {
    var box = document.createElement('div');
    box.className = 'blocks';
    list.forEach(function (node) { box.appendChild(drawNode(node)); });
    var slot = document.createElement('button');
    slot.className = 'slot' + (list === target ? ' on' : '');
    slot.textContent = '＋';
    slot.title = 'Thêm khối vào đây';
    slot.onclick = function () { if (!running) { target = list; cb.onSound('click'); drawProgram(); } };
    box.appendChild(slot);
    return box;
  }

  function button(cls, text, title, onclick) {
    var b = document.createElement('button');
    b.className = cls;
    b.innerHTML = text;
    b.title = title;
    b.onclick = function () { if (!running) { cb.onSound('click'); onclick(); putPupBack(); drawProgram(); } };
    return b;
  }

  function drawNode(node) {
    function remove() {
      removeNode(program, node);
      if (depthOf(target, program, 0) < 0) target = program;
    }
    var d;
    if (!node.body) {
      d = button('tile b-' + node.type, tile(node.type), 'Chạm để bỏ khối này', remove);
    } else {
      d = document.createElement('div');
      d.className = 'holder b-' + node.type;
      var head = document.createElement('div');
      head.className = 'head';
      head.innerHTML = '<span class="ico">' + BLOCKS[node.type].icon + '</span><b>' + BLOCKS[node.type].name + '</b>';
      if (node.type === 'repeat') {
        head.appendChild(button('num', '−', 'Bớt', function () { node.n = Math.max(2, node.n - 1); }));
        head.insertAdjacentHTML('beforeend', '<b class="times">' + node.n + ' lần</b>');
        head.appendChild(button('num', '＋', 'Thêm', function () { node.n = Math.min(9, node.n + 1); }));
      }
      head.appendChild(button('num del', '✕', 'Bỏ khối này', remove));
      d.appendChild(head);
      d.appendChild(drawList(node.body));
    }
    node.el = d;
    return d;
  }

  function drawProgram() {
    el.program.innerHTML = '';
    el.program.appendChild(drawList(program));
    var n = countBlocks(program);
    el.count.textContent = n + (level.max ? ' / ' + level.max : '') + ' khối';
    var on = el.program.querySelector('.slot.on');
    if (on) on.scrollIntoView({ block: 'nearest' });
  }

  function drawPalette() {
    el.palette.innerHTML = '';
    level.blocks.forEach(function (type) {
      var b = document.createElement('button');
      b.className = 'tile b-' + type;
      b.dataset.type = type;
      b.innerHTML = tile(type);
      b.onclick = function () { add(type); };
      el.palette.appendChild(b);
    });
  }

  // ---------- run ----------
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'bad' || sound === 'soft');
    if (sound) cb.onSound(sound);
  }

  function* steps(list) {
    for (var node of list) {
      if (node.type === 'repeat') {
        for (var i = 0; i < node.n; i++) yield* steps(node.body);
      } else if (node.type === 'iftree') {
        yield node;
        if (treeAhead()) yield* steps(node.body);
      } else yield node;
    }
  }

  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function light(node) {
    el.program.querySelectorAll('.lit').forEach(function (b) { b.classList.remove('lit'); });
    if (node) { node.el.classList.add('lit'); node.el.scrollIntoView({ block: 'nearest' }); }
  }

  function setRunning(on) {
    running = on;
    el.root.classList.toggle('running', on);
    el.run.innerHTML = on ? '⏹ Dừng' : '▶ Chạy';
  }

  function putPupBack() { resetPup(); drawPup(false); }

  function stop() {
    runId++;
    if (!el.root) return; // nothing started yet
    setRunning(false);
    light(null);
  }

  async function run() {
    if (running) { stop(); putPupBack(); return; }
    if (!countBlocks(program)) return say('Chọn vài khối lệnh trước đã nhé!', 'soft');
    var id = ++runId, count = 0, gotBone;
    putPupBack();
    setRunning(true);
    say('Cún đang chạy...');
    for (var node of steps(program)) {
      if (++count > MAX_STEPS) break;
      light(node);
      gotBone = false;
      if (node.type === 'left' || node.type === 'right') {
        var t = node.type === 'left' ? -1 : 1;
        pup.dir = (pup.dir + t + 4) % 4;
        pup.angle += 90 * t;
        cb.onSound('good');
      } else if (node.type === 'forward') {
        if (treeAhead()) {
          if (is3d) Pup3D.act('bump'); else el.pup.classList.add('bump');
          await wait(MOVE_MS);
          if (id !== runId) return;
          if (!is3d) el.pup.classList.remove('bump');
          setRunning(false); // the block that hit the tree stays lit
          var wall = is3d && Pup3D.house() === (pup.r + MOVES[pup.dir][0]) + ',' + (pup.c + MOVES[pup.dir][1]);
          return say(wall ? 'Ối, đụng tường nhà rồi! Cún chỉ cần đứng ở ô vàng là về tới nhà. Sửa lại khối đang sáng nhé.'
            : 'Ối, có cây chắn đường! Sửa lại khối đang sáng nhé.', 'soft');
        }
        pup.r += MOVES[pup.dir][0];
        pup.c += MOVES[pup.dir][1];
        var at = pup.r + ',' + pup.c;
        gotBone = bones[at];
        cb.onSound(gotBone ? 'item' : 'good');
        delete bones[at];
      }
      drawPup(true);
      await wait(MOVE_MS);
      if (id !== runId) return;
      light(null); // the frame is on only while the puppy does this block
      if (gotBone && is3d) Pup3D.act('happy');
      await wait(REST_MS);
      if (id !== runId) return;
      if (grid[pup.r][pup.c] === 'G' && !Object.keys(bones).length) return win();
    }
    setRunning(false);
    light(null);
    say(grid[pup.r][pup.c] === 'G' ? 'Về nhà rồi, nhưng còn quên xương kìa!'
      : 'Cún chưa về tới nhà. Mình thêm khối hoặc sửa lại nhé!', 'soft');
  }

  function win() {
    stop();
    var n = countBlocks(program);
    var stars = n <= level.best ? 3 : n <= level.best + 2 ? 2 : 1;
    say('Cún về tới nhà rồi!');
    if (is3d) Pup3D.act('celebrate');
    var id = runId;
    setTimeout(function () {
      if (id === runId) cb.onWin({ level: level, stars: stars, blocks: n });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    el = { root: $('screen-coding'), map: $('coding-map'), program: $('coding-program'), palette: $('coding-palette'),
      say: $('coding-say'), count: $('coding-count'), run: $('coding-run') };
    level = lv;
    program = [];
    target = program;
    stop();
    buildGrid();
    resetPup();
    drawMap();
    drawPalette();
    drawProgram();
    say(level.intro);
    el.run.onclick = run;
    $('coding-clear').onclick = function () {
      if (running) return;
      cb.onSound('click');
      program = [];
      target = program;
      putPupBack();
      drawProgram();
      say(level.intro);
    };
  }

  return { start: start, stop: stop };
})();
