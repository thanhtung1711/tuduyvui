// The bead puzzle drawn in 3D: beads on a string between two posts, or in a wooden box of 3 x 3,
// and the puppy watching, all put together in code with three.js r159.
//
// Bead3D.attach(map, shape, onTap)  lay out shape { n, grid } and put its canvas in `map`.
//                                   onTap(place) on a tapped bead or empty place.
//                                   false = this device cannot draw it (keep the flat picture)
// Bead3D.update(state)              { board, asked, bad, sel } from js/bead.js
// Bead3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
//                                   ('celebrate' also makes the beads dance)
// Bead3D.thumb(id)                  small picture of a bead, 'ro' = red ball (data URL)
var Bead3D = (function () {
  var T = 1.3;           // one place on the string
  var CELL = 1.7;        // one place in the box
  var MID = 0.55;        // height of the middle of a bead
  var ELEVATION = 1.0;   // the camera looks straight on, so the order stays left to right
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var POP_MS = 300, DANCE_MS = 2600;
  var COLORS = { r: 0xe5484d, b: 0x4a7dff, y: 0xffc933, g: 0x3fae5a };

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

  // A "?" to lie on an empty place.
  function questionMark() {
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.width = canvas.height = 96;
    g.font = '800 78px "Baloo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#e08a1a';
    g.fillText('?', 48, 54);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false });
  }

  function makeParts() {
    var L = {
      grass: matt(0x8ccf5c), wood: matt(0xc98f55), given: matt(0xb9c6d8), open: matt(0xfff3dc), string: matt(0xfffaf0),
      plate: new THREE.CylinderGeometry(0.6, 0.6, 0.1, 28), tile: new THREE.BoxGeometry(CELL - 0.14, 0.2, CELL - 0.14),
      disc: new THREE.CircleGeometry(0.58, 28), mark: new THREE.PlaneGeometry(0.9, 0.9), ring: new THREE.TorusGeometry(0.66, 0.08, 10, 32),
      red: new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.75, depthWrite: false }),
      orange: new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
      what: questionMark(),
      // beads: every shape in every colour
      o: new THREE.SphereGeometry(0.52, 26, 18), c: new THREE.BoxGeometry(0.84, 0.84, 0.84), t: new THREE.ConeGeometry(0.56, 1.0, 24)
    };
    Object.keys(COLORS).forEach(function (k) { L[k] = matt(COLORS[k], 0.45); });
    return L;
  }

  function makeBead(id, L) {
    var g = new THREE.Group(), m = add(L[id.charAt(1)], L[id.charAt(0)], 0, MID, 0, g);
    if (id.charAt(1) === 'c') m.rotation.y = 0.35; // a cube shows two faces
    return g;
  }

  // ---------- layout: a string or a box ----------
  function makeLayout(S, L) {
    var root = new THREE.Group(), places = [], i, x, z, place, half, sag, points = [], curve, box, buddyAt, buddyTurn;
    if (S.grid) {
      half = CELL * 1.5;
      add(new THREE.BoxGeometry(half * 2 + 5.0, 0.5, half * 2 + 1.8), L.grass, 1.5, -0.55, 0, root);
      add(new THREE.BoxGeometry(half * 2 + 0.5, 0.3, half * 2 + 0.5), L.wood, 0, -0.2, 0, root);
      // rim of the box
      [-1, 1].forEach(function (k) {
        add(new THREE.BoxGeometry(half * 2 + 0.5, 0.5, 0.2), L.wood, 0, 0.05, k * (half + 0.15), root);
        add(new THREE.BoxGeometry(0.2, 0.5, half * 2 + 0.5), L.wood, k * (half + 0.15), 0.05, 0, root);
      });
      box = { x0: -half - 0.8, x1: half + 3.7, z0: -half - 0.8, z1: half + 0.8 };
      buddyAt = [half + 2.0, half - 1.0];
      buddyTurn = -0.55; // looks at the child, a little towards the box
    } else {
      half = (S.n - 1) * T / 2;
      sag = 0.08 * S.n; // the string hangs towards the child in the middle
      add(new THREE.BoxGeometry(half * 2 + 3.6, 0.5, sag + 6.6), L.grass, 0, -0.55, -1.2, root);
      box = { x0: -half - 1.5, x1: half + 1.5, z0: -3.9, z1: sag + 1.1 };
      buddyAt = [0, -2.5];
      buddyTurn = 0; // sits behind the string, looks at the child
    }
    for (i = 0; i < S.n; i++) {
      if (S.grid) { x = (i % 3 - 1) * CELL; z = (Math.floor(i / 3) - 1) * CELL; }
      else { x = i * T - half; z = half ? sag * (1 - Math.pow(x / (half + T), 2)) : sag; }
      place = { group: group(x, 0, z, root), v: null, bornAt: 0, wave: i * 0.35 };
      place.group.userData.place = i;
      place.plate = S.grid ? add(L.tile, L.open, 0, 0, 0, place.group) : add(L.plate, L.open, 0, 0.05, 0, place.group);
      place.top = S.grid ? 0.1 : 0.1;
      place.disc = add(L.disc, L.red, 0, place.top + 0.012, 0, place.group);
      place.disc.rotation.x = -Math.PI / 2;
      place.mark = add(L.mark, L.what, 0, place.top + 0.02, 0, place.group);
      place.mark.rotation.x = -Math.PI / 2;
      place.ring = add(L.ring, L.orange, 0, place.top + 0.05, 0, place.group);
      place.ring.rotation.x = -Math.PI / 2;
      place.holder = group(0, place.top - 0.03, 0, place.group);
      places.push(place);
      points.push(new THREE.Vector3(x, place.top - 0.03 + MID, z));
    }
    if (!S.grid) {
      // the string, from post to post through every bead
      points.unshift(new THREE.Vector3(-half - T, points[0].y, 0));
      points.push(new THREE.Vector3(half + T, points[0].y, 0));
      curve = new THREE.CatmullRomCurve3(points);
      add(new THREE.TubeGeometry(curve, S.n * 8, 0.05, 6), L.string, 0, 0, 0, root);
      [-1, 1].forEach(function (k) { add(new THREE.CylinderGeometry(0.14, 0.17, 1.2, 14), L.wood, k * (half + T), 0.3, 0, root); });
    }
    return { group: root, places: places, grid: !!S.grid, fresh: true, box: box, buddyAt: buddyAt, buddyTurn: buddyTurn };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, wonAt = 0, thumbs = {};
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
    scene.add(buddy.root);
    var made = { renderer: renderer, scene: scene, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 500), buddy: buddy,
      parts: makeParts(), ray: new THREE.Raycaster(), width: 0, height: 0, start: performance.now() };
    wireTaps(renderer.domElement);
    return made;
  }

  // Small pictures of the beads for the tray, drawn once with the same renderer.
  function makeThumbs() {
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 50);
    lights(scene);
    camera.position.set(1.0, 2.0, 2.9);
    camera.lookAt(0, MID - 0.05, 0);
    stage.renderer.setSize(96, 96, false);
    ['o', 'c', 't'].forEach(function (shape) {
      Object.keys(COLORS).forEach(function (color) {
        var bead = makeBead(color + shape, stage.parts);
        scene.add(bead);
        stage.renderer.render(scene, camera);
        thumbs[color + shape] = stage.renderer.domElement.toDataURL('image/png');
        scene.remove(bead);
      });
    });
    stage.width = 0; // back to the size of the page on the next frame
  }

  function wireTaps(canvas) {
    var down = null;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', function (e) {
      var tap = down && Math.abs(e.clientX - down.x) <= TAP_SLOP && Math.abs(e.clientY - down.y) <= TAP_SLOP;
      down = null;
      if (!tap || !layout || !onTap) return;
      var box = canvas.getBoundingClientRect(), hit, node;
      stage.ray.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2), stage.camera);
      hit = stage.ray.intersectObjects(layout.places.map(function (place) { return place.group; }), true)[0];
      for (node = hit && hit.object; node; node = node.parent) {
        if (node.userData.place !== undefined) return onTap(node.userData.place);
      }
    });
    canvas.addEventListener('pointercancel', function () { down = null; });
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var cam = stage.camera, b = layout.box, v = new THREE.Vector3(), i, lo = [1, 1], hi = [-1, -1];
    var cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    cam.aspect = stage.width / stage.height;
    cam.zoom = 1;
    cam.clearViewOffset();
    cam.position.set(cx, radius * Math.sin(ELEVATION), cz + radius * Math.cos(ELEVATION));
    cam.lookAt(cx, 0.3, cz);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (i = 0; i < 8; i++) {
      v.set(i & 1 ? b.x1 : b.x0, i & 2 ? 1.6 : -0.8, i & 4 ? b.z1 : b.z0).project(cam);
      lo = [Math.min(lo[0], v.x), Math.min(lo[1], v.y)];
      hi = [Math.max(hi[0], v.x), Math.max(hi[1], v.y)];
    }
    // fill the canvas: the wider of the two decides
    cam.zoom = 1.94 / Math.max(hi[0] - lo[0], hi[1] - lo[1]);
    cam.setViewOffset(stage.width, stage.height, cam.zoom * (lo[0] + hi[0]) / 4 * stage.width,
      -cam.zoom * (lo[1] + hi[1]) / 4 * stage.height, stage.width, stage.height);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var canvas = stage.renderer.domElement, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !layout || !state) return; // the bead screen is not showing
    if (w !== stage.width || h !== stage.height) {
      stage.width = w; stage.height = h;
      stage.renderer.setSize(w, h, false);
      fitCamera();
    }
    var t = (now - stage.start) / 1000, dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    layout.places.forEach(function (place, i) {
      var q = place.bornAt ? Math.min(1, (now - place.bornAt) / POP_MS) : 1;
      place.holder.scale.setScalar(Math.max(0.01, 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2)));
      place.holder.rotation.z = state.bad[i] && !still ? Math.sin(t * 12) * 0.14 : 0;
      place.holder.position.y = place.top - 0.03 + (dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - place.wave))) * 0.5 * dance : 0);
      if (place.ring.visible) place.ring.scale.setScalar(still ? 1 : 1 + Math.sin(t * 5) * 0.06);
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
    if (layout) stage.scene.remove(layout.group);
    layout = makeLayout(shape, stage.parts);
    stage.scene.add(layout.group);
    stage.buddy.root.position.set(layout.buddyAt[0], -0.3, layout.buddyAt[1]);
    stage.buddy.root.rotation.y = layout.buddyTurn;
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    stage.width = 0; // fit the camera to this layout on the next frame
    map.innerHTML = '';
    map.appendChild(stage.renderer.domElement);
    return true;
  }

  function update(next) {
    var L = stage.parts, now = performance.now();
    state = next;
    layout.places.forEach(function (place, i) {
      var v = next.board[i];
      // on a string only the places to fill have a plate; in a box every place has a tile
      place.plate.visible = layout.grid || next.asked[i];
      place.plate.material = next.asked[i] ? L.open : L.given;
      place.disc.visible = !!next.bad[i];
      place.mark.visible = !v;
      place.ring.visible = next.sel === i;
      if (place.v === v) return;
      place.holder.clear();
      if (v) place.holder.add(makeBead(v, L));
      place.bornAt = layout.fresh ? 0 : now; // what is there at the start does not pop
      place.v = v;
    });
    layout.fresh = false;
  }

  function act(name) {
    action = { name: name, at: performance.now() };
    if (name === 'celebrate') wonAt = action.at;
  }
  function thumb(id) { return thumbs[id] || ''; }

  return { attach: attach, update: update, act: act, thumb: thumb };
})();
