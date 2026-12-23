// The mirror puzzle drawn in 3D: a floor of cells, glass mirrors standing on it, four kinds of
// block and the puppy watching, all put together in code with three.js r159.
//
// Mirror3D.attach(map, shape, onTap)  build a floor of shape { w, h, mirror: 'v' | 'h' | 'both' } and
//                                     put its canvas in `map`. onTap(cell) on a tapped cell.
//                                     false = this device cannot draw it (keep the flat picture)
// Mirror3D.update(state)              { board, given, bad } from js/mirror.js
// Mirror3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
//                                     ('celebrate' also makes the blocks dance)
// Mirror3D.thumb(id)                  small picture of block 'r' | 'b' | 'y' | 'g' (data URL)
var Mirror3D = (function () {
  var T = 1.7;           // one cell
  var GAP = 0.32;        // room for a mirror between the halves
  var ELEVATION = 1.0;   // the camera looks straight on, so left and right stay left and right
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var POP_MS = 300, DANCE_MS = 2600;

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
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }

  function makeParts() {
    return {
      grass: matt(0x8ccf5c), given: matt(0xb9c6d8), open: matt(0xfff3dc), wood: matt(0xc98f55),
      glass: new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: 0.1, transparent: true, opacity: 0.42, depthWrite: false }),
      tile: new THREE.BoxGeometry(T - 0.1, 0.3, T - 0.1), disc: new THREE.CircleGeometry(T * 0.46, 28),
      red: new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.75, depthWrite: false }),
      // blocks: own colour and own shape
      r: [new THREE.BoxGeometry(1, 0.85, 1), matt(0xe5484d, 0.55), 0.425],
      b: [new THREE.CylinderGeometry(0.52, 0.52, 0.85, 28), matt(0x4a7dff, 0.55), 0.425],
      y: [new THREE.ConeGeometry(0.62, 1.05, 4), matt(0xffc933, 0.55), 0.525],
      g: [new THREE.SphereGeometry(0.54, 24, 18), matt(0x3fae5a, 0.55), 0.54]
    };
  }

  function makeBlock(id, L) {
    var g = new THREE.Group(), m = add(L[id][0], L[id][1], 0, L[id][2], 0, g);
    if (id === 'y') m.rotation.y = Math.PI / 4;
    return g;
  }

  // ---------- floor ----------
  function makeFloor(S, L) {
    var floor = new THREE.Group(), cells = [], i, r, c, x, z, cell;
    var splitX = S.mirror !== 'h', splitZ = S.mirror !== 'v';
    var halfW = S.w * T / 2 + (splitX ? GAP / 2 : 0), halfD = S.h * T / 2 + (splitZ ? GAP / 2 : 0);
    add(new THREE.BoxGeometry(halfW * 2 + 4.2, 0.5, halfD * 2 + 1.4), L.grass, 1.4, -0.55, 0, floor);
    for (i = 0; i < S.w * S.h; i++) {
      r = Math.floor(i / S.w); c = i % S.w;
      x = (c - (S.w - 1) / 2) * T + (splitX ? (c < S.w / 2 ? -1 : 1) * GAP / 2 : 0);
      z = (r - (S.h - 1) / 2) * T + (splitZ ? (r < S.h / 2 ? -1 : 1) * GAP / 2 : 0);
      cell = { group: group(x, 0, z, floor), v: null, bornAt: 0, wave: (r + c) * 0.35 };
      cell.group.userData.cell = i;
      cell.tile = add(L.tile, L.open, 0, -0.15, 0, cell.group);
      cell.disc = add(L.disc, L.red, 0, 0.012, 0, cell.group);
      cell.disc.rotation.x = -Math.PI / 2;
      cell.holder = group(0, 0, 0, cell.group);
      cells.push(cell);
    }
    // glass with a wooden post at each end
    if (splitX) {
      add(new THREE.BoxGeometry(0.1, 1.25, halfD * 2), L.glass, 0, 0.62, 0, floor).renderOrder = 2;
      [-1, 1].forEach(function (k) { add(new THREE.BoxGeometry(0.24, 1.45, 0.24), L.wood, 0, 0.72, k * (halfD + 0.12), floor); });
    }
    if (splitZ) {
      add(new THREE.BoxGeometry(halfW * 2, 1.25, 0.1), L.glass, 0, 0.62, 0, floor).renderOrder = 2;
      [-1, 1].forEach(function (k) { add(new THREE.BoxGeometry(0.24, 1.45, 0.24), L.wood, k * (halfW + 0.12), 0.72, 0, floor); });
    }
    return { group: floor, cells: cells, fresh: true,
      box: { x0: -halfW - 0.7, x1: halfW + 3.5, z0: -halfD - 0.7, z1: halfD + 0.7 }, buddyAt: [halfW + 1.9, halfD - 1.0] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, floor = null, state = null, onTap = null, action = null, wonAt = 0, thumbs = {};
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lights(scene) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2a8, 1.7));
    var sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(4, 8, 6);
    scene.add(sun);
  }

  function makeStage() {
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = 'pup3d still';
    var scene = new THREE.Scene();
    lights(scene);
    var buddy = Pup3D.build();
    buddy.parts.arrow.visible = false;
    buddy.root.rotation.y = -0.55; // looks at the child, a little towards the picture
    scene.add(buddy.root);
    var made = { renderer: renderer, scene: scene, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 500), buddy: buddy,
      parts: makeParts(), ray: new THREE.Raycaster(), width: 0, height: 0, start: performance.now() };
    wireTaps(renderer.domElement);
    return made;
  }

  // Small pictures of the blocks for the tray, drawn once with the same renderer.
  function makeThumbs() {
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 50);
    lights(scene);
    camera.position.set(1.2, 2.0, 3.0);
    camera.lookAt(0, 0.45, 0);
    stage.renderer.setSize(96, 96, false);
    ['r', 'b', 'y', 'g'].forEach(function (id) {
      var block = makeBlock(id, stage.parts);
      scene.add(block);
      stage.renderer.render(scene, camera);
      thumbs[id] = stage.renderer.domElement.toDataURL('image/png');
      scene.remove(block);
    });
    stage.width = 0; // back to the size of the page on the next frame
  }

  function wireTaps(canvas) {
    var down = null;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', function (e) {
      var tap = down && Math.abs(e.clientX - down.x) <= TAP_SLOP && Math.abs(e.clientY - down.y) <= TAP_SLOP;
      down = null;
      if (!tap || !floor || !onTap) return;
      var box = canvas.getBoundingClientRect(), hit, node;
      stage.ray.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2), stage.camera);
      hit = stage.ray.intersectObjects(floor.cells.map(function (cell) { return cell.group; }), true)[0];
      for (node = hit && hit.object; node; node = node.parent) {
        if (node.userData.cell !== undefined) return onTap(node.userData.cell);
      }
    });
    canvas.addEventListener('pointercancel', function () { down = null; });
  }

  // Zoom and centre the view so the whole floor just fills the canvas.
  function fitCamera() {
    var cam = stage.camera, b = floor.box, v = new THREE.Vector3(), i, lo = [1, 1], hi = [-1, -1];
    var cx = (b.x0 + b.x1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    cam.aspect = stage.width / stage.height;
    cam.zoom = 1;
    cam.clearViewOffset();
    cam.position.set(cx, radius * Math.sin(ELEVATION), radius * Math.cos(ELEVATION));
    cam.lookAt(cx, 0.3, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (i = 0; i < 8; i++) {
      v.set(i & 1 ? b.x1 : b.x0, i & 2 ? 1.6 : -0.8, i & 4 ? b.z1 : b.z0).project(cam);
      lo = [Math.min(lo[0], v.x), Math.min(lo[1], v.y)];
      hi = [Math.max(hi[0], v.x), Math.max(hi[1], v.y)];
    }
    cam.zoom = 1.94 / Math.max(hi[0] - lo[0], hi[1] - lo[1]);
    cam.setViewOffset(stage.width, stage.height, cam.zoom * (lo[0] + hi[0]) / 4 * stage.width,
      -cam.zoom * (lo[1] + hi[1]) / 4 * stage.height, stage.width, stage.height);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var canvas = stage.renderer.domElement, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !floor || !state) return; // the mirror screen is not showing
    if (w !== stage.width || h !== stage.height) {
      stage.width = w; stage.height = h;
      stage.renderer.setSize(w, h, false);
      fitCamera();
    }
    var t = (now - stage.start) / 1000, dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    floor.cells.forEach(function (cell, i) {
      var q = cell.bornAt ? Math.min(1, (now - cell.bornAt) / POP_MS) : 1;
      cell.holder.scale.setScalar(Math.max(0.01, 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2)));
      cell.holder.rotation.z = state.bad[i] && !still ? Math.sin(t * 12) * 0.14 : 0;
      cell.holder.position.y = dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - cell.wave))) * 0.5 * dance : 0;
    });
    var name = '', p = 0;
    if (action) {
      p = (now - action.at) / (ACTIONS[action.name] * 1000);
      if (p < 1) name = action.name; else action = null;
    }
    Pup3D.pose(stage.buddy, still && !name ? 0.5 : t, name, name ? p : 0);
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
    if (floor) stage.scene.remove(floor.group);
    floor = makeFloor(shape, stage.parts);
    stage.scene.add(floor.group);
    stage.buddy.root.position.set(floor.buddyAt[0], -0.3, floor.buddyAt[1]);
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    stage.width = 0; // fit the camera to this floor on the next frame
    map.innerHTML = '';
    map.appendChild(stage.renderer.domElement);
    return true;
  }

  function update(next) {
    var L = stage.parts, now = performance.now();
    state = next;
    floor.cells.forEach(function (cell, i) {
      var v = next.board[i];
      cell.tile.material = next.given[i] ? L.given : L.open;
      cell.disc.visible = !!next.bad[i];
      if (cell.v === v) return;
      cell.holder.clear();
      if (v !== '.') cell.holder.add(makeBlock(v, L));
      cell.bornAt = floor.fresh ? 0 : now; // what is there at the start does not pop
      cell.v = v;
    });
    floor.fresh = false;
  }

  function act(name) {
    action = { name: name, at: performance.now() };
    if (name === 'celebrate') wonAt = action.at;
  }
  function thumb(id) { return thumbs[id] || ''; }

  return { attach: attach, update: update, act: act, thumb: thumb };
})();
