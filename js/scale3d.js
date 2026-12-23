// The balance puzzle drawn in 3D: one to three scales in a row, gift boxes, vegetables (from
// js/garden3d.js) and the puppy watching, all put together in code with three.js r159.
//
// Scale3D.attach(map, count)   build `count` scales and put the canvas in `map`.
//                              false = this device cannot draw it (keep the flat scales)
// Scale3D.update(scales)       [{ l: [item ids], r: [item ids], tilt: 1 | 0 | -1 (1 = left pan down),
//                                 mine: the right pan is the child's (yellow), locked: held level }]
// Scale3D.act(name)            the puppy: 'happy' | 'no' | 'think' | 'celebrate'
// Scale3D.thumb(id)            small picture of an item (data URL) for the buttons
var Scale3D = (function () {
  var HALF = 1.9;      // pivot to the end of the beam
  var PAN = 1.15;      // pan radius
  var DROP = 1.9;      // the pans hang this far below the beam
  var PIVOT_Y = 3.1, SPACING = 6.9, TILT = 0.28;
  var ELEVATION = 0.26;
  var ACTIONS = { happy: 0.5, no: 0.8, think: 1.6, celebrate: 2.2 }; // seconds
  var POP_MS = 300;
  var THUMBS = ['b1', 'b2', 'b3', 'b4', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6'];

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.75 }); }

  function makeParts() {
    return {
      table: matt(0x8ccf5c), wood: matt(0xc98f55), metal: matt(0xd5dbe6, 0.4), mine: matt(0xffd23f, 0.45),
      held: matt(0xe5484d, 0.5), free: matt(0x3ccf6e, 0.5), ribbon: matt(0xffffff, 0.5),
      boxes: [null, matt(0xe5484d, 0.6), matt(0x4a7dff, 0.6), matt(0xffc933, 0.6), matt(0x9b5de5, 0.6)],
      base: new THREE.CylinderGeometry(1.0, 1.2, 0.3, 28), post: new THREE.CylinderGeometry(0.13, 0.17, PIVOT_Y - 0.3, 14),
      cap: new THREE.SphereGeometry(0.24, 16, 12), beam: new THREE.BoxGeometry(HALF * 2 + 0.3, 0.16, 0.24),
      wire: new THREE.CylinderGeometry(0.03, 0.03, 1, 6), dish: new THREE.CylinderGeometry(PAN, PAN * 0.82, 0.14, 32),
      cube: new THREE.BoxGeometry(0.9, 0.9, 0.9), bandA: new THREE.BoxGeometry(0.93, 0.93, 0.16), bandB: new THREE.BoxGeometry(0.16, 0.93, 0.93),
      tops: [null, new THREE.SphereGeometry(0.17, 14, 10), new THREE.ConeGeometry(0.18, 0.32, 12),
        new THREE.BoxGeometry(0.26, 0.26, 0.26), new THREE.TorusGeometry(0.14, 0.06, 8, 16)]
    };
  }

  // 'v1'..'v6' a vegetable; 'b1'..'b4' a gift box: same size, own colour and own shape on the lid.
  function makeItem(id, L) {
    var k = +id.charAt(1);
    if (id.charAt(0) === 'v') return Garden3D.veg(k);
    var g = new THREE.Group();
    add(L.cube, L.boxes[k], 0, 0.45, 0, g);
    add(L.bandA, L.ribbon, 0, 0.45, 0, g);
    add(L.bandB, L.ribbon, 0, 0.45, 0, g);
    add(L.tops[k], L.ribbon, 0, 1.06, 0, g);
    return g;
  }

  // Where n items stand on a pan: bigger when few. Returns { size, at: [[x, z], ...] }
  function layout(n) {
    var cols = n <= 2 ? n : n <= 4 ? 2 : n <= 6 ? 3 : 4, size = n <= 1 ? 1 : n <= 2 ? 0.8 : n <= 4 ? 0.62 : n <= 6 ? 0.5 : 0.44;
    var rows = Math.ceil(n / cols), step = size * 1.14, at = [], i, row, len;
    for (i = 0; i < n; i++) {
      row = Math.floor(i / cols);
      len = Math.min(cols, n - row * cols);
      at.push([(i % cols - (len - 1) / 2) * step, (row - (rows - 1) / 2) * step]);
    }
    return { size: size, at: at };
  }

  function makeScale(L, x, parent) {
    var g = group(x, 0, 0, parent), s = { angle: 0, speed: 0, target: 0, pans: [] };
    add(L.base, L.wood, 0, 0.15, 0, g);
    add(L.post, L.wood, 0, (PIVOT_Y + 0.3) / 2, 0, g);
    s.cap = add(L.cap, L.free, 0, PIVOT_Y + 0.05, 0, g);
    s.beam = group(0, PIVOT_Y, 0, g);
    add(L.beam, L.wood, 0, 0, 0, s.beam);
    [-1, 1].forEach(function (side) {
      var pan = { group: group(0, 0, 0, g), key: null, count: 0, pop: null }, slant = Math.atan2(PAN * 0.9, DROP);
      [-1, 1].forEach(function (w) {
        var wire = add(L.wire, L.metal, w * PAN * 0.45, -DROP / 2, 0, pan.group);
        wire.scale.y = Math.sqrt(PAN * PAN * 0.81 + DROP * DROP);
        wire.rotation.z = w * slant;
      });
      pan.dish = add(L.dish, L.metal, 0, -DROP - 0.07, 0, pan.group);
      pan.holder = group(0, -DROP, 0, pan.group);
      pan.side = side;
      s.pans.push(pan);
    });
    return s;
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, row = null, action = null, thumbs = {}, lastFrame = 0;
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made).root.rotation.y = -0.5; // looks at the child, a little towards the scales
    Stage3D.wire(made, {}); // nothing to tap, but the zoomed picture can be slid
    return made;
  }

  // Small pictures of the items for the buttons.
  function makeThumbs() {
    thumbs = Stage3D.thumbs(stage, THUMBS, function (id) { return makeItem(id, stage.parts); }, [1.1, 1.9, 3.1], 0.68);
  }

  function makeRow(count, L) {
    var g = new THREE.Group(), scales = [], i;
    var reach = (count - 1) / 2 * SPACING + HALF + PAN, x0 = -reach - 0.6, x1 = reach + 2.9;
    add(new THREE.BoxGeometry(x1 - x0, 0.4, 4.4), L.table, (x0 + x1) / 2, -0.2, 0, g);
    for (i = 0; i < count; i++) scales.push(makeScale(L, (i - (count - 1) / 2) * SPACING, g));
    return { group: g, scales: scales, box: { x0: x0, x1: x1, z0: -2.2, z1: 2.2 }, buddyAt: [reach + 1.5, 0.7] };
  }

  // Zoom and centre the view so the whole row just fills the canvas.
  function fitCamera() {
    var b = row.box, cx = (b.x0 + b.x1) / 2, radius = 2.6 * Math.max(b.x1 - b.x0, 8);
    Stage3D.fit(stage, [cx, 1.8 + radius * Math.sin(ELEVATION), radius * Math.cos(ELEVATION)], [cx, 1.8, 0],
      { x0: b.x0, x1: b.x1, y0: -0.4, y1: PIVOT_Y + 0.6, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (!Stage3D.showing(stage) || !row) return; // the scale screen is not showing
    if (stage.refit) fitCamera();
    row.scales.forEach(function (s) {
      // the beam swings past its place a little before it settles
      s.speed += ((s.target - s.angle) * 60 - s.speed * 7) * dt;
      s.angle = still ? s.target : s.angle + s.speed * dt;
      s.beam.rotation.z = s.angle;
      s.pans.forEach(function (pan) {
        pan.group.position.set(pan.side * HALF * Math.cos(s.angle), PIVOT_Y + pan.side * HALF * Math.sin(s.angle), 0);
        if (!pan.pop) return;
        var q = Math.min(1, (now - pan.pop.at) / POP_MS);
        pan.pop.item.scale.setScalar(pan.pop.size * Stage3D.pop(q));
        if (q >= 1) pan.pop = null;
      });
    });
    action = Stage3D.poseBuddy(stage, action, ACTIONS, now);
    stage.renderer.render(stage.scene, stage.camera);
  }

  function attach(map, count) {
    if (failed || !window.THREE) return false;
    try {
      if (!stage) { stage = makeStage(); makeThumbs(); requestAnimationFrame(frame); }
    } catch (error) { // no WebGL here
      failed = true; stage = null;
      return false;
    }
    if (row) stage.scene.remove(row.group);
    row = makeRow(count, stage.parts);
    stage.scene.add(row.group);
    stage.buddy.root.position.set(row.buddyAt[0], 0, row.buddyAt[1]);
    action = null;
    Stage3D.show(stage, map);
    return true;
  }

  function setPan(pan, ids, L) {
    var key = ids.join(' '), grew = pan.key !== null && ids.length === pan.count + 1, place = layout(ids.length), last = null;
    if (key === pan.key) return;
    pan.holder.clear();
    ids.forEach(function (id, i) {
      last = makeItem(id, L);
      last.position.set(place.at[i][0], 0, place.at[i][1]);
      last.scale.setScalar(place.size);
      pan.holder.add(last);
    });
    pan.pop = grew ? { item: last, size: place.size, at: performance.now() } : null; // a new item pops in
    pan.key = key;
    pan.count = ids.length;
  }

  function update(list) {
    var L = stage.parts;
    list.forEach(function (next, i) {
      var s = row.scales[i];
      setPan(s.pans[0], next.l, L);
      setPan(s.pans[1], next.r, L);
      s.pans[1].dish.material = next.mine ? L.mine : L.metal;
      s.cap.material = next.locked ? L.held : L.free; // red knob: the scale is held until "weigh"
      s.target = next.tilt * TILT;
    });
  }

  function act(name) { action = { name: name, at: performance.now() }; }
  function thumb(id) { return thumbs[id] || ''; }

  return { attach: attach, update: update, act: act, thumb: thumb };
})();
