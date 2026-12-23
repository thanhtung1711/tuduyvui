// The garden puzzle drawn in 3D: raised plots, six vegetables and the puppy watching, all put
// together in code with three.js r159 (assets/lib/three.min.js, MIT). No model files.
//
// Garden3D.attach(map, shape, onTap)  build a garden of shape { n, bw, bh } (plots bw wide, bh high)
//                                     and put its canvas in `map`. onTap(cell) on a tapped bed.
//                                     false = this device cannot draw it (keep the flat garden).
//                                     Dragging sideways on the canvas turns the view
// Garden3D.update(state)              { board, given, sel, bad } from js/garden.js
// Garden3D.act(name)                  the puppy: 'happy' | 'no' | 'think' | 'celebrate'
//                                     ('celebrate' also makes the vegetables dance)
// Garden3D.thumb(v)                   small picture of vegetable v (data URL) for the basket
// Garden3D.veg(v)                     vegetable v alone, for other games
var Garden3D = (function () {
  var T = 2;                            // one bed, in the puppy's units
  var GAP = 0.34;                       // path between plots
  var ELEVATION = 1.0, AZIMUTH = 0.2;   // where the camera looks from (radians)
  var TURN_PER_PIXEL = 0.008, TAP_SLOP = 8;
  var ACTIONS = { happy: 0.5, no: 0.8, think: 1.6, celebrate: 2.2 }; // seconds
  var POP_MS = 320, DANCE_MS = 2600;

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.75 }); }

  function makeParts() {
    return {
      // garden
      grass: matt(0x8ccf5c), wood: matt(0xc98f55), soil: matt(0xb98552), soilGiven: matt(0x8a5a33),
      tile: new THREE.BoxGeometry(T - 0.1, 0.4, T - 0.1),
      hole: new THREE.CircleGeometry(0.3, 24), holeDark: new THREE.MeshBasicMaterial({ color: 0x6e4526 }),
      disc: new THREE.CircleGeometry(0.85, 32),
      red: new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.6, depthWrite: false }),
      frame: new THREE.TorusGeometry(1.27, 0.1, 8, 4), yellow: new THREE.MeshBasicMaterial({ color: 0xffd23f }),
      // vegetables
      orange: matt(0xff8c2b, 0.6), green: matt(0x3fae5a), dark: matt(0x2b8a3e), lime: matt(0xb5dd7a), purple: matt(0x7b3fa0, 0.4),
      corn: matt(0xffd43b, 0.6), tomato: matt(0xe5484d, 0.4), brown: matt(0xb0683a), cream: matt(0xfff3dc),
      cone: new THREE.ConeGeometry(0.36, 1.0, 18), leaf: new THREE.ConeGeometry(0.1, 0.5, 8),
      stalk: new THREE.CylinderGeometry(0.17, 0.22, 0.56, 12), floret: new THREE.SphereGeometry(0.33, 16, 12),
      egg: new THREE.CapsuleGeometry(0.3, 0.42, 6, 16), bulb: new THREE.SphereGeometry(0.38, 18, 14),
      cap: new THREE.ConeGeometry(0.3, 0.26, 6), stem: new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8),
      cob: new THREE.CapsuleGeometry(0.27, 0.62, 6, 16), husk: new THREE.SphereGeometry(0.3, 14, 10),
      round: new THREE.SphereGeometry(0.52, 22, 16), calyx: new THREE.ConeGeometry(0.27, 0.1, 5),
      dome: new THREE.SphereGeometry(0.55, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), under: new THREE.CircleGeometry(0.55, 22),
      dot: new THREE.SphereGeometry(0.085, 10, 8)
    };
  }

  // Vegetable v, standing on y = 0. Each has its own colour and its own outline.
  function makeVeg(v, L) {
    var g = new THREE.Group(), m;
    if (v === 1) { // carrot: tip in the ground, leaves on top
      add(L.cone, L.orange, 0, 0.56, 0, g).rotation.x = Math.PI;
      [-1, 0, 1].forEach(function (k) { add(L.leaf, L.green, k * 0.13, 1.26, 0, g).rotation.z = -k * 0.5; });
    } else if (v === 2) { // broccoli
      add(L.stalk, L.lime, 0, 0.28, 0, g);
      [[-0.27, 0.72, 0.15], [0.27, 0.72, 0.15], [0, 0.72, -0.3], [0, 0.72, 0.34], [0, 1.0, 0]].forEach(function (at) {
        add(L.floret, L.dark, at[0], at[1], at[2], g);
      });
    } else if (v === 3) { // eggplant
      add(L.egg, L.purple, 0, 0.62, 0, g);
      add(L.bulb, L.purple, 0, 0.44, 0, g);
      add(L.cap, L.green, 0, 1.1, 0, g);
      add(L.stem, L.dark, 0, 1.3, 0, g);
      g.rotation.z = -0.16;
    } else if (v === 4) { // corn in its husk
      add(L.cob, L.corn, 0, 0.8, 0, g);
      [0, 2.1, 4.2].forEach(function (a) {
        m = add(L.husk, L.green, Math.sin(a) * 0.23, 0.52, Math.cos(a) * 0.23, g);
        m.rotation.y = a;
        m.scale.set(0.9, 1.5, 0.35);
      });
    } else if (v === 5) { // tomato
      add(L.round, L.tomato, 0, 0.46, 0, g).scale.y = 0.86;
      add(L.calyx, L.green, 0, 0.9, 0, g);
      add(L.stem, L.dark, 0, 1.02, 0, g);
    } else { // mushroom
      add(L.stalk, L.cream, 0, 0.28, 0, g);
      add(L.dome, L.brown, 0, 0.5, 0, g).scale.y = 0.85;
      add(L.under, L.cream, 0, 0.5, 0, g).rotation.x = Math.PI / 2;
      [[0.5, 0.6, 0.62], [-0.6, 0.55, 0.3], [0.1, 0.9, -0.4], [-0.2, 0.5, -0.8], [0.75, 0.5, -0.3]].forEach(function (d) {
        var len = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) / 0.55;
        add(L.dot, L.cream, d[0] / len, 0.5 + d[1] / len * 0.85, d[2] / len, g);
      });
    }
    return g;
  }

  var shared = null;
  function sharedParts() { return shared || (shared = makeParts()); }

  // ---------- garden ----------
  function makePlot(S, L) {
    var n = S.n, across = n / S.bw, down = n / S.bh, plot = new THREE.Group(), cells = [], i, r, c, x, z, cell, bx, by;
    var halfW = n * T / 2 + (across - 1) / 2 * GAP, halfD = n * T / 2 + (down - 1) / 2 * GAP;
    // grass with room on the right for the puppy
    add(new THREE.BoxGeometry(halfW * 2 + 4.4, 0.5, halfD * 2 + 1.8), L.grass, 1.3, -0.75, 0, plot);
    // one wooden box per plot
    for (by = 0; by < down; by++) {
      for (bx = 0; bx < across; bx++) {
        add(new THREE.BoxGeometry(S.bw * T + 0.16, 0.45, S.bh * T + 0.16), L.wood,
          (bx - (across - 1) / 2) * (S.bw * T + GAP), -0.275, (by - (down - 1) / 2) * (S.bh * T + GAP), plot);
      }
    }
    for (i = 0; i < n * n; i++) {
      r = Math.floor(i / n); c = i % n;
      x = (c - (n - 1) / 2) * T + (Math.floor(c / S.bw) - (across - 1) / 2) * GAP;
      z = (r - (n - 1) / 2) * T + (Math.floor(r / S.bh) - (down - 1) / 2) * GAP;
      cell = { group: group(x, 0, z, plot), v: -1, bornAt: 0, wave: (r + c) * 0.35 };
      cell.group.userData.cell = i;
      cell.tile = add(L.tile, L.soil, 0, -0.2, 0, cell.group);
      cell.hole = add(L.hole, L.holeDark, 0, 0.012, 0, cell.group);
      cell.hole.rotation.x = -Math.PI / 2;
      cell.disc = add(L.disc, L.red, 0, 0.014, 0, cell.group);
      cell.disc.rotation.x = -Math.PI / 2;
      cell.holder = group(0, 0, 0, cell.group);
      cells.push(cell);
    }
    var frame = add(L.frame, L.yellow, 0, 0.08, 0, plot); // square ring round the chosen bed
    frame.rotation.set(Math.PI / 2, 0, Math.PI / 4);
    return { group: plot, cells: cells, frame: frame, fresh: true,
      box: { x0: -halfW - 0.9, x1: halfW + 3.5, z0: -halfD - 0.9, z1: halfD + 0.9 }, buddyAt: [halfW + 1.9, halfD - 1.1] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, plot = null, state = null, onTap = null, action = null, wonAt = 0;
  var azimuth = AZIMUTH, thumbs = {};
  var still = Stage3D.still;

  // Tap a bed to choose it; drag sideways to walk the camera round the garden.
  function makeStage() {
    var made = Stage3D.make(false);
    made.parts = sharedParts();
    Stage3D.buddy(made).root.rotation.y = -0.55; // looks at the child, a little towards the garden
    Stage3D.wire(made, { slop: TAP_SLOP,
      drag: function (pixels) { azimuth -= pixels * TURN_PER_PIXEL; made.refit = true; },
      tap: function (e) {
        var at = plot && onTap ? Stage3D.pick(made, e, plot.cells.map(function (cell) { return cell.group; }), 'cell') : undefined;
        if (at !== undefined) onTap(at);
      } });
    return made;
  }

  // Small pictures of the vegetables for the basket.
  function makeThumbs() {
    thumbs = Stage3D.thumbs(stage, [1, 2, 3, 4, 5, 6], function (v) { return makeVeg(v, stage.parts); }, [1.1, 1.9, 3.1], 0.68);
  }

  // Zoom and centre the view so the whole garden just fills the canvas.
  function fitCamera() {
    var b = plot.box, cx = (b.x0 + b.x1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    Stage3D.fit(stage, [cx + radius * Math.sin(azimuth) * Math.cos(ELEVATION), radius * Math.sin(ELEVATION),
      radius * Math.cos(azimuth) * Math.cos(ELEVATION)], [cx, 0.3, 0], { x0: b.x0, x1: b.x1, y0: -1, y1: 1.7, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !plot || !state) return; // the garden screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    plot.cells.forEach(function (cell, i) {
      var q = cell.bornAt ? Math.min(1, (now - cell.bornAt) / POP_MS) : 1;
      // pops out of the ground, a little too far, then settles
      cell.holder.scale.setScalar(1.15 * Stage3D.pop(q));
      cell.holder.rotation.z = state.bad[i] && !still ? Math.sin(t * 12) * 0.16 : 0;
      cell.holder.position.y = dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - cell.wave))) * 0.5 * dance : 0;
    });
    plot.frame.scale.setScalar(still ? 1 : 1 + Math.sin(t * 5) * 0.035);
    action = Stage3D.poseBuddy(stage, action, ACTIONS, now);
    stage.renderer.render(stage.scene, stage.camera);
  }

  function attach(map, shape, tapped) {
    if (failed || !window.THREE) return false;
    try {
      if (!stage) { stage = makeStage(); makeThumbs(); requestAnimationFrame(frame); }
    } catch (error) { // no WebGL here
      failed = true; stage = null;
      return false;
    }
    if (plot) stage.scene.remove(plot.group);
    plot = makePlot(shape, stage.parts);
    stage.scene.add(plot.group);
    stage.buddy.root.position.set(plot.buddyAt[0], -0.5, plot.buddyAt[1]);
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    azimuth = AZIMUTH; // every level starts from the same view
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var L = stage.parts, now = performance.now();
    state = next;
    plot.cells.forEach(function (cell, i) {
      var v = next.board[i];
      cell.tile.material = next.given[i] ? L.soilGiven : L.soil;
      cell.hole.visible = !v;
      cell.disc.visible = !!next.bad[i];
      if (cell.v === v) return;
      cell.holder.clear();
      if (v) cell.holder.add(makeVeg(v, L));
      cell.bornAt = plot.fresh ? 0 : now; // what is there at the start does not pop
      cell.v = v;
    });
    plot.fresh = false;
    plot.frame.visible = next.sel >= 0;
    if (next.sel >= 0) {
      plot.frame.position.x = plot.cells[next.sel].group.position.x;
      plot.frame.position.z = plot.cells[next.sel].group.position.z;
    }
  }

  function act(name) {
    action = { name: name, at: performance.now() };
    if (name === 'celebrate') wonAt = action.at;
  }

  function thumb(v) { return thumbs[v] || ''; }

  // veg: one vegetable alone, for other games (js/scale3d.js)
  return { attach: attach, update: update, act: act, thumb: thumb, veg: function (v) { return makeVeg(v, sharedParts()); } };
})();
