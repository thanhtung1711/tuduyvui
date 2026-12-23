// ENGINE: balance-scale puzzles. Two kinds of level (see js/scale-data.js):
//   'pick'  look at the scales and tap the heaviest or lightest box
//   'fill'  load the yellow pan from the tray, then press "weigh"; the scale moves only then,
//           so the child works the answer out instead of adding one by one

var Scale = (function () {
  var ITEMS = {
    b1: { name: 'hộp đỏ', emoji: '🟥' }, b2: { name: 'hộp xanh', emoji: '🟦' }, b3: { name: 'hộp vàng', emoji: '🟨' },
    b4: { name: 'hộp tím', emoji: '🟪' },
    v1: { name: 'cà rốt', emoji: '🥕' }, v2: { name: 'bông cải', emoji: '🥦' }, v3: { name: 'cà tím', emoji: '🍆' },
    v4: { name: 'bắp ngô', emoji: '🌽' }, v5: { name: 'cà chua', emoji: '🍅' }, v6: { name: 'nấm', emoji: '🍄' }
  };
  var PAN_MAX = 12;       // items that fit on a pan
  var SWING_MS = 1500;    // the scale swings before the result is told
  var HOLD_MS = 1300;     // a wrong result stays up this long
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-scales.js uses it too) ----------
  function list(pan) { return pan ? pan.split(' ') : []; }
  function weigh(items, weights) { return items.reduce(function (sum, id) { return sum + weights[id]; }, 0); }
  // 1 = left pan goes down, -1 = right pan goes down, 0 = balance
  function tilt(left, right, weights) {
    var d = weigh(left, weights) - weigh(right, weights);
    return d > 0 ? 1 : d < 0 ? -1 : 0;
  }
  function itemsOf(level) { return Object.keys(level.weights); }

  // Heaviest or lightest item; null when two share the place.
  function extreme(weights, ask) {
    var ids = Object.keys(weights).sort(function (a, b) { return ask === 'heavy' ? weights[b] - weights[a] : weights[a] - weights[b]; });
    return ids.length > 1 && weights[ids[0]] === weights[ids[1]] ? null : ids[0];
  }
  function pickAnswer(level) { return extreme(level.weights, level.ask); }

  // How the child's pan must be loaded, as a total weight in tray items: only for one tray item.
  function fillNeed(level, weights) {
    var need = weigh(list(level.left), weights) / weights[level.tray[0]];
    return need === Math.floor(need) ? need : null;
  }

  // Every way to give the items weights 1..max that looks the same as the level on screen.
  function worlds(level, max) {
    var ids = itemsOf(level), shown = level.kind === 'pick' ? level.scales : level.rules, out = [];
    (function next(i, w) {
      if (i === ids.length) {
        if (shown.every(function (s) { return tilt(list(s.l), list(s.r), w) === tilt(list(s.l), list(s.r), level.weights); })) out.push(Object.assign({}, w));
        return;
      }
      for (var v = 1; v <= max; v++) { w[ids[i]] = v; next(i + 1, w); }
    })(0, {});
    return out;
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, mine, shown, weighing, tries, slips, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }
  function buddy(name) { if (is3d) Scale3D.act(name); }

  function picture(id) {
    var url = is3d && Scale3D.thumb(id);
    return url ? '<img src="' + url + '" alt="' + ITEMS[id].name + '" draggable="false">' : '<span class="emo">' + ITEMS[id].emoji + '</span>';
  }
  function pictures(items) { return items.map(picture).join(''); }

  // What the scales look like now: [{ l, r, tilt, mine, locked }]
  function scenes() {
    if (level.kind === 'pick') {
      return level.scales.map(function (s) { return { l: list(s.l), r: list(s.r), tilt: tilt(list(s.l), list(s.r), level.weights) }; });
    }
    return [{ l: list(level.left), r: mine, tilt: shown, mine: true, locked: !weighing }];
  }

  // Flat scales, shown only where the 3D ones (js/scale3d.js) cannot be drawn.
  function drawFlat(all) {
    el.map.innerHTML = '<div class="flat-scales">' + all.map(function (s) {
      var sign = s.locked ? '❓' : s.tilt > 0 ? 'nặng hơn' : s.tilt < 0 ? 'nhẹ hơn' : 'bằng';
      return '<div class="flat-scale"><span>' + pictures(s.l) + '</span><b>' + sign + '</b><span' + (s.mine ? ' class="mine"' : '') + '>' +
        (pictures(s.r) || '…') + '</span></div>';
    }).join('') + '</div>';
  }

  function drawPanel() {
    var html = '';
    if (level.kind === 'pick') {
      html = '<div class="prog-title"><b>' + (level.ask === 'heavy' ? 'Hộp nào nặng nhất?' : 'Hộp nào nhẹ nhất?') + '</b></div><div class="picks">' +
        itemsOf(level).sort().map(function (id) { // by id, so the order gives nothing away
          return '<button class="veg" data-pick="' + id + '">' + picture(id) + '<b>' + capital(ITEMS[id].name) + '</b></button>';
        }).join('') + '</div>';
    } else {
      if (level.rules.length) {
        html += '<div class="prog-title"><b>Cân mẫu</b><small>hai bên nặng bằng nhau</small></div>' + level.rules.map(function (r) {
          return '<div class="rule"><span>' + pictures(list(r.l)) + '</span><b>=</b><span>' + pictures(list(r.r)) + '</span></div>';
        }).join('');
      }
      html += '<div class="prog-title"><b>Đĩa vàng của con</b><small>' + mine.length + ' món</small></div>' + level.tray.map(function (id) {
        return '<div class="tray"><button class="num" data-less="' + id + '" title="Bớt một ' + ITEMS[id].name + '">−</button>' +
          '<button class="veg" data-more="' + id + '">' + picture(id) + '<b>＋ ' + capital(ITEMS[id].name) + '</b></button></div>';
      }).join('') + '<div class="row"><button class="btn white" id="scale-clear">↺ Làm lại</button>' +
        '<button class="btn green" id="scale-weigh">▶ Cân thử</button></div>';
    }
    el.panel.innerHTML = html;
    el.panel.querySelectorAll('[data-pick]').forEach(function (b) { b.onclick = function () { pick(b.dataset.pick); }; });
    el.panel.querySelectorAll('[data-more]').forEach(function (b) { b.onclick = function () { load(b.dataset.more, 1); }; });
    el.panel.querySelectorAll('[data-less]').forEach(function (b) { b.onclick = function () { load(b.dataset.less, -1); }; });
    if ($('scale-weigh')) $('scale-weigh').onclick = weighNow;
    if ($('scale-clear')) $('scale-clear').onclick = function () { if (!done && !weighing) { cb.onSound('click'); mine = []; draw(); } };
    el.root.classList.toggle('busy', !!(weighing || done));
  }

  function draw() {
    var all = scenes();
    if (is3d) Scale3D.update(all); else drawFlat(all);
    drawPanel();
  }

  // 'pick' levels
  function pick(id) {
    if (done) return;
    if (id !== pickAnswer(level)) {
      slips++;
      buddy('no');
      return say('Chưa đúng. Nhìn lại nhé: đĩa nào chìm xuống thì bên đó nặng hơn.', 'soft');
    }
    win(capital(ITEMS[id].name) + (level.ask === 'heavy' ? ' nặng nhất. Đúng rồi!' : ' nhẹ nhất. Đúng rồi!'),
      slips === 0 ? 3 : slips === 1 ? 2 : 1,
      slips ? 'Con chọn lại ' + slips + ' lần. Lần sau nhìn kỹ các cân rồi hãy chọn nhé!' : 'Con chọn đúng ngay lần đầu!');
  }

  // 'fill' levels: add (+1) or take off (-1) one item on the child's pan
  function load(id, by) {
    if (done || weighing) return;
    if (by > 0) {
      if (mine.length >= PAN_MAX) return say('Đĩa đầy rồi, không đặt thêm được nữa!', 'soft');
      mine.push(id);
    } else {
      if (mine.lastIndexOf(id) < 0) return;
      mine.splice(mine.lastIndexOf(id), 1);
    }
    cb.onSound('click');
    draw();
  }

  function weighNow() {
    if (done || weighing) return;
    if (!mine.length) return say('Đặt vài món lên đĩa vàng trước đã nhé!', 'soft');
    var id = ++runId;
    tries++;
    weighing = true;
    shown = tilt(list(level.left), mine, level.weights);
    say('Cân nào…');
    cb.onSound('click');
    draw();
    setTimeout(function () {
      if (id !== runId) return;
      if (shown === 0) {
        return win('Cân thăng bằng rồi!', tries === 1 ? 3 : tries <= 3 ? 2 : 1,
          tries === 1 ? 'Con cân một lần là thăng bằng ngay!' : 'Con cân ' + tries + ' lần mới thăng bằng. Lần sau tính trước rồi cân một lần thôi nhé!');
      }
      buddy('no');
      say(shown > 0 ? 'Đĩa vàng còn nhẹ quá. Thêm vào nhé!' : 'Đĩa vàng nặng quá rồi. Bớt ra nhé!', 'soft');
      setTimeout(function () {
        if (id !== runId) return;
        weighing = false;
        shown = 0;
        draw();
      }, HOLD_MS);
    }, SWING_MS);
  }

  function win(text, stars, more) {
    var id = ++runId;
    done = true;
    say(text);
    cb.onSound('item');
    buddy('celebrate');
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
    el = { root: $('screen-scale'), map: $('scale-map'), say: $('scale-say'), panel: $('scale-panel') };
    mine = [];
    shown = 0;
    weighing = false;
    tries = 0;
    slips = 0;
    done = false;
    is3d = Scale3D.attach(el.map, level.kind === 'pick' ? level.scales.length : 1);
    el.map.classList.toggle('is-3d', is3d);
    draw();
    say(level.intro);
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { list: list, weigh: weigh, tilt: tilt, itemsOf: itemsOf, extreme: extreme, pickAnswer: pickAnswer, fillNeed: fillNeed,
      worlds: worlds, ITEMS: ITEMS, PAN_MAX: PAN_MAX } };
})();
