// The sorting puzzle drawn in 3D: one or two hoops on the grass with a sign each, the beads lying
// in and around them, and the puppy watching, all put together in code with three.js r159.
//
// Sort3D.attach(map, shape, onTap)  lay out shape { hoops: 1 or 2 } and put its canvas in `map`.
//                                   onTap('bead', id) on a bead, onTap('region', n) anywhere else
//                                   (n as in js/sort.js). false = this device cannot draw it
// Sort3D.update(state)              { where: { id: region }, given: { id: true }, bad, labels: [text per hoop] }
// Sort3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate' ('celebrate' also makes the beads dance)
// Sort3D.thumb(id)                  small picture of a bead, 'ro' = red ball (data URL)
var Sort3D = (function () {
  var R = 2.7;            // radius of a hoop
  var D = 1.3;            // two hoops: how far each centre is from the middle
  var MID = 0.5;          // height of the middle of a bead
  var ELEVATION = 1.0;    // from well above, so the hoops look like rings
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var POP_MS = 300, DANCE_MS = 2600;
  var COLORS = { r: 0xe5484d, b: 0x4a7dff, y: 0xffc933, g: 0x3fae5a };
  var HOOPS = [0x8e5bd6, 0x12a89b];   // not a colour of a bead
  // Where the beads of a region lie, in the order they arrive: [x, z].
  var SLOTS = {
    2: { 1: [[-2.6, 0], [-2.6, -1.15], [-2.6, 1.15], [-3.5, -0.55], [-3.5, 0.55], [-1.9, -1.95], [-1.9, 1.95]],
      3: [[-0.55, 0], [0.55, 0], [-0.55, -1.1], [0.55, -1.1], [-0.55, 1.1], [0.55, 1.1]],
      0: [[-3.45, 3.9], [-2.3, 3.9], [-1.15, 3.9], [0, 3.9], [1.15, 3.9], [2.3, 3.9], [3.45, 3.9]] },
    1: { 1: [[0, 0], [-1.15, 0], [1.15, 0], [-0.6, -1.15], [0.6, -1.15], [-0.6, 1.15], [0.6, 1.15], [0, -2.0]],
      0: [[-3.45, 3.9], [-2.3, 3.9], [-1.15, 3.9], [0, 3.9], [1.15, 3.9], [2.3, 3.9], [3.45, 3.9]] }
  };
  SLOTS[2][2] = SLOTS[2][1].map(function (p) { return [-p[0], p[1]]; });

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }

  // A sign lying on the grass; write(text) writes on it again.
  function sign(color) {
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d'), texture, mesh, last = null;
    canvas.width = 384; canvas.height = 96;
    texture = new THREE.CanvasTexture(canvas);
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.userData.write = function (text) {
      if (text === last) return;
      last = text;
      g.clearRect(0, 0, 384, 96);
      var size = 58;
      g.fillStyle = '#ffffff';
      g.strokeStyle = color; // the colour of its hoop
      g.lineWidth = 10;
      g.beginPath();
      g.roundRect(6, 6, 372, 84, 30);
      g.fill();
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#1f2a44';
      do { g.font = '800 ' + size + 'px "Baloo 2", sans-serif'; size -= 4; } while (g.measureText(text).width > 336 && size > 24); // a long rule is written smaller
      g.fillText(text, 192, 52);
      texture.needsUpdate = true;
    };
    return mesh;
  }

  function makeParts() {
    var L = { grass: matt(0x8ccf5c), base: matt(0xb9c6d8),
      red: new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.8, depthWrite: false }),
      disc: new THREE.CircleGeometry(0.62, 28), foot: new THREE.CylinderGeometry(0.56, 0.56, 0.08, 24),
      hoop: new THREE.TorusGeometry(R, 0.1, 10, 64), inside: new THREE.CircleGeometry(R, 64),
      o: new THREE.SphereGeometry(0.47, 26, 18), c: new THREE.BoxGeometry(0.76, 0.76, 0.76), t: new THREE.ConeGeometry(0.5, 0.9, 24) };
    Object.keys(COLORS).forEach(function (k) { L[k] = matt(COLORS[k], 0.45); });
    return L;
  }

  function makeBead(id, L) {
    var g = new THREE.Group(), m = add(L[id.charAt(1)], L[id.charAt(0)], 0, MID, 0, g);
    if (id.charAt(1) === 'c') m.rotation.y = 0.35; // a cube shows two faces
    return g;
  }

  function makeLayout(S, L) {
    var root = new THREE.Group(), centres = S.hoops > 1 ? [-D, D] : [0], signs = [];
    add(new THREE.BoxGeometry(11.5, 0.5, 9.6), L.grass, 0.85, -0.25, 0.2, root);
    centres.forEach(function (x, i) {
      var color = HOOPS[i], text = sign('#' + color.toString(16));
      add(L.hoop, matt(color, 0.4), x, 0.1, 0, root).rotation.x = Math.PI / 2;
      add(L.inside, new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.16, depthWrite: false }), x, 0.01 + i * 0.005, 0, root).rotation.x = -Math.PI / 2;
      text.position.set(S.hoops > 1 ? (i ? 2.2 : -2.2) : 0, 0.03, -R - 0.85);
      root.add(text);
      signs.push(text);
    });
    return { group: root, hoops: S.hoops, centres: centres, signs: signs, beads: {}, fresh: true,
      box: { x0: -4.7, x1: 6.4, z0: -4.4, z1: 4.8 }, buddyAt: [5.3, 2.4] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, wonAt = 0, thumbs = {};
  var still = Stage3D.still, ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // The region under a tap: where the ray of the tap meets the grass.
  function regionAt(made, e) {
    var box = made.renderer.domElement.getBoundingClientRect(), at = new THREE.Vector3(), region = 0;
    made.ray.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2), made.camera);
    if (!made.ray.ray.intersectPlane(ground, at)) return 0;
    layout.centres.forEach(function (x, i) { if (Math.hypot(at.x - x, at.z) < R) region += i + 1; });
    return region;
  }

  function makeStage() {
    var made = Stage3D.make(true);
    made.parts = makeParts();
    Stage3D.buddy(made);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      if (!layout || !onTap) return;
      var bead = Stage3D.pick(made, e, Object.keys(layout.beads).map(function (id) { return layout.beads[id].group; }), 'bead');
      if (bead !== undefined) onTap('bead', bead); else onTap('region', regionAt(made, e));
    } });
    return made;
  }

  // Small pictures of the beads for the tray.
  function makeThumbs() {
    var ids = [];
    ['o', 'c', 't'].forEach(function (shape) { Object.keys(COLORS).forEach(function (color) { ids.push(color + shape); }); });
    thumbs = Stage3D.thumbs(stage, ids, function (id) { return makeBead(id, stage.parts); }, [1.0, 2.0, 2.9], MID - 0.05);
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    Stage3D.fit(stage, [cx, radius * Math.sin(ELEVATION), cz + radius * Math.cos(ELEVATION)], [cx, 0.3, cz],
      { x0: b.x0, x1: b.x1, y0: -0.4, y1: 1.4, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the sorting screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    Object.keys(layout.beads).forEach(function (id) {
      var bead = layout.beads[id], q = bead.bornAt ? Math.min(1, (now - bead.bornAt) / POP_MS) : 1;
      bead.holder.scale.setScalar(Stage3D.pop(q));
      bead.holder.rotation.z = state.bad[id] && !still ? Math.sin(t * 12) * 0.14 : 0;
      bead.holder.position.y = dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - bead.wave))) * 0.5 * dance : 0;
    });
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
    if (layout) stage.scene.remove(layout.group);
    layout = makeLayout(shape, stage.parts);
    stage.scene.add(layout.group);
    stage.buddy.root.position.set(layout.buddyAt[0], 0, layout.buddyAt[1]);
    stage.buddy.root.rotation.y = -0.55; // looks at the child, a little towards the hoops
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    Stage3D.show(stage, map);
    return true;
  }

  // Beads are laid out again from scratch: each region fills its places in the order of `where`.
  function update(next) {
    var L = stage.parts, now = performance.now(), used = {}, old = layout.beads;
    state = next;
    layout.beads = {};
    layout.signs.forEach(function (text, i) { text.userData.write(next.labels[i]); });
    Object.keys(next.where).forEach(function (id, k) {
      var region = next.where[id], slots = SLOTS[layout.hoops][region], i = used[region] = (used[region] || 0) + 1;
      var at = slots[(i - 1) % slots.length], bead = old[id];
      if (!bead || bead.region !== region) {
        if (bead) layout.group.remove(bead.group);
        bead = { region: region, wave: k * 0.35, bornAt: layout.fresh ? 0 : now, group: group(0, 0, 0, layout.group) }; // what is there at the start does not pop
        bead.group.userData.bead = id;
        if (next.given[id]) add(L.foot, L.base, 0, 0.04, 0, bead.group); // a bead put there by the puppy stands on a plate
        bead.disc = add(L.disc, L.red, 0, 0.1, 0, bead.group);
        bead.disc.rotation.x = -Math.PI / 2;
        bead.holder = group(0, 0, 0, bead.group);
        bead.holder.add(makeBead(id, L));
      }
      delete old[id];
      // more beads than places: the extra ones sit on top
      bead.group.position.set(at[0], Math.floor((i - 1) / slots.length) * 0.95, at[1]);
      bead.disc.visible = !!next.bad[id];
      layout.beads[id] = bead;
    });
    Object.keys(old).forEach(function (id) { layout.group.remove(old[id].group); });
    layout.fresh = false;
  }

  function act(name) {
    action = { name: name, at: performance.now() };
    if (name === 'celebrate') wonAt = action.at;
  }
  function thumb(id) { return thumbs[id] || ''; }

  return { attach: attach, update: update, act: act, thumb: thumb };
})();
