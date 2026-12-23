// ENGINE: detective puzzles (deduction). A row of houses, each of another colour; every animal
// lives in one of them (and, in later levels, eats one fruit). The clues say who lives where.
// One house is picked (orange ring): tapping an animal or a fruit in the tray puts it there, and
// the ring moves on once the house is full. "Check" marks the clues that do not hold.
// Any way to fill the houses that agrees with every clue wins (the tests allow only one).

var Detective = (function () {
  var HOUSES = { r: { name: 'đỏ', css: '#e5484d' }, b: { name: 'xanh dương', css: '#4a7dff' },
    y: { name: 'vàng', css: '#ffc933' }, g: { name: 'xanh lá', css: '#3fae5a' } };
  var ANIMALS = { cat: { name: 'Mèo', emo: '🐱' }, rabbit: { name: 'Thỏ', emo: '🐰' },
    chick: { name: 'Gà', emo: '🐥' }, pig: { name: 'Heo', emo: '🐷' } };
  var FOODS = { apple: { name: 'táo', emo: '🍎' }, banana: { name: 'chuối', emo: '🍌' },
    grape: { name: 'nho', emo: '🍇' }, melon: { name: 'dưa hấu', emo: '🍉' } };
  var WIN_WAIT_MS = 2300; // the puppy finishes its dance before the win box comes

  // ---------- logic (no page needed; tests/check-detectives.js uses it too) ----------
  // A state is { animal: [id per house, '' = nobody yet], food: [same; empty list = no fruit in this level] }.
  function kindOf(id) { return HOUSES[id] ? 'house' : ANIMALS[id] ? 'animal' : FOODS[id] ? 'food' : ''; }
  // The house (from 0, left to right) a thing is at; -1 = not placed yet.
  function posOf(level, st, id) {
    var kind = kindOf(id);
    return kind === 'house' ? level.houses.indexOf(id) : kind ? st[kind].indexOf(id) : -1;
  }
  // A clue is [type, thing, thing, thing]; see js/detective-data.js for the types.
  function holds(level, st, clue) {
    var p = clue.slice(1).map(function (id) { return posOf(level, st, id); });
    if (p.indexOf(-1) >= 0) return false;
    switch (clue[0]) {
      case 'same': return p[0] === p[1];
      case 'diff': return p[0] !== p[1];
      case 'left': return p[0] === p[1] - 1;
      case 'right': return p[0] === p[1] + 1;
      case 'next': return Math.abs(p[0] - p[1]) === 1;
      case 'apart': return Math.abs(p[0] - p[1]) > 1;
      case 'edge': return p[0] === 0 || p[0] === level.houses.length - 1;
      case 'between': return (p[1] < p[0] && p[0] < p[2]) || (p[2] < p[0] && p[0] < p[1]);
    }
    return false;
  }
  function emptyState(level) {
    var none = level.houses.split('').map(function () { return ''; });
    return { animal: none, food: level.foods ? none.slice() : [] };
  }
  function orders(list) {
    if (list.length < 2) return [list.slice()];
    var out = [];
    list.forEach(function (first, i) {
      orders(list.slice(0, i).concat(list.slice(i + 1))).forEach(function (rest) { out.push([first].concat(rest)); });
    });
    return out;
  }
  // Every way to fill all the houses.
  function allStates(level) {
    var out = [];
    orders(level.animals).forEach(function (animal) {
      (level.foods ? orders(level.foods) : [[]]).forEach(function (food) { out.push({ animal: animal, food: food }); });
    });
    return out;
  }
  // The full states that agree with every clue of `clues`.
  function solutions(level, clues) {
    return allStates(level).filter(function (st) {
      return clues.every(function (clue) { return holds(level, st, clue); });
    });
  }

  // How a thing is called in a clue: 'Mèo', 'nhà đỏ', 'bạn ăn táo'.
  function nameOf(id) {
    var kind = kindOf(id);
    return kind === 'house' ? 'nhà ' + HOUSES[id].name : kind === 'animal' ? ANIMALS[id].name : 'bạn ăn ' + FOODS[id].name;
  }
  function textOf(clue) {
    var a = nameOf(clue[1]), b = clue[2] && nameOf(clue[2]), no = clue[0] === 'diff' ? ' không' : '', text;
    switch (clue[0]) {
      case 'same': case 'diff':
        text = a + no + (kindOf(clue[2]) === 'food' ? ' ăn ' + FOODS[clue[2]].name : ' ở ' + b);
        break;
      case 'left': text = a + ' ở ngay bên trái ' + b; break;
      case 'right': text = a + ' ở ngay bên phải ' + b; break;
      case 'next': text = a + ' ở cạnh ' + b; break;
      case 'apart': text = a + ' không ở cạnh ' + b; break;
      case 'edge': text = a + ' ở một nhà ngoài cùng'; break;
      case 'between': text = a + ' ở giữa ' + b + ' và ' + nameOf(clue[3]); break;
    }
    return text.charAt(0).toUpperCase() + text.slice(1) + '.';
  }

  // ---------- play ----------
  var el = {}, cb = {};
  var level, n, st, sel, bad, tries, done, runId = 0, is3d = false;

  function $(id) { return document.getElementById(id); }
  function say(text, sound) {
    el.say.textContent = text;
    el.say.classList.toggle('oops', sound === 'soft');
    if (sound) cb.onSound(sound);
  }
  function kinds() { return level.foods ? ['animal', 'food'] : ['animal']; }
  function infoOf(id) { return HOUSES[id] || ANIMALS[id] || FOODS[id]; }
  function flat(id) {
    return kindOf(id) === 'house' ? '<span class="det-house" style="--c:' + HOUSES[id].css + '">🏠</span>'
      : '<span class="emo">' + infoOf(id).emo + '</span>';
  }
  function picture(id) {
    var url = is3d && Detective3D.thumb(id);
    return url ? '<img src="' + url + '" alt="" draggable="false">' : flat(id);
  }
  function label(id) {
    var name = infoOf(id).name;
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  function drawClues() {
    el.clues.innerHTML = level.clues.map(function (clue, i) {
      var no = clue[0] === 'diff' || clue[0] === 'apart';
      return '<div class="clue' + (bad[i] ? ' bad' : '') + '"><span class="clue-pics">' +
        clue.slice(1).map(picture).join(no ? '<i>✖</i>' : '') + '</span><span>' + textOf(clue) + '</span></div>';
    }).join('');
  }

  function drawTray() {
    el.tray.style.setProperty('--cols', n);
    el.tray.innerHTML = kinds().map(function (kind) {
      return level[kind + 's'].map(function (id) {
        return '<button class="veg' + (st[kind].indexOf(id) >= 0 ? ' out' : '') + '" data-id="' + id + '">' + picture(id) + '<b>' + label(id) + '</b></button>';
      }).join('');
    }).join('');
    el.tray.querySelectorAll('.veg').forEach(function (b) { b.onclick = function () { pick(b.dataset.id); }; });
  }

  // Flat picture, shown only where the 3D one (js/detective3d.js) cannot be drawn.
  function drawFlat() {
    var html = level.houses.split('').map(function (h) {
      return '<div class="det-cell det-house" style="--c:' + HOUSES[h].css + '">🏠</div>';
    }).join('');
    kinds().forEach(function (kind, k) {
      st[kind].forEach(function (v, h) {
        html += '<button class="det-cell' + (h === sel && !done ? ' sel' : '') + '" data-h="' + h + '" data-part="' + (k + 1) + '">' + (v ? infoOf(v).emo : '?') + '</button>';
      });
    });
    el.map.style.setProperty('--cols', n);
    el.map.style.setProperty('--rows', kinds().length + 1);
    el.map.innerHTML = html;
    el.map.querySelectorAll('button').forEach(function (b) { b.onclick = function () { tap(+b.dataset.h, +b.dataset.part); }; });
  }

  function draw() {
    if (is3d) Detective3D.update({ animal: st.animal, food: st.food, sel: done ? -1 : sel });
    else drawFlat();
    drawTray();
    drawClues();
  }

  function houseFull(h) { return kinds().every(function (kind) { return st[kind][h]; }); }
  // The next house with a free place after `from`, going round; -1 = none left.
  function nextOpen(from) {
    for (var k = 1; k <= n; k++) {
      var h = (from + k) % n;
      if (!houseFull(h)) return h;
    }
    return -1;
  }

  // An animal or a fruit of the tray goes to the picked house (from where it was, if it was placed).
  function pick(id) {
    if (done) return;
    var kind = kindOf(id), was = st[kind].indexOf(id);
    if (was >= 0) st[kind][was] = '';
    st[kind][sel] = id;
    bad = {};
    if (houseFull(sel) && nextOpen(sel) >= 0) sel = nextOpen(sel);
    cb.onSound('good');
    draw();
  }

  // Tapping a house picks it (part 0); tapping its animal (1) or fruit (2) also sends that one back to the tray.
  function tap(h, part) {
    if (done) return;
    var kind = [null, 'animal', 'food'][part];
    sel = h;
    if (kind && st[kind][h]) st[kind][h] = '';
    bad = {};
    cb.onSound('click');
    draw();
  }

  function check() {
    if (done) return;
    if (nextOpen(-1) >= 0) {
      sel = nextOpen(-1);
      draw();
      return say('Vẫn còn chỗ trống. Xếp đủ các bạn' + (level.foods ? ' và trái cây' : '') + ' rồi hãy kiểm tra nhé!', 'soft');
    }
    var wrong = 0;
    bad = {};
    level.clues.forEach(function (clue, i) { if (!holds(level, st, clue)) { bad[i] = true; wrong++; } });
    tries++;
    if (!wrong) return win();
    if (is3d) Detective3D.act('no');
    say('Còn ' + wrong + ' gợi ý chưa khớp (đang đỏ). Đọc lại gợi ý đó rồi đổi chỗ nhé!', 'soft');
    draw();
  }

  function win() {
    var id = ++runId, stars = tries === 1 ? 3 : tries <= 3 ? 2 : 1;
    done = true;
    draw();
    say('Phá án xong! Bạn nào cũng về đúng nhà rồi!');
    cb.onSound('item');
    if (is3d) Detective3D.act('celebrate');
    setTimeout(function () {
      if (id !== runId) return;
      cb.onWin({ level: level, stars: stars, text: tries === 1 ? 'Con kiểm tra một lần là đúng hết!'
        : 'Con kiểm tra ' + tries + ' lần mới đúng. Lần sau đọc hết các gợi ý rồi hãy kiểm tra nhé!' });
    }, is3d ? WIN_WAIT_MS : 300);
  }

  function reset() {
    st = emptyState(level);
    bad = {};
    sel = 0;
    draw();
  }

  // ---------- public ----------
  function start(lv, callbacks) {
    cb = callbacks;
    level = lv;
    n = level.houses.length;
    runId++;
    el = { map: $('detective-map'), say: $('detective-say'), tray: $('detective-tray'), clues: $('detective-clues') };
    tries = 0;
    done = false;
    is3d = Detective3D.attach(el.map, { houses: level.houses, foods: !!level.foods }, tap);
    el.map.classList.toggle('is-3d', is3d);
    el.map.classList.toggle('det-flat', !is3d);
    reset();
    say(level.intro);
    $('detective-check').onclick = check;
    $('detective-clear').onclick = function () { if (!done) { cb.onSound('click'); reset(); } };
  }

  function stop() { runId++; }

  return { start: start, stop: stop,
    logic: { kindOf: kindOf, holds: holds, solutions: solutions, allStates: allStates, textOf: textOf,
      HOUSES: HOUSES, ANIMALS: ANIMALS, FOODS: FOODS } };
})();
