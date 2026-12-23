// Shared UI: profiles, level map, win box, sounds, saving progress.

var Sound = (function () {
  var ctx = null;
  function tone(freq, at, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.1, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ctx.destination);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
  function play(name) {
    if (!name) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var t = ctx.currentTime;
      if (name === 'good') tone(880, t, 0.07, 'sine', 0.06);
      else if (name === 'bad') tone(150, t, 0.18, 'triangle', 0.18);
      else if (name === 'item') { tone(660, t, 0.08, 'sine', 0.08); tone(990, t + 0.07, 0.12, 'sine', 0.08); }
      else if (name === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.13, 0.25, 'triangle', 0.12); });
      else if (name === 'soft') [392, 330].forEach(function (f, i) { tone(f, t + i * 0.18, 0.3, 'sine', 0.1); });
      else if (name === 'click') tone(520, t, 0.05, 'sine', 0.06);
    } catch (e) { /* no audio: play silently */ }
  }
  return { play: play };
})();

var App = (function () {
  var KEY = 'tuduyvui.v1';
  // Each face has a picture in assets/images/emoji/ (file name = Unicode code point).
  var FACES = ['🐭', '🐃', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷', '🐿️', '🐘',
    '🦊', '🐼', '🐸', '🐙', '🐢', '🐧', '🐰', '🦁'];
  var data = load();
  var newFace = FACES[0];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var PICTURES = FACES.concat(['🥕', '⚖️', '🪞', '📦']); // emoji with a picture in assets/images/emoji/
  // Picture of a face; an old profile may have a face without picture: show the emoji itself.
  function faceHtml(f) {
    if (PICTURES.indexOf(f) < 0) return esc(f);
    return '<img class="face-img" src="assets/images/emoji/' + f.codePointAt(0).toString(16) + '.svg" alt="' + f + '" draggable="false">';
  }

  // ---------- storage ----------
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.profiles)) return d;
    } catch (e) { /* broken data: start fresh */ }
    return { profiles: [], current: null };
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
  function kid() {
    return data.profiles.filter(function (p) { return p.id === data.current; })[0] || null;
  }

  // ---------- games and lessons ----------
  // The games on the "choose a game" screen. A game has stages of lessons and a start(lesson, kid)
  // that opens its play screen; one without stages is shown as "coming soon".
  // Lesson ids are unique across games: all stars are kept together in profile.stars.
  var GAMES = [
    { id: 'pup', name: 'Cún Con Về Nhà', sub: 'Xếp khối lệnh, dặn Cún về nhà', icon: '🐶', stages: CODING_STAGES, start: startCoding },
    { id: 'veg', name: 'Vườn Rau Của Cún', sub: 'Mỗi hàng, mỗi cột, mỗi luống đủ các loại rau', icon: '🥕', stages: GARDEN_STAGES, start: startGarden },
    { id: 'bal', name: 'Cân Của Cún', sub: 'Bên nào nặng hơn? Đặt sao cho cân bằng?', icon: '⚖️', stages: SCALE_STAGES, start: startScale },
    { id: 'mir', name: 'Cún Soi Gương', sub: 'Xếp khối cho giống hệt hình trong gương', icon: '🪞', stages: MIRROR_STAGES, start: startMirror },
    { id: 'bead', name: 'Chuỗi Hạt Của Cún', sub: 'Tìm quy luật, chọn hạt còn thiếu', icon: '📿', stages: BEAD_STAGES, start: startBead },
    { id: 'box', name: 'Cún Xếp Hộp', sub: 'Đếm hộp, nhìn từ các phía, xếp theo hình', icon: '📦', stages: BOX_STAGES, start: startBox },
    { id: 'det', name: 'Cún Thám Tử', sub: 'Đọc gợi ý, tìm nhà cho từng bạn', icon: '🕵️', stages: DETECTIVE_STAGES, start: startDetective },
    { id: 'pour', name: 'Cún Rót Nước', sub: 'Rót qua lại cho được đúng số lít', icon: '🫗', stages: POUR_STAGES, start: startPour },
    { id: 'sort', name: 'Cún Phân Loại', sub: 'Hạt nào vào vòng nào?', icon: '⭕', stages: SORT_STAGES, start: startSort },
    { id: 'tower', name: 'Tháp Bánh Của Cún', sub: 'Chuyển bánh cho giống hình mẫu', icon: '🍰', stages: TOWER_STAGES, start: startTower },
    { id: 'bridge', name: 'Cún Qua Cầu', sub: 'Nhặt hết xương mà không bị kẹt', icon: '🌉', stages: BRIDGE_STAGES, start: startBridge },
    { id: 'pipe', name: 'Đường Ống Của Cún', sub: 'Xoay ống cho nước chảy tới bát', icon: '🔧', stages: PIPE_STAGES, start: startPipe },
    { id: 'soon', name: 'Trò mới', sub: 'Sắp có', icon: '🎁', stages: [] }
  ];
  var game = GAMES[0]; // the game being played

  // All levels of a game, in playing order.
  function lessonsOf(g) {
    var list = [];
    g.stages.forEach(function (s) { list = list.concat(s.lessons); });
    return list;
  }
  function allLessons() { return lessonsOf(game); }
  function starsOf(p, lessonId) { return (p.stars && p.stars[lessonId]) || 0; }
  function isUnlocked(p, lesson) {
    var list = allLessons(), i = list.indexOf(lesson);
    return p.openAll || i === 0 || starsOf(p, lesson.id) >= 1 || starsOf(p, list[i - 1].id) >= 1;
  }
  function gameStars(p, g) {
    return lessonsOf(g).reduce(function (n, l) { return n + starsOf(p, l.id); }, 0);
  }
  function totalStars(p) {
    return GAMES.reduce(function (n, g) { return n + gameStars(p, g); }, 0);
  }
  function stageDone(p, stage) {
    return stage.lessons.length > 0 && stage.lessons.every(function (l) { return starsOf(p, l.id) >= 1; });
  }
  function stars(n) {
    var html = '';
    for (var i = 0; i < 3; i++) html += '<span class="star' + (i < n ? '' : ' off') + '">⭐</span>';
    return html;
  }

  // Save the stars of a finished lesson. Returns the badge won now (a stage)
  // and the next lesson.
  function award(p, lesson, n) {
    var stage = game.stages.filter(function (s) { return s.lessons.indexOf(lesson) >= 0; })[0];
    var had = stageDone(p, stage);
    if (n > starsOf(p, lesson.id)) p.stars[lesson.id] = n;
    save();
    var list = allLessons();
    return { badge: !had && stageDone(p, stage) ? stage : null, next: list[list.indexOf(lesson) + 1] || null };
  }
  function badgeHtml(stage) {
    return '<span class="ico">' + stage.icon + '</span><br>Huy hiệu mới: <b>' + esc(stage.name) + '</b>';
  }

  // ---------- screens ----------
  function stopGames() {
    Coding.stop();
    Garden.stop();
    Scale.stop();
    Mirror.stop();
    Bead.stop();
    Box.stop();
    Detective.stop();
    Pour.stop();
    Sort.stop();
    Tower.stop();
    Bridge.stop();
    Pipe.stop();
    $('win').hidden = true;
  }
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
  }

  var editing = null;   // profile being edited, null = adding a new kid
  var UNLOCKS = [[false, 'Lần lượt từng màn'], [true, 'Mở hết các màn']];
  var formOpenAll = false;

  function showProfiles() {
    stopGames();
    var html = data.profiles.map(function (p) {
      return '<div class="kid-wrap"><button class="kid" data-id="' + p.id + '"><div class="face">' + faceHtml(p.face) + '</div>' +
        '<div class="name">' + esc(p.name) + '</div><div class="meta">' +
        '⭐ ' + totalStars(p) + '</div></button>' +
        '<button class="kid-edit" data-edit="' + p.id + '" title="Sửa thông tin bé">✏️</button></div>';
    }).join('');
    html += '<button class="kid add" id="add-kid"><div class="face">➕</div><div class="name">Thêm bé</div></button>';
    $('kids').innerHTML = html;
    $('kids').querySelectorAll('.kid[data-id]').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); data.current = b.dataset.id; save(); showGames(); };
    });
    $('kids').querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); openForm(findKid(b.dataset.edit)); };
    });
    $('add-kid').onclick = function () { Sound.play('click'); openForm(null); };
    $('add-form').hidden = true;
    if (!data.profiles.length) openForm(null);
    show('screen-profiles');
  }

  function findKid(id) {
    return data.profiles.filter(function (p) { return p.id === id; })[0] || null;
  }

  // Add form (p = null) or edit form (p = profile).
  function openForm(p) {
    editing = p;
    newFace = p ? p.face : FACES[0];
    formOpenAll = !!(p && p.openAll);
    $('form-title').textContent = p ? 'Sửa thông tin bé' : 'Thêm bé mới';
    $('kid-name').value = p ? p.name : '';
    $('unlock-row').hidden = !p;
    $('delete-zone').hidden = !p;
    $('delete-confirm').hidden = true;
    $('btn-delete').hidden = false;
    $('btn-cancel').hidden = !data.profiles.length;
    $('btn-save').textContent = p ? 'Lưu ✔' : 'Xong ✔';
    renderFaces();
    renderChoices();
    $('add-form').hidden = false;
    $('kid-name').focus();
  }

  function renderFaces() {
    $('faces').innerHTML = FACES.map(function (f) {
      return '<button type="button" data-face="' + f + '" class="' + (f === newFace ? 'on' : '') + '">' + faceHtml(f) + '</button>';
    }).join('');
    $('faces').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); newFace = b.dataset.face; renderFaces(); };
    });
  }

  // Row of buttons, one selected. options: [[value, label], ...]
  function renderChoice(id, options, value, onPick) {
    $(id).innerHTML = options.map(function (o, i) {
      return '<button type="button" data-i="' + i + '" class="' + (o[0] === value ? 'on' : '') + '">' + o[1] + '</button>';
    }).join('');
    $(id).querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); onPick(options[b.dataset.i][0]); renderChoices(); };
    });
  }
  function renderChoices() {
    renderChoice('unlocks', UNLOCKS, formOpenAll, function (v) { formOpenAll = v; });
  }

  function saveKid(e) {
    e.preventDefault();
    var name = $('kid-name').value.trim().slice(0, 14);
    if (!name) { $('kid-name').focus(); return; }
    if (editing) {
      editing.name = name;
      editing.face = newFace;
      editing.openAll = formOpenAll;
      save();
      Sound.play('item');
      showProfiles();
      return;
    }
    var p = { id: 'k' + Date.now(), name: name, face: newFace, stars: {} };
    data.profiles.push(p);
    data.current = p.id;
    save();
    Sound.play('item');
    showGames();
  }

  function deleteKid() {
    data.profiles = data.profiles.filter(function (p) { return p !== editing; });
    if (data.current === editing.id) data.current = null;
    editing = null;
    save();
    Sound.play('soft');
    showProfiles();
  }

  function showGames() {
    stopGames();
    var p = kid();
    if (!p) return showProfiles();
    $('games-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    $('games-stars').textContent = '⭐ ' + totalStars(p);
    $('games').innerHTML = GAMES.map(function (g, i) {
      var soon = !g.stages.length;
      return '<button class="game' + (soon ? ' soon' : '') + '" data-i="' + i + '"' + (soon ? ' disabled' : '') + '>' +
        '<div class="face">' + faceHtml(g.icon) + '</div><div class="name">' + esc(g.name) + '</div>' +
        '<div class="meta">' + esc(g.sub) + '</div>' +
        (soon ? '' : '<div class="got">⭐ ' + gameStars(p, g) + ' / ' + lessonsOf(g).length * 3 + '</div>') + '</button>';
    }).join('');
    $('games').querySelectorAll('.game:not([disabled])').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); game = GAMES[b.dataset.i]; showMap(); };
    });
    show('screen-games');
  }

  function showMap() {
    stopGames();
    var p = kid();
    if (!p) return showProfiles();
    $('map-game').textContent = game.name;
    $('map-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    $('map-stars').textContent = '⭐ ' + gameStars(p, game);
    var html = '';
    var hasNow = false; // only the first lesson without stars glows
    game.stages.forEach(function (s, si) {
      var soon = !s.lessons.length;
      html += '<div class="stage' + (soon ? ' locked' : '') + '"><h2>' +
        '<span class="badge' + (stageDone(p, s) ? ' got' : '') + '">' + s.icon + '</span>' +
        'Chặng ' + (si + 1) + ': ' + esc(s.name) + ' <small>' + esc(s.sub) + (soon ? ' · sắp có' : '') + '</small></h2>';
      if (!soon) {
        html += '<div class="lessons">';
        s.lessons.forEach(function (l, li) {
          var n = starsOf(p, l.id), open = isUnlocked(p, l);
          var cls = !open ? 'lock' : (n ? 'done' : (hasNow ? 'open' : 'now'));
          if (cls === 'now') hasNow = true;
          html += '<button class="lesson ' + cls + '" data-id="' + l.id + '"' + (open ? '' : ' disabled') + '>' +
            '<div class="dot">' + (open ? esc(l.label || String(li + 1)) : '🔒') + '</div>' +
            '<div class="t">' + esc(l.title) + '</div>' +
            '<div class="s">' + (open ? stars(n) : '') + '</div></button>';
        });
        html += '</div>';
      }
      html += '</div>';
    });
    $('stages').innerHTML = html;
    $('stages').querySelectorAll('.lesson:not([disabled])').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); startLesson(b.dataset.id); };
    });
    show('screen-map');
    var now = $('stages').querySelector('.lesson.now');
    if (now) now.scrollIntoView({ block: 'center' });
  }

  function startLesson(id) {
    $('win').hidden = true;
    game.start(allLessons().filter(function (l) { return l.id === id; })[0], kid());
  }

  function startCoding(level, p) {
    $('coding-title').textContent = level.title;
    $('coding-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-coding');
    Coding.start(level, { onSound: Sound.play, onWin: function (r) {
      showWin({ level: r.level, stars: r.stars, ok: 'Về tới nhà rồi', text: 'Con dùng ' + r.blocks + ' khối. ' +
        (r.stars < 3 ? 'Thử xem có cách nào dùng ít khối hơn không?' : 'Gọn nhất rồi đó!') });
    } });
  }

  function startGarden(level, p) {
    $('garden-title').textContent = level.title;
    $('garden-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-garden');
    Garden.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startScale(level, p) {
    $('scale-title').textContent = level.title;
    $('scale-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-scale');
    Scale.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startMirror(level, p) {
    $('mirror-title').textContent = level.title;
    $('mirror-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-mirror');
    Mirror.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startBead(level, p) {
    $('bead-title').textContent = level.title;
    $('bead-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-bead');
    Bead.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startBox(level, p) {
    $('box-title').textContent = level.title;
    $('box-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-box');
    Box.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startDetective(level, p) {
    $('detective-title').textContent = level.title;
    $('detective-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-detective');
    Detective.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startPour(level, p) {
    $('pour-title').textContent = level.title;
    $('pour-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-pour');
    Pour.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startSort(level, p) {
    $('sort-title').textContent = level.title;
    $('sort-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-sort');
    Sort.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startTower(level, p) {
    $('tower-title').textContent = level.title;
    $('tower-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-tower');
    Tower.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startBridge(level, p) {
    $('bridge-title').textContent = level.title;
    $('bridge-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-bridge');
    Bridge.start(level, { onSound: Sound.play, onWin: showWin });
  }

  function startPipe(level, p) {
    $('pipe-title').textContent = level.title;
    $('pipe-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-pipe');
    Pipe.start(level, { onSound: Sound.play, onWin: showWin });
  }

  // r: { level, stars, text, ok: praise for one star (optional) }
  function showWin(r) {
    var p = kid(), won = award(p, r.level, r.stars);
    $('win-stars').innerHTML = stars(r.stars);
    $('win-praise').textContent = ['', r.ok || 'Xong rồi', 'Giỏi lắm', 'Tuyệt vời'][r.stars] + ', ' + p.name + '!';
    $('win-text').textContent = r.text;
    $('win-badge').hidden = !won.badge;
    $('win-badge').innerHTML = won.badge ? badgeHtml(won.badge) : '';
    $('win-next').hidden = !won.next;
    $('win-next').onclick = function () { Sound.play('click'); startLesson(won.next.id); };
    $('win-again').onclick = function () { Sound.play('click'); startLesson(r.level.id); };
    $('win').hidden = false;
    Sound.play('win');
  }

  function init() {
    $('kid-form').onsubmit = saveKid;
    $('add-form').onclick = function (e) { if (e.target === this && data.profiles.length) this.hidden = true; };
    $('btn-cancel').onclick = function () { Sound.play('click'); $('add-form').hidden = true; };
    $('btn-delete').onclick = function () {
      Sound.play('click');
      $('delete-name').textContent = editing.name;
      $('btn-delete').hidden = true;
      $('delete-confirm').hidden = false;
      $('delete-confirm').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('btn-delete-no').onclick = function () {
      Sound.play('click');
      $('delete-confirm').hidden = true;
      $('btn-delete').hidden = false;
    };
    $('btn-delete-yes').onclick = deleteKid;
    $('btn-home').onclick = function () { Sound.play('click'); showProfiles(); };
    $('btn-map-back').onclick = function () { Sound.play('click'); showGames(); };
    $('btn-coding-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-garden-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-scale-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-mirror-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-bead-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-box-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-detective-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-pour-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-sort-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-tower-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-bridge-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-pipe-back').onclick = function () { Sound.play('click'); showMap(); };
    $('win-map').onclick = function () { Sound.play('click'); showMap(); };
    showProfiles();
  }

  return { init: init };
})();

App.init();
