// The puppy puzzle drawn in 3D: board, trees, bones, house and the puppy, all put together in code
// from boxes, spheres and capsules with three.js r159 (assets/lib/three.min.js, MIT). No model
// files, so it works from file://.
//
// Pup3D.attach(map, grid)            build the board for `grid` (rows of '#', '.', 'S', 'G', 'b') and
//                                    put its canvas in `map`. false = this device cannot draw it
//                                    (the caller keeps the flat map).
//                                    Dragging sideways on the canvas turns the view
// Pup3D.place(col, row, angle, ms)   stand on a cell; angle in degrees, 0 = up, clockwise.
//                                    ms > 0 walks or turns there from the last place
// Pup3D.bones(left)                  which bones are still there: { 'row,col': true }
// Pup3D.act(name)                    'bump' | 'happy' | 'celebrate'
// Pup3D.build() / Pup3D.pose(...)    the puppy alone, for other games
var Pup3D = (function () {
  var ACTIONS = { bump: 0.9, happy: 0.35, celebrate: 2.2 }; // seconds
  var T = 2;                           // one cell, in the puppy's units
  var ELEVATION = 1.05, AZIMUTH = 0.2; // where the camera looks from (radians)
  var TURN_PER_PIXEL = 0.008;
  // Same colours as the flat puppy in js/coding.js
  var COLOR = {
    fur: 0xd98f4e, cream: 0xf3c998, ear: 0x8a4f22, dark: 0x1f2a44,
    collar: 0xe5484d, pink: 0xff8fa8, gold: 0xffc933, white: 0xffffff
  };

  function add(geometry, material, x, y, z, parent) {
    var m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function group(x, y, z, parent) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function ball(r) { return new THREE.SphereGeometry(r, 28, 20); }
  function matt(color) { return new THREE.MeshStandardMaterial({ color: color, roughness: 0.8 }); }

  function build() {
    var M = {};
    Object.keys(COLOR).forEach(function (k) {
      M[k] = new THREE.MeshStandardMaterial({ color: COLOR[k], roughness: k === 'dark' || k === 'white' ? 0.25 : 0.65 });
    });

    var root = new THREE.Group();           // place on the board, turn to face
    var middle = group(0, 0, -0.27, root);  // keeps nose and tail inside the cell
    middle.scale.setScalar(0.9);
    var rig = group(0, 0, 0, middle);       // hops, lunges, spins

    // Body: lying capsule, cream chest and belly
    var body = group(0, 0.62, 0, rig);
    add(new THREE.CapsuleGeometry(0.36, 0.5, 8, 20), M.fur, 0, 0, 0, body).rotation.x = Math.PI / 2;
    add(ball(0.3), M.cream, 0, -0.1, 0.4, body).scale.set(0.9, 0.9, 0.8);
    add(ball(0.3), M.cream, 0, -0.14, 0, body).scale.set(0.85, 0.8, 1.5);

    // Collar with a gold tag
    var collar = group(0, 0.9, 0.3, rig);
    collar.rotation.x = -1.08;
    add(new THREE.TorusGeometry(0.33, 0.065, 12, 32), M.collar, 0, 0, 0, collar);
    add(ball(0.08), M.gold, 0, -0.36, 0.03, collar);

    // Head: big, with a dark patch round one eye
    var head = group(0, 1.22, 0.5, rig);
    var skull = group(0, 0, 0, head);
    skull.scale.set(1.05, 0.95, 1);
    add(ball(0.56), M.fur, 0, 0, 0, skull);
    var patch = add(new THREE.SphereGeometry(0.566, 24, 8, 0, Math.PI * 2, 0, 0.42), M.ear, 0, 0, 0, skull);
    patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.25, 0.12, 0.5).normalize());
    add(ball(0.27), M.cream, 0, -0.15, 0.42, head).scale.set(1.2, 0.85, 1);
    add(ball(0.085), M.dark, 0, -0.05, 0.68, head).scale.set(1.25, 0.8, 0.8);
    var smile = add(new THREE.TorusGeometry(0.075, 0.018, 8, 16, Math.PI), M.dark, 0, -0.17, 0.675, head);
    smile.rotation.z = Math.PI;
    var tongue = add(ball(0.065), M.pink, 0, -0.27, 0.63, head);
    tongue.scale.set(1, 1.3, 0.5);
    var eyes = [-1, 1].map(function (side) {
      var eye = add(ball(0.09), M.dark, side * 0.24, 0.1, 0.475, head);
      eye.scale.z = 0.6;
      add(ball(0.032), M.white, side * 0.24 + 0.035, 0.145, 0.535, head);
      add(ball(0.09), M.pink, side * 0.37, -0.12, 0.39, head).scale.set(1, 0.7, 0.3);
      return eye;
    });
    // Floppy ears hang from a pivot so they can flap
    var ears = [-1, 1].map(function (side) {
      var pivot = group(side * 0.46, 0.3, 0, head);
      var ear = add(ball(0.27), M.ear, side * 0.07, -0.25, 0.02, pivot);
      ear.scale.set(0.4, 1, 0.72);
      ear.rotation.z = side * 0.22;
      return pivot;
    });

    // Legs: front left, front right, back left, back right
    var legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(function (at) {
      var pivot = group(at[0] * 0.22, 0.46, at[1] * 0.27, rig);
      add(new THREE.CapsuleGeometry(0.12, 0.18, 6, 14), M.fur, 0, -0.2, 0, pivot);
      add(ball(0.14), M.cream, 0, -0.36, 0.04, pivot).scale.set(1, 0.7, 1.25);
      return pivot;
    });

    // Tail with a cream tip, wags from its base
    var tail = group(0, 0.8, -0.52, rig);
    add(new THREE.CapsuleGeometry(0.07, 0.3, 6, 12), M.ear, 0, 0.2, 0, tail);
    add(ball(0.09), M.cream, 0, 0.4, 0, tail);

    // Soft round shadow on the ground
    var shadow = add(new THREE.CircleGeometry(0.62, 32),
      new THREE.MeshBasicMaterial({ color: 0x1f2a44, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.02, 0, root);
    shadow.rotation.x = -Math.PI / 2;

    // Orange arrow on the ground in front of the puppy: shows where it is looking
    var arrow = new THREE.BufferGeometry();
    arrow.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 1.42, 0.3, 0, 0.98, 0, 0, 1.1, 0, 0, 1.42, 0, 0, 1.1, -0.3, 0, 0.98], 3));
    var nose = add(arrow, new THREE.MeshBasicMaterial({ color: 0xff6b35, side: THREE.DoubleSide }), 0, 0.03, 0, root);

    return { root: root, parts: { rig: rig, body: body, collar: collar, head: head, eyes: eyes, ears: ears, legs: legs, tail: tail, tongue: tongue, shadow: shadow, arrow: nose } };
  }

  function ease(p) { return p * p * (3 - 2 * p); }

  function pose(pup, t, name, p) {
    var P = pup.parts;
    var swell = Math.sin(p * Math.PI); // 0 -> 1 -> 0 over the action

    var hop = 0, lunge = 0, spin = 0;
    var headX = 0, headY = 0, headZ = Math.sin(t * 0.9) * 0.05;
    var wagSpeed = 7, wagSize = 0.45, tailLift = -0.55;
    var swing = 0, earLift = Math.sin(t * 1.7) * 0.04;
    var tongueOut = false, squint = 1;

    if (name === 'walk') {
      swing = Math.sin(p * Math.PI * 4) * 0.7;
      hop = Math.abs(Math.sin(p * Math.PI * 4)) * 0.07;
      headX = Math.sin(p * Math.PI * 4) * 0.05;
      earLift = Math.abs(Math.sin(p * Math.PI * 4)) * 0.3;
      wagSpeed = 12;
    } else if (name === 'turn') {
      swing = Math.sin(p * Math.PI * 6) * 0.4;
      hop = swell * 0.12;
      earLift = swell * 0.35;
    } else if (name === 'bump') {
      // quick step into the tree and back, then shakes its head
      lunge = Math.sin(Math.min(p * 2.6, 1) * Math.PI) * 0.5;
      if (p > 0.38) headY = Math.sin((p - 0.38) * Math.PI * 9) * 0.4 * (1 - p);
      earLift = p > 0.38 ? Math.abs(headY) * 1.6 : 0;
      squint = p < 0.7 ? 0.25 : 1;
      wagSize = 0.1; tailLift = -1.1;
    } else if (name === 'happy') {
      hop = swell * 0.35;
      earLift = swell * 0.7;
      headX = -swell * 0.2;
      wagSpeed = 22; wagSize = 0.7; tongueOut = true;
    } else if (name === 'no') {
      headY = Math.sin(p * Math.PI * 6) * 0.4 * swell;
      earLift = Math.abs(headY) * 1.4;
      wagSize = 0.15;
    } else if (name === 'think') {
      headZ = swell * 0.38;
      wagSpeed = 3; wagSize = 0.25;
    } else if (name === 'celebrate') {
      hop = Math.abs(Math.sin(p * Math.PI * 3)) * 0.6;
      spin = ease(p) * Math.PI * 4;
      earLift = Math.abs(Math.sin(p * Math.PI * 3)) * 0.8;
      headX = -0.15 * swell;
      wagSpeed = 24; wagSize = 0.8; tongueOut = true;
    }

    P.rig.position.set(0, hop, lunge);
    P.rig.rotation.y = spin;
    P.body.scale.y = 1 + Math.sin(t * 2.4) * 0.02; // breathing
    P.head.rotation.set(headX, headY, headZ);
    P.head.position.y = 1.22 + Math.sin(t * 2.4) * 0.012;
    P.legs.forEach(function (leg, i) { leg.rotation.x = (i === 0 || i === 3 ? 1 : -1) * swing; });
    P.ears[0].rotation.z = -earLift;
    P.ears[1].rotation.z = earLift;
    P.tail.rotation.set(tailLift, 0, Math.sin(t * wagSpeed) * wagSize);
    P.tongue.visible = tongueOut;
    var blink = (t % 3.4) < 0.13 ? 0.1 : 1;
    P.eyes.forEach(function (eye) { eye.scale.y = Math.min(blink, squint); });
    // the shadow shrinks while the puppy is in the air
    var s = 1 - hop * 0.5;
    P.shadow.scale.set(s, s * 1.25, 1);
    P.shadow.position.z = lunge * 0.9;
  }

  // ---------- board ----------
  function makeParts() {
    return {
      tile: new THREE.BoxGeometry(T - 0.08, 0.4, T - 0.08),
      grass: [matt(0x7ccf7f), matt(0x70c574)], path: [matt(0xffedc2), matt(0xfbe3ae)], home: matt(0xffc94d),
      soil: matt(0xb9713a), wood: matt(0x8a4f22), leaf: matt(0x3fae5a), leafTop: matt(0x56c46e),
      wall: matt(0xffe9c9), roof: matt(0xe5484d),
      bone: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
      trunk: new THREE.CylinderGeometry(0.16, 0.22, 0.5, 12), crown: new THREE.SphereGeometry(0.68, 20, 14),
      crownTop: new THREE.SphereGeometry(0.36, 16, 12),
      boneBar: new THREE.CapsuleGeometry(0.09, 0.5, 6, 12), boneEnd: new THREE.SphereGeometry(0.13, 14, 10)
    };
  }

  function makeBoard(grid, L) {
    var rows = grid.length, cols = grid[0].length, board = new THREE.Group(), bones = {};
    var isTree = function (r, c) { return (grid[r] || '')[c] === '#'; };
    var onEdge = function (r, c) { return r === 0 || c === 0 || r === rows - 1 || c === cols - 1; };
    // The house stands on a tree cell next to the home cell (best: behind it or on the rim),
    // its door towards the home cell.
    var house = null;
    grid.forEach(function (row, r) {
      var c = row.indexOf('G');
      if (c < 0) return;
      var sides = [[r - 1, c, 0], [r, c - 1, Math.PI / 2], [r, c + 1, -Math.PI / 2], [r + 1, c, Math.PI]]
        .filter(function (s) { return isTree(s[0], s[1]); });
      house = sides.filter(function (s) { return onEdge(s[0], s[1]); })[0] || sides[0] || null;
    });
    add(new THREE.BoxGeometry(cols * T + 0.5, 0.5, rows * T + 0.5), L.soil, 0, -0.62, 0, board);
    grid.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        var cell = group((c - (cols - 1) / 2) * T, 0, (r - (rows - 1) / 2) * T, board);
        add(L.tile, ch === '#' ? L.grass[(r + c) % 2] : ch === 'G' ? L.home : L.path[(r + c) % 2], 0, -0.2, 0, cell);
        if (house && house[0] === r && house[1] === c) {
          cell.rotation.y = house[2];
          add(new THREE.BoxGeometry(1.5, 1.1, 1.2), L.wall, 0, 0.55, 0, cell);
          add(new THREE.ConeGeometry(1.25, 0.85, 4), L.roof, 0, 1.52, 0, cell).rotation.y = Math.PI / 4;
          add(new THREE.BoxGeometry(0.5, 0.7, 0.06), L.wood, 0, 0.35, 0.61, cell);
        } else if (ch === '#') {
          add(L.trunk, L.wood, 0, 0.25, 0, cell);
          add(L.crown, L.leaf, 0, 0.95, 0, cell);
          add(L.crownTop, L.leafTop, 0, 1.38, 0, cell);
        } else if (ch === 'b') {
          var bone = group(0, 0.6, 0, cell);
          add(L.boneBar, L.bone, 0, 0, 0, bone).rotation.z = Math.PI / 2;
          [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (s) { add(L.boneEnd, L.bone, s[0] * 0.3, s[1] * 0.09, 0, bone); });
          bones[r + ',' + c] = bone;
        }
      });
    });
    return { group: board, bones: bones, cols: cols, rows: rows };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false;
  var from = null, to = null, movedAt = 0, moveMs = 0, action = null;
  var azimuth = AZIMUTH, dragX = null, refit = false;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeStage() {
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = 'pup3d';
    wireDrag(renderer.domElement);
    var scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2a8, 1.7));
    var sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(4, 8, 6);
    scene.add(sun);
    var pup = build();
    scene.add(pup.root);
    return { renderer: renderer, scene: scene, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 500), pup: pup,
      parts: makeParts(), board: null, width: 0, height: 0, start: performance.now() };
  }

  // Drag sideways to walk the camera round the board.
  function wireDrag(canvas) {
    canvas.addEventListener('pointerdown', function (e) { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (dragX === null) return;
      azimuth -= (e.clientX - dragX) * TURN_PER_PIXEL;
      dragX = e.clientX;
      refit = true;
    });
    var release = function () { dragX = null; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
  }

  // Zoom and centre the view so the whole board just fills the canvas.
  function fitCamera() {
    var cam = stage.camera, b = stage.board, v = new THREE.Vector3(), i;
    var radius = 2.4 * Math.max(b.cols, b.rows) * T, lo = [1, 1], hi = [-1, -1];
    cam.aspect = stage.width / stage.height;
    cam.zoom = 1;
    cam.clearViewOffset();
    cam.position.set(radius * Math.sin(azimuth) * Math.cos(ELEVATION), radius * Math.sin(ELEVATION),
      radius * Math.cos(azimuth) * Math.cos(ELEVATION));
    cam.lookAt(0, 0.3, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (i = 0; i < 8; i++) {
      v.set((i & 1 ? 1 : -1) * (b.cols * T / 2 + 0.25), i & 2 ? 2 : -0.87, (i & 4 ? 1 : -1) * (b.rows * T / 2 + 0.25)).project(cam);
      lo = [Math.min(lo[0], v.x), Math.min(lo[1], v.y)];
      hi = [Math.max(hi[0], v.x), Math.max(hi[1], v.y)];
    }
    cam.zoom = 1.94 / Math.max(hi[0] - lo[0], hi[1] - lo[1]);
    cam.setViewOffset(stage.width, stage.height, cam.zoom * (lo[0] + hi[0]) / 4 * stage.width,
      -cam.zoom * (lo[1] + hi[1]) / 4 * stage.height, stage.width, stage.height);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var canvas = stage.renderer.domElement, w = canvas.clientWidth, h = canvas.clientHeight, b = stage.board;
    if (!w || !h || !to || !b) return; // the puzzle screen is not showing
    if (w !== stage.width || h !== stage.height) {
      stage.width = w; stage.height = h;
      stage.renderer.setSize(w, h, false);
      refit = true;
    }
    if (refit) { fitCamera(); refit = false; }
    var name = '', p = moveMs ? Math.min(1, (now - movedAt) / moveMs) : 1;
    if (p < 1) name = from.x !== to.x || from.z !== to.z ? 'walk' : 'turn';
    else if (action) {
      var q = (now - action.at) / (ACTIONS[action.name] * 1000);
      if (q < 1) { name = action.name; p = q; } else action = null;
    }
    var e = name === 'walk' || name === 'turn' ? ease(p) : 1, t = (now - stage.start) / 1000;
    stage.pup.root.position.set((from.x + (to.x - from.x) * e - (b.cols - 1) / 2) * T, 0, (from.z + (to.z - from.z) * e - (b.rows - 1) / 2) * T);
    stage.pup.root.rotation.y = from.a + (to.a - from.a) * e;
    pose(stage.pup, still && !name ? 0.5 : t, name, name ? p : 0);
    // bones turn and bob; a taken one pops up and is gone
    Object.keys(b.bones).forEach(function (k) {
      var bone = b.bones[k], gone = bone.userData.goneAt ? Math.max(0, Math.min(1, (now - bone.userData.goneAt) / 300)) : 0;
      bone.visible = gone < 1;
      bone.rotation.y = still ? 0.6 : t * 1.6;
      bone.position.y = 0.6 + (still ? 0 : Math.sin(t * 3) * 0.08) + gone * 0.9;
      bone.scale.setScalar(0.9 + gone * 0.5);
    });
    stage.renderer.render(stage.scene, stage.camera);
  }

  function attach(map, grid) {
    if (failed || !window.THREE) return false;
    try {
      if (!stage) { stage = makeStage(); requestAnimationFrame(frame); }
    } catch (error) { // no WebGL here
      failed = true; stage = null;
      return false;
    }
    if (stage.board) stage.scene.remove(stage.board.group);
    stage.board = makeBoard(grid, stage.parts);
    stage.scene.add(stage.board.group);
    azimuth = AZIMUTH; // every level starts from the same view
    refit = true;
    to = null;
    map.innerHTML = '';
    map.appendChild(stage.renderer.domElement);
    return true;
  }

  function place(col, row, angle, ms) {
    var next = { x: col, z: row, a: Math.PI - angle * Math.PI / 180 };
    from = ms && to ? to : next;
    to = next;
    movedAt = performance.now();
    moveMs = ms || 0;
    action = null;
  }

  function bones(left) {
    var all = stage.board.bones;
    Object.keys(all).forEach(function (k) {
      if (left[k]) all[k].userData.goneAt = 0;
      else if (!all[k].userData.goneAt) all[k].userData.goneAt = performance.now() + moveMs * 0.6; // when the puppy gets there
    });
  }

  function act(name) { action = { name: name, at: performance.now() }; }

  // build and pose: the puppy alone, for other games (js/garden3d.js)
  return { attach: attach, place: place, bones: bones, act: act, build: build, pose: pose };
})();
