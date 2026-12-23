// The pouring puzzle drawn in 3D: glass jugs with a line for every litre, a tap, a flower pot to
// throw water away, and the puppy watching, all put together in code with three.js r159.
//
// Pour3D.attach(map, shape, onTap)  lay out shape { jugs: [litres each holds], tap: true / false } and put
//                                   its canvas in `map`. onTap(place): the number of a jug, 'tap' or 'pot'.
//                                   false = this device cannot draw it (keep the flat picture)
// Pour3D.update(state)              { amounts, sel, goal } from js/pour.js
// Pour3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
var Pour3D = (function () {
  var W = 2.3;            // from one jug to the next
  var U = 0.42;           // height of one litre
  var R = 0.72;           // radius of a jug
  var ELEVATION = 0.3;    // nearly from the side, so the water levels read well
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var FLOW = 7;           // how fast the water follows (per second)

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }

  // A sign with a big line of text and a small one under it; write(big, small) writes them again.
  function sign(w, h) {
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d'), texture, mesh;
    canvas.width = 256; canvas.height = Math.round(256 * h / w);
    texture = new THREE.CanvasTexture(canvas);
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    mesh.userData.write = function (text, small) {
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 84px "Baloo 2", sans-serif';
      g.fillStyle = '#1f2a44';
      g.fillText(text, canvas.width / 2, canvas.height * 0.36);
      g.font = '700 40px "Baloo 2", sans-serif';
      g.fillStyle = '#6a7a99';
      g.fillText(small, canvas.width / 2, canvas.height * 0.82);
      texture.needsUpdate = true;
    };
    return mesh;
  }

  function makeParts() {
    return {
      table: matt(0xe9cfa0), grass: matt(0x8ccf5c), metal: matt(0x9aa8c0, 0.35), pot: matt(0xc9713a), leaf: matt(0x3fae5a), flower: matt(0xff8fa8),
      line: matt(0x6a7a99), base: matt(0xb9c6d8), drop: matt(0x4aa8ff, 0.3),
      glass: new THREE.MeshStandardMaterial({ color: 0xdff1ff, roughness: 0.15, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
      water: new THREE.MeshStandardMaterial({ color: 0x3d9bff, roughness: 0.25, transparent: true, opacity: 0.88 }),
      gold: new THREE.MeshStandardMaterial({ color: 0x35c46a, roughness: 0.25, transparent: true, opacity: 0.9 }),
      orange: new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
      ring: new THREE.TorusGeometry(R + 0.3, 0.09, 10, 36), tick: new THREE.TorusGeometry(R + 0.01, 0.022, 6, 32),
      liquid: new THREE.CylinderGeometry(R - 0.07, R - 0.07, 1, 28), foot: new THREE.CylinderGeometry(R + 0.12, R + 0.12, 0.1, 28)
    };
  }

  // Something to tap, with an orange ring on the ground that shows it is picked.
  function spot(place, x, root, L) {
    var g = group(x, 0, 0, root);
    g.userData.place = place;
    g.userData.ring = add(L.ring, L.orange, 0, 0.06, 0, g);
    g.userData.ring.rotation.x = -Math.PI / 2;
    return g;
  }

  function makeLayout(S, L) {
    var root = new THREE.Group(), n = S.jugs.length, half = (n - 1) * W / 2, tall = Math.max.apply(null, S.jugs) * U;
    var left = -half - (S.tap ? W + 1.5 : 1.6), right = half + (S.tap ? W : 0) + 3.2; // the puppy stands at the right end
    var spots = [], jugs = [], g, k;
    add(new THREE.BoxGeometry(right - left + 0.6, 0.5, 5.2), L.table, (left + right) / 2, -0.25, 0.6, root);
    S.jugs.forEach(function (cap, i) {
      var jug = { cap: cap, shown: -1, group: spot(i, i * W - half, root, L) }, h = cap * U;
      add(L.foot, L.base, 0, 0.05, 0, jug.group);
      add(new THREE.CylinderGeometry(R, R, h + 0.25, 28, 1, true), L.glass, 0, 0.1 + (h + 0.25) / 2, 0, jug.group);
      for (k = 1; k <= cap; k++) add(L.tick, L.line, 0, 0.1 + k * U, 0, jug.group).rotation.x = Math.PI / 2;
      jug.water = add(L.liquid, L.water, 0, 0.1, 0, jug.group);
      jug.count = sign(2.1, 1.3); // above the jug: litres in it now, and what it holds
      jug.count.position.set(0, h + 1.15, 0);
      jug.group.add(jug.count);
      jugs.push(jug);
      spots.push(jug.group);
    });
    if (S.tap) {
      g = spot('tap', -half - W, root, L);
      add(new THREE.CylinderGeometry(0.16, 0.2, 2.6, 16), L.metal, 0, 1.3, -0.2, g);
      add(new THREE.CylinderGeometry(0.13, 0.13, 1.0, 14), L.metal, 0.38, 2.5, -0.2, g).rotation.z = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.13, 0.15, 0.4, 14), L.metal, 0.8, 2.32, -0.2, g);
      add(new THREE.BoxGeometry(0.7, 0.12, 0.16), L.drop, 0, 2.75, -0.2, g);
      add(new THREE.SphereGeometry(0.14, 16, 12), L.drop, 0.8, 1.9, -0.2, g).scale.y = 1.35;
      add(L.foot, L.base, 0, 0.05, 0, g);
      spots.push(g);
      g = spot('pot', half + W, root, L);
      add(new THREE.CylinderGeometry(0.62, 0.42, 0.9, 20), L.pot, 0, 0.45, 0, g);
      add(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 20), L.pot, 0, 0.9, 0, g);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), L.leaf, 0, 1.4, 0, g);
      [-1, 1].forEach(function (side) { add(new THREE.SphereGeometry(0.26, 14, 10), L.leaf, side * 0.28, 1.35, 0, g).scale.set(1, 0.35, 0.6); });
      for (k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.17, 12, 10), L.flower, Math.cos(k * 1.257) * 0.22, 1.95 + Math.sin(k * 1.257) * 0.22, 0, g);
      add(new THREE.SphereGeometry(0.14, 12, 10), matt(0xffc933), 0, 1.95, 0.08, g);
      spots.push(g);
    }
    return { group: root, spots: spots, jugs: jugs,
      box: { x0: left, x1: right, y1: tall + 1.9, z0: -1.4, z1: 2.9 }, buddyAt: [right - 1.3, 1.6] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, lastNow = 0;
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      var at = layout && onTap ? Stage3D.pick(made, e, layout.spots, 'place') : undefined;
      if (at !== undefined) onTap(at);
    } });
    return made;
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.6 * Math.max(b.x1 - b.x0, b.y1);
    Stage3D.fit(stage, [cx, b.y1 / 2 + radius * Math.sin(ELEVATION), cz + radius * Math.cos(ELEVATION)], [cx, b.y1 / 2, cz],
      { x0: b.x0, x1: b.x1, y0: -0.3, y1: b.y1, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the pouring screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, step = Math.min(1, (now - lastNow) / 1000 * FLOW);
    lastNow = now;
    layout.jugs.forEach(function (jug, i) {
      var want = state.amounts[i];
      // the water rises and falls to where it has to be
      jug.shown = jug.shown < 0 || still || Math.abs(want - jug.shown) < 0.01 ? want : jug.shown + (want - jug.shown) * step;
      jug.water.visible = jug.shown > 0.01;
      jug.water.scale.y = Math.max(0.01, jug.shown * U);
      jug.water.position.y = 0.1 + jug.shown * U / 2;
    });
    layout.spots.forEach(function (g) {
      if (g.userData.ring.visible) g.userData.ring.scale.setScalar(still ? 1 : 1 + Math.sin(t * 5) * 0.05);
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
    stage.buddy.root.rotation.y = -0.45; // looks at the child, a little towards the jugs
    onTap = tapped;
    state = null;
    action = null;
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var L = stage.parts;
    state = next;
    layout.jugs.forEach(function (jug, i) {
      jug.count.userData.write(next.amounts[i] + ' lít', 'bình ' + jug.cap + ' lít');
      jug.water.material = next.amounts[i] === next.goal ? L.gold : L.water; // the wanted litres turn green
    });
    layout.spots.forEach(function (g) { g.userData.ring.visible = next.sel === g.userData.place; });
  }

  function act(name) { action = { name: name, at: performance.now() }; }

  return { attach: attach, update: update, act: act };
})();
