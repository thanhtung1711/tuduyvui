// The pipe puzzle drawn in 3D: a board of pipe pieces that turn, a water tank, the bowls of the
// puppy, and the puppy watching, all put together in code with three.js r159.
//
// Pipe3D.attach(map, shape, onTap)  lay out shape { w, h, type: [letter or '' per cell], open: sides per letter,
//                                   tap: { cell, side }, bowls: [{ cell, side }] } and put its canvas in `map`.
//                                   onTap(cell) on a tapped piece. false = this device cannot draw it
// Pipe3D.update(state)              { rot: [quarter turns per cell], wet: [true per cell], fed: [true per bowl] }
// Pipe3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
var Pipe3D = (function () {
  var T = 2;              // one cell
  var PR = 0.27;          // radius of a pipe
  var Y = 0.42;           // height of the middle of a pipe
  var ELEVATION = 1.02;
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var SPIN = 14;          // how fast a piece follows its turn (per second)
  var SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // x, z of sides 0..3 (back, right, front, left)

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }

  function makeParts() {
    return { grass: matt(0x8ccf5c), tile: [matt(0xfff3dc), matt(0xfbe7c2)], dry: matt(0xaab6c8, 0.35), wet: matt(0x3d9bff, 0.3),
      tank: matt(0x4a7dff, 0.4), lid: matt(0x2f5fd0, 0.4), bowl: matt(0xe5484d, 0.4), water: matt(0x6ec3f4, 0.2), empty: matt(0x8a3a3d, 0.6),
      slab: new THREE.BoxGeometry(T - 0.1, 0.2, T - 0.1), arm: new THREE.CylinderGeometry(PR, PR, T / 2, 16), knot: new THREE.SphereGeometry(PR * 1.25, 16, 12),
      rim: new THREE.TorusGeometry(PR * 1.15, 0.07, 8, 16) };
  }

  // Half a pipe from the middle of a cell to one side.
  function arm(side, L, parent) {
    var m = add(L.arm, L.dry, SIDES[side][0] * T / 4, Y, SIDES[side][1] * T / 4, parent);
    if (side % 2) m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2;
    return m;
  }

  function makeLayout(S, L) {
    var root = new THREE.Group(), halfW = S.w * T / 2, halfH = S.h * T / 2, tiles = [], bowls = [], x, z, g;
    var place = function (cell) { return [(cell % S.w + 0.5) * T - halfW, (Math.floor(cell / S.w) + 0.5) * T - halfH]; };
    add(new THREE.BoxGeometry(S.w * T + 7.3, 0.5, S.h * T + 5), L.grass, 1.15, -0.25, 0, root);
    S.type.forEach(function (type, i) {
      var at = place(i), tile = { type: type, turn: null, angle: 0, target: 0, pipes: [], group: group(at[0], 0, at[1], root) };
      tile.group.userData.cell = i;
      add(L.slab, L.tile[(i % S.w + Math.floor(i / S.w)) % 2], 0, 0.1, 0, tile.group);
      tile.spin = group(0, 0, 0, tile.group);
      if (type) {
        S.open[type].forEach(function (side) { tile.pipes.push(arm(side, L, tile.spin)); });
        tile.pipes.push(add(L.knot, L.dry, 0, Y, 0, tile.spin));
      }
      tiles.push(tile);
    });
    // the tank the water comes from, with a short pipe to the board
    x = place(S.tap.cell)[0] + SIDES[S.tap.side][0] * (T / 2 + 1.1);
    z = place(S.tap.cell)[1] + SIDES[S.tap.side][1] * (T / 2 + 1.1);
    g = group(x, 0, z, root);
    add(new THREE.CylinderGeometry(0.8, 0.8, 1.5, 24), L.tank, 0, 0.75, 0, g);
    add(new THREE.CylinderGeometry(0.86, 0.86, 0.16, 24), L.lid, 0, 1.55, 0, g);
    arm((S.tap.side + 2) % 4, L, g).material = L.wet;
    S.bowls.forEach(function (end) {
      var bx = place(end.cell)[0] + SIDES[end.side][0] * (T / 2 + 0.95), bz = place(end.cell)[1] + SIDES[end.side][1] * (T / 2 + 0.95), bowl = { group: group(bx, 0, bz, root) };
      add(new THREE.CylinderGeometry(0.75, 0.55, 0.5, 24), L.bowl, 0, 0.25, 0, bowl.group);
      bowl.inside = add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24), L.empty, 0, 0.5, 0, bowl.group);
      bowl.spout = arm((end.side + 2) % 4, L, bowl.group);
      bowl.spout.scale.y = 0.5;
      bowl.spout.position.set(SIDES[(end.side + 2) % 4][0] * 0.75, Y + 0.25, SIDES[(end.side + 2) % 4][1] * 0.75);
      bowls.push(bowl);
    });
    return { group: root, tiles: tiles, bowls: bowls, fresh: true,
      box: { x0: -halfW - 2.3, x1: halfW + 4.6, z0: -halfH - 2.3, z1: halfH + 2.3 }, buddyAt: [halfW + 3.4, halfH - 0.6] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, lastNow = 0;
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      var at = layout && onTap ? Stage3D.pick(made, e, layout.tiles.map(function (tile) { return tile.group; }), 'cell') : undefined;
      if (at !== undefined) onTap(at);
    } });
    return made;
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, cx = (b.x0 + b.x1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    Stage3D.fit(stage, [cx, radius * Math.sin(ELEVATION), radius * Math.cos(ELEVATION)], [cx, 0.3, 0],
      { x0: b.x0, x1: b.x1, y0: -0.4, y1: 1.7, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the pipe screen is not showing
    if (stage.refit) fitCamera();
    var step = still ? 1 : Math.min(1, (now - lastNow) / 1000 * SPIN);
    lastNow = now;
    layout.tiles.forEach(function (tile) {
      tile.angle += (tile.target - tile.angle) * step;
      tile.spin.rotation.y = tile.angle;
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
    if (layout) stage.scene.remove(layout.group);
    layout = makeLayout(shape, stage.parts);
    stage.scene.add(layout.group);
    stage.buddy.root.position.set(layout.buddyAt[0], 0, layout.buddyAt[1]);
    stage.buddy.root.rotation.y = -0.55; // looks at the child, a little towards the board
    onTap = tapped;
    state = null;
    action = null;
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var L = stage.parts;
    state = next;
    layout.tiles.forEach(function (tile, i) {
      var turn = next.rot[i];
      if (tile.turn === null || layout.fresh) { tile.target = tile.angle = -turn * Math.PI / 2; } // at the start nothing spins
      else if (turn !== tile.turn) tile.target -= ((turn - tile.turn + 4) % 4) * Math.PI / 2;     // always clockwise, seen from above
      tile.turn = turn;
      tile.pipes.forEach(function (m) { m.material = next.wet[i] ? L.wet : L.dry; });
    });
    layout.bowls.forEach(function (bowl, i) {
      bowl.inside.material = next.fed[i] ? L.water : L.empty;
      bowl.spout.material = next.fed[i] ? L.wet : L.dry;
    });
    layout.fresh = false;
  }

  function act(name) { action = { name: name, at: performance.now() }; }

  return { attach: attach, update: update, act: act };
})();
