// The cake-tower puzzle drawn in 3D: three plates on a table, cakes of different sizes piled on
// them, and the puppy watching, all put together in code with three.js r159.
//
// Tower3D.attach(map, shape, onTap)  lay out shape { cakes: how many } and put its canvas in `map`.
//                                    onTap(plate) with plate 0, 1 or 2.
//                                    false = this device cannot draw it (keep the flat picture)
// Tower3D.update(state)              { pegs: [[sizes, bottom first] x 3], lifted: plate whose top cake is in the air, or -1 }
// Tower3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate' ('celebrate' also makes the cakes dance)
var Tower3D = (function () {
  var H = 0.55;           // height of a cake
  var LIFT = 1.1;         // how high a lifted cake floats over its pile
  var ELEVATION = 0.5;
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var GLIDE = 10;         // how fast a cake follows to its place (per second)
  var DANCE_MS = 2600;
  var COLORS = [0, 0xff8fa8, 0xffc933, 0x63d2a1, 0x6aa8ff, 0xb68cf0]; // by size, as in js/tower.js

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }
  function radius(size) { return 0.5 + size * 0.2; }

  function makeParts() {
    return { table: matt(0xe9cfa0), plate: matt(0xffffff, 0.3), rim: matt(0xb9c6d8, 0.4), cream: matt(0xfffaf0, 0.5), cherry: matt(0xe5484d, 0.35),
      orange: new THREE.MeshBasicMaterial({ color: 0xff9f1c }) };
  }

  // A cake: a sponge with cream on top; the smallest also has a cherry.
  function makeCake(size, L) {
    var g = new THREE.Group(), r = radius(size);
    add(new THREE.CylinderGeometry(r, r, H - 0.12, 32), matt(COLORS[size], 0.6), 0, (H - 0.12) / 2, 0, g);
    add(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.12, 32), L.cream, 0, H - 0.06, 0, g);
    if (size === 1) add(new THREE.SphereGeometry(0.16, 16, 12), L.cherry, 0, H + 0.12, 0, g);
    return g;
  }

  function makeLayout(S, L) {
    var root = new THREE.Group(), big = radius(S.cakes) + 0.35, W = big * 2 + 0.5, plates = [], cakes = {}, i, g, size; // W: from one plate to the next
    add(new THREE.BoxGeometry(W * 2 + big * 2 + 3.4, 0.5, big * 2 + 2.6), L.table, 1.1, -0.25, 0.5, root);
    for (i = 0; i < 3; i++) {
      g = group((i - 1) * W, 0, 0, root);
      g.userData.plate = i;
      add(new THREE.CylinderGeometry(big, big - 0.25, 0.14, 36), L.plate, 0, 0.07, 0, g);
      add(new THREE.TorusGeometry(big, 0.05, 8, 40), L.rim, 0, 0.14, 0, g).rotation.x = Math.PI / 2;
      // tall and unseen, so that a tap anywhere over the plate counts
      add(new THREE.CylinderGeometry(big, big, S.cakes * H + LIFT + 1, 12), new THREE.MeshBasicMaterial({ visible: false }), 0, (S.cakes * H + LIFT + 1) / 2, 0, g);
      g.userData.ring = add(new THREE.TorusGeometry(big + 0.22, 0.08, 10, 40), L.orange, 0, 0.05, 0, g);
      g.userData.ring.rotation.x = -Math.PI / 2;
      plates.push(g);
    }
    for (size = 1; size <= S.cakes; size++) {
      cakes[size] = { mesh: makeCake(size, L), placed: false, base: 0 };
      root.add(cakes[size].mesh);
    }
    return { group: root, plates: plates, cakes: cakes, W: W,
      box: { x0: -W - big - 0.5, x1: W + big + 2.7, y1: S.cakes * H + LIFT + 1.0, z0: -big - 0.6, z1: big + 1.6 }, buddyAt: [W + big + 1.5, big + 0.3] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, wonAt = 0, lastNow = 0;
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      var at = layout && onTap ? Stage3D.pick(made, e, layout.plates, 'plate') : undefined;
      if (at !== undefined) onTap(at);
    } });
    return made;
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.6 * (b.x1 - b.x0);
    Stage3D.fit(stage, [cx, b.y1 / 2 + radius * Math.sin(ELEVATION), cz + radius * Math.cos(ELEVATION)], [cx, b.y1 / 2, cz],
      { x0: b.x0, x1: b.x1, y0: -0.3, y1: b.y1, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the tower screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, step = still ? 1 : Math.min(1, (now - lastNow) / 1000 * GLIDE);
    var dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    lastNow = now;
    Object.keys(layout.cakes).forEach(function (size) {
      var cake = layout.cakes[size], p = cake.mesh.position, hop = dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - size * 0.4))) * 0.4 * dance : 0;
      cake.base += (cake.y - cake.base) * step;
      p.x += (cake.x - p.x) * step;
      p.y = cake.base + hop;
    });
    layout.plates.forEach(function (g) {
      if (g.userData.ring.visible) g.userData.ring.scale.setScalar(still ? 1 : 1 + Math.sin(t * 5) * 0.04);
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
    stage.buddy.root.rotation.y = -0.5; // looks at the child, a little towards the cakes
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    state = next;
    next.pegs.forEach(function (peg, i) {
      peg.forEach(function (size, k) {
        var cake = layout.cakes[size];
        cake.x = (i - 1) * layout.W;
        cake.y = 0.14 + k * H + (next.lifted === i && k === peg.length - 1 ? LIFT : 0);
        if (!cake.placed) { cake.mesh.position.set(cake.x, cake.y, 0); cake.base = cake.y; cake.placed = true; } // at the start nothing glides
      });
      layout.plates[i].userData.ring.visible = next.lifted === i;
    });
  }

  function act(name) {
    action = { name: name, at: performance.now() };
    if (name === 'celebrate') wonAt = action.at;
  }

  return { attach: attach, update: update, act: act };
})();
