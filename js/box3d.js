// The box puzzle drawn in 3D: a yard of cells, piles of boxes on it, the words "front" and "right"
// on the grass and the puppy, all put together in code with three.js r159 (see js/stage3d.js).
//
// Box3D.attach(map, shape, onTap)  build a yard of shape { w, d, tall, stand } and put its canvas in
//                                  `map`. tall = the highest pile there will be. stand = where the
//                                  puppy stands and looks at the pile: 'front' | 'side' | else in a corner.
//                                  onTap(cell) on a tapped cell or pile.
//                                  false = this device cannot draw it (keep the flat picture).
//                                  Dragging sideways on the canvas turns the view
// Box3D.update(state)              { h: boxes on each cell } from js/box.js
// Box3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
var Box3D = (function () {
  var T = 1.5;                          // one cell
  var B = 1.4;                          // one box
  var ELEVATION = 0.6, AZIMUTH = 0.5;   // where the camera looks from (radians)
  var TURN_PER_PIXEL = 0.008, TAP_SLOP = 8;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var POP_MS = 300;

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.75 }); }

  // Words to lie on the grass.
  function words(text) {
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.width = 384; canvas.height = 96;
    g.font = '800 60px "Baloo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText(text, 192, 52);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false });
  }

  function makeParts() {
    var cube = new THREE.BoxGeometry(B, B, B);
    return {
      grass: matt(0x8ccf5c), yard: [matt(0xfff3dc), matt(0xf6e4c2)], card: matt(0xe9a964, 0.8),
      edge: new THREE.LineBasicMaterial({ color: 0x8a5a33 }), tape: matt(0xfff3dc, 0.6),
      tile: new THREE.BoxGeometry(T - 0.06, 0.2, T - 0.06), cube: cube, edges: new THREE.EdgesGeometry(cube),
      strip: new THREE.BoxGeometry(B + 0.02, 0.02, 0.22), label: new THREE.PlaneGeometry(3.4, 0.85),
      front: words('Phía trước'), right: words('Bên phải')
    };
  }

  // A cardboard box with dark edges and a strip of tape on the lid.
  function makeBox(L) {
    var g = new THREE.Group();
    add(L.cube, L.card, 0, 0, 0, g);
    g.add(new THREE.LineSegments(L.edges, L.edge));
    add(L.strip, L.tape, 0, B / 2 + 0.005, 0, g);
    return g;
  }

  function makeYard(S, L) {
    var yard = new THREE.Group(), cells = [], i, r, c, cell, halfW = S.w * T / 2, halfD = S.d * T / 2, label, turn;
    add(new THREE.BoxGeometry(halfW * 2 + 4.9, 0.4, halfD * 2 + 4.9), L.grass, 0.95, -0.4, 0.95, yard); // room for the puppy in front and on the right
    for (i = 0; i < S.w * S.d; i++) {
      r = Math.floor(i / S.w); c = i % S.w;
      cell = { group: group((c - (S.w - 1) / 2) * T, 0, (r - (S.d - 1) / 2) * T, yard), n: -1, top: null, popAt: 0 };
      cell.group.userData.cell = i;
      add(L.tile, L.yard[(r + c) % 2], 0, -0.1, 0, cell.group);
      cell.holder = group(0, 0, 0, cell.group);
      cells.push(cell);
    }
    // the two sides the pictures are named after
    label = add(L.label, L.front, 0, -0.18, halfD + 0.75, yard);
    label.rotation.x = -Math.PI / 2;
    turn = group(halfW + 0.75, -0.18, 0, yard);
    turn.rotation.y = Math.PI / 2; // read from the right side
    add(L.label, L.right, 0, 0, 0, turn).rotation.x = -Math.PI / 2;
    return { group: yard, cells: cells, fresh: true,
      box: { x0: -halfW - 1.3, x1: halfW + 3.2, y0: -0.5, y1: S.tall * B + 0.4, z0: -halfD - 1.3, z1: halfD + 3.2 },
      // the puppy: in front or on the right, looking at the pile; else in the corner, looking at the child
      buddy: S.stand === 'front' ? [0, halfD + 2.2, Math.PI] : S.stand === 'side' ? [halfW + 2.2, 0, -Math.PI / 2] : [halfW + 1.9, halfD + 1.9, 0.5] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, yard = null, state = null, onTap = null, action = null, azimuth = AZIMUTH;

  // Tap a cell or a pile; drag sideways to walk the camera round the yard.
  function makeStage() {
    var made = Stage3D.make(false);
    made.parts = makeParts();
    Stage3D.buddy(made);
    Stage3D.wire(made, { slop: TAP_SLOP,
      drag: function (pixels) { azimuth -= pixels * TURN_PER_PIXEL; made.refit = true; },
      tap: function (e) {
        var at = yard && onTap ? Stage3D.pick(made, e, yard.cells.map(function (cell) { return cell.group; }), 'cell') : undefined;
        if (at !== undefined) onTap(at);
      } });
    return made;
  }

  function fitCamera() {
    var b = yard.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0, b.y1 * 1.5);
    Stage3D.fit(stage, [cx + radius * Math.sin(azimuth) * Math.cos(ELEVATION), radius * Math.sin(ELEVATION),
      cz + radius * Math.cos(azimuth) * Math.cos(ELEVATION)], [cx, b.y1 / 3, cz], b);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !yard || !state) return; // the box screen is not showing
    if (stage.refit) fitCamera();
    yard.cells.forEach(function (cell) {
      if (!cell.top) return;
      var q = Math.min(1, (now - cell.popAt) / POP_MS);
      cell.top.scale.setScalar(Stage3D.pop(q));
      if (q >= 1) cell.top = null;
    });
    action = Stage3D.poseBuddy(stage, action, ACTIONS, now);
    stage.renderer.render(stage.scene, stage.camera);
  }

  function attach(map, shape, tapped) {
    if (failed || !window.THREE) return false;
    try {
      if (!stage) { stage = makeStage(); requestAnimationFrame(frame); }
    } catch (error) { // no WebGL here
      failed = true; stage = null;
      return false;
    }
    if (yard) stage.scene.remove(yard.group);
    yard = makeYard(shape, stage.parts);
    stage.scene.add(yard.group);
    stage.buddy.root.position.set(yard.buddy[0], -0.2, yard.buddy[1]);
    stage.buddy.root.rotation.y = yard.buddy[2];
    onTap = tapped;
    state = null;
    action = null;
    azimuth = AZIMUTH; // every level starts from the same view
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var L = stage.parts, now = performance.now();
    state = next;
    yard.cells.forEach(function (cell, i) {
      var n = next.h[i], k, box = null;
      if (cell.n === n) return;
      cell.holder.clear();
      for (k = 0; k < n; k++) {
        box = makeBox(L);
        box.position.y = k * B + B / 2;
        cell.holder.add(box);
      }
      // a box put on top pops in; what is there at the start does not
      cell.top = !yard.fresh && n === cell.n + 1 ? box : null;
      cell.popAt = now;
      cell.n = n;
    });
    yard.fresh = false;
  }

  function act(name) { action = { name: name, at: performance.now() }; }

  return { attach: attach, update: update, act: act };
})();
