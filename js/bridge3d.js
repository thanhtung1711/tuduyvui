// The bridge puzzle drawn in 3D: islands in the water, wooden bridges between them, bones, and the
// puppy walking from island to island, all put together in code with three.js r159.
//
// Bridge3D.attach(map, shape, onTap)  lay out shape { nodes: [[column, row]], edges: [[a, b]], kind, walkMs }
//                                     and put its canvas in `map`. onTap(island) on a tapped island.
//                                     false = this device cannot draw it (keep the flat picture)
// Bridge3D.update(state)              { walk: islands the puppy has been on, walked: the last one was just stepped to }
// Bridge3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
var Bridge3D = (function () {
  var T = 3.2;            // from one grid point to the next
  var R = 1.05;           // radius of an island
  var TOP = 0.3;          // height of the grass of an island over the water
  var ELEVATION = 0.95;
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2, walk: 0.45 }; // seconds; walk is set from shape.walkMs
  var SINK = 4;           // how fast islands sink and bridges fall (per second)

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }

  function makeParts() {
    return { water: matt(0x6ec3f4, 0.3), sand: matt(0xf3dba0), grass: matt(0x8ccf5c), wood: matt(0xb07a45), rail: matt(0x8a5a33),
      bone: matt(0xffffff, 0.4),
      island: new THREE.CylinderGeometry(R, R + 0.2, 0.7, 28), lawn: new THREE.CylinderGeometry(R - 0.12, R - 0.12, 0.08, 28),
      boneBar: new THREE.CapsuleGeometry(0.07, 0.36, 6, 10), boneEnd: new THREE.SphereGeometry(0.1, 12, 10) };
  }

  function makeBone(L) {
    var g = new THREE.Group();
    add(L.boneBar, L.bone, 0, 0, 0, g).rotation.z = Math.PI / 2;
    [-1, 1].forEach(function (side) { [-1, 1].forEach(function (up) { add(L.boneEnd, L.bone, side * 0.25, 0, up * 0.07, g); }); });
    return g;
  }

  function makeLayout(S, L) {
    var root = new THREE.Group(), xs = S.nodes.map(function (n) { return n[0]; }), ys = S.nodes.map(function (n) { return n[1]; });
    var cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, cy = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
    var w = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) * T, d = (Math.max.apply(null, ys) - Math.min.apply(null, ys)) * T;
    var at = function (i) { return [(S.nodes[i][0] - cx) * T, (S.nodes[i][1] - cy) * T]; };
    var islands, bridges;
    add(new THREE.BoxGeometry(w + R * 2 + 2.4, 0.4, d + R * 2 + 2.4), L.water, 0, -0.2, 0, root);
    islands = S.nodes.map(function (n, i) {
      var p = at(i), g = group(p[0], 0, p[1], root), island = { group: g, x: p[0], z: p[1], down: 0, holdUntil: 0 };
      g.userData.node = i;
      add(L.island, L.sand, 0, TOP - 0.39, 0, g);
      add(L.lawn, L.grass, 0, TOP - 0.03, 0, g);
      island.bone = makeBone(L);
      island.bone.position.set(0, TOP + 0.3, 0);
      island.bone.rotation.y = 0.5;
      g.add(island.bone);
      return island;
    });
    bridges = S.edges.map(function (e) {
      var a = at(e[0]), b = at(e[1]), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) - (R - 0.2) * 2;
      var g = group((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, root), bridge = { group: g, a: e[0], b: e[1], down: 0, holdUntil: 0 }, k, n = Math.round(len / 0.34);
      g.rotation.y = Math.atan2(dx, dz);
      for (k = 0; k < n; k++) add(new THREE.BoxGeometry(0.72, 0.08, len / n - 0.05), L.wood, 0, TOP, (k + 0.5) * len / n - len / 2, g);
      [-1, 1].forEach(function (side) { add(new THREE.BoxGeometry(0.07, 0.07, len), L.rail, side * 0.36, TOP + 0.06, 0, g); });
      bridge.bone = makeBone(L);
      bridge.bone.position.set(0, TOP + 0.34, 0);
      g.add(bridge.bone);
      return bridge;
    });
    return { group: root, kind: S.kind, islands: islands, bridges: bridges, from: null,
      box: { x0: -w / 2 - R - 0.9, x1: w / 2 + R + 0.9, z0: -d / 2 - R - 0.9, z1: d / 2 + R + 0.9 } };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, lastNow = 0, facing = 0;
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made).root.scale.setScalar(0.8);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      var at = layout && onTap ? Stage3D.pick(made, e, layout.islands.map(function (island) { return island.group; }), 'node') : undefined;
      if (at !== undefined) onTap(at);
    } });
    return made;
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    Stage3D.fit(stage, [0, radius * Math.sin(ELEVATION), radius * Math.cos(ELEVATION)], [0, 0.3, 0],
      { x0: b.x0, x1: b.x1, y0: -0.4, y1: 1.6, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the bridge screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, step = still ? 1 : Math.min(1, (now - lastNow) / 1000 * SINK), pup = stage.buddy.root, here, from, p;
    lastNow = now;
    // islands and bridges that are gone go under water
    layout.islands.concat(layout.bridges).forEach(function (thing) {
      thing.down += ((thing.gone && now >= thing.holdUntil ? 1 : 0) - thing.down) * step; // what the puppy is walking on waits for it
      thing.group.position.y = -thing.down * 1.3;
      thing.group.visible = thing.down < 0.97;
      if (thing.bone.visible) { thing.bone.position.y = TOP + 0.34 + (still ? 0 : Math.sin(t * 3 + thing.group.position.x) * 0.05); thing.bone.rotation.y += still ? 0 : 0.02; }
    });
    pup.visible = state.walk.length > 0;
    if (pup.visible) {
      here = layout.islands[state.walk[state.walk.length - 1]];
      from = layout.from !== null && action && action.name === 'walk' ? layout.islands[layout.from] : null;
      p = from ? Math.min(1, (now - action.at) / (ACTIONS.walk * 1000)) : 1;
      if (from) {
        pup.position.set(from.x + (here.x - from.x) * p, TOP, from.z + (here.z - from.z) * p);
        facing = Math.atan2(here.x - from.x, here.z - from.z);
      } else pup.position.set(here.x, TOP, here.z);
      // walking: looks where it goes; standing: turns to the child
      pup.rotation.y = from ? facing : pup.rotation.y + (0 - pup.rotation.y) * step;
    }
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
    ACTIONS.walk = shape.walkMs / 1000;
    onTap = tapped;
    state = null;
    action = null;
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var walk = next.walk, at = walk[walk.length - 1], crossed = {}, i;
    for (i = 1; i < walk.length; i++) crossed[Math.min(walk[i - 1], walk[i]) + '-' + Math.max(walk[i - 1], walk[i])] = true;
    state = next;
    layout.islands.forEach(function (island, k) {
      var been = walk.indexOf(k) >= 0;
      island.gone = layout.kind === 'islands' && been && k !== at;
      island.bone.visible = layout.kind === 'islands' && !been;
    });
    layout.bridges.forEach(function (bridge) {
      var used = crossed[Math.min(bridge.a, bridge.b) + '-' + Math.max(bridge.a, bridge.b)];
      bridge.gone = layout.kind === 'islands' ? layout.islands[bridge.a].gone || layout.islands[bridge.b].gone : !!used;
      bridge.bone.visible = layout.kind === 'bridges' && !used;
    });
    layout.from = next.walked && walk.length > 1 ? walk[walk.length - 2] : null;
    action = layout.from !== null ? { name: 'walk', at: performance.now() } : null;
    if (action) { // the island just left and the bridge just crossed stay until the puppy has arrived
      layout.islands[layout.from].holdUntil = action.at + ACTIONS.walk * 1000;
      layout.bridges.forEach(function (bridge) {
        if ((bridge.a === layout.from && bridge.b === at) || (bridge.b === layout.from && bridge.a === at)) bridge.holdUntil = action.at + ACTIONS.walk * 1000;
      });
    }
  }

  function act(name) { action = { name: name, at: performance.now() }; layout.from = null; }

  return { attach: attach, update: update, act: act };
})();
