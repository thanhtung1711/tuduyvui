// What the 3D picture of every game needs: a canvas with lights and a camera, the camera fitted to
// the picture, taps and drags, small pictures for buttons, and the puppy that watches.
// Used by js/pup3d.js, garden3d.js, scale3d.js, mirror3d.js, bead3d.js, box3d.js, detective3d.js, pour3d.js,
// sort3d.js, tower3d.js, bridge3d.js and pipe3d.js (three.js r159).
//
// Stage3D.add(geometry, material, x, y, z, parent)  a mesh at a place
// Stage3D.group(x, y, z, parent)                    an empty group at a place
// Stage3D.make(fixedView)       a stage { renderer, scene, camera, ... }; throws where there is no WebGL.
//                               fixedView = the view cannot be turned (the cursor is not a hand)
// Stage3D.show(stage, map)      move the canvas into `map` with its two zoom buttons, back at the usual
//                               size, and fit the camera on the next frame
// Stage3D.showing(stage)        each frame: false = the canvas is not on the page. Follows its size;
//                               stage.refit turns true when the camera has to be fitted again
// Stage3D.fit(stage, eye, look, box)  look from `eye` at `look` ([x, y, z]), then zoom and centre so
//                               that `box` { x0, x1, y0, y1, z0, z1 } just fills the canvas
// Stage3D.wire(stage, on)       on.tap(event) for a tap, on.drag(pixels) while dragging sideways,
//                               on.slop = how far a finger may slip and still tap (pixels).
//                               While the picture is zoomed in, dragging slides it instead (no on.drag)
// Stage3D.pick(stage, event, objects, key)  userData[key] of the object under a tap, or undefined
// Stage3D.thumbs(stage, ids, make, eye, lookY)  { id: data URL } small pictures of make(id)
// Stage3D.buddy(stage)          put the watching puppy on the stage (stage.buddy)
// Stage3D.poseBuddy(stage, action, seconds, now)  play action { name, at } of the buddy; gives the
//                               action back while it lasts, then null
// Stage3D.pop(q)                size of a thing popping in, q from 0 to 1: a little too big, then settles
// Stage3D.still                 the child asked for less motion
var Stage3D = (function () {
  var ZOOMS = [1, 1.5, 2, 2.5]; // the steps of the zoom buttons; 1 = the whole picture fits
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

  function lights(scene) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2a8, 1.7));
    var sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(4, 8, 6);
    scene.add(sun);
  }

  function make(fixedView) {
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = fixedView ? 'pup3d still' : 'pup3d';
    var scene = new THREE.Scene();
    lights(scene);
    return { renderer: renderer, scene: scene, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 500), ray: new THREE.Raycaster(),
      width: 0, height: 0, refit: true, start: performance.now(), zoom: 0, panX: 0, panY: 0, tools: zoomTools() };
  }

  // Two round buttons in the corner of the map: bigger, smaller.
  function zoomTools() {
    var box = document.createElement('div');
    box.className = 'zoom-tools';
    box.innerHTML = '<button class="round" data-step="1" title="Phóng to">🔍<b>+</b></button>' +
      '<button class="round" data-step="-1" title="Thu nhỏ">🔍<b>−</b></button>';
    return box;
  }

  // stage.zoom is a step of ZOOMS. Zoomed in, a finger slides the picture; back at 0 it sits in the middle again.
  function setZoom(stage, step) {
    var canvas = stage.renderer.domElement, buttons = stage.tools.querySelectorAll('button');
    stage.zoom = Math.max(0, Math.min(ZOOMS.length - 1, step));
    if (!stage.zoom) stage.panX = stage.panY = 0;
    buttons[0].disabled = stage.zoom === ZOOMS.length - 1;
    buttons[1].disabled = !stage.zoom;
    canvas.classList.toggle('zoomed', stage.zoom > 0);
    // the line under the map says what a finger does now
    var hint = stage.tools.parentNode && stage.tools.parentNode.parentNode.querySelector('.map-hint');
    if (hint) {
      hint.dataset.usual = hint.dataset.usual || hint.textContent;
      hint.textContent = stage.zoom ? 'Kéo để xem chỗ khác · bấm 🔍− để xoay lại' : hint.dataset.usual;
    }
    stage.refit = true;
  }

  function show(stage, map) {
    stage.tools.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        if (window.Sound) Sound.play('click');
        setZoom(stage, stage.zoom + (+b.dataset.step));
      };
    });
    map.innerHTML = '';
    map.appendChild(stage.renderer.domElement);
    map.appendChild(stage.tools);
    setZoom(stage, 0); // every level starts with the whole picture
  }

  function showing(stage) {
    var canvas = stage.renderer.domElement, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    if (w !== stage.width || h !== stage.height) {
      stage.width = w; stage.height = h;
      stage.renderer.setSize(w, h, false);
      stage.refit = true;
    }
    return true;
  }

  function fit(stage, eye, look, box) {
    var cam = stage.camera, v = new THREE.Vector3(), i, lo = [1, 1], hi = [-1, -1];
    cam.aspect = stage.width / stage.height;
    cam.zoom = 1;
    cam.clearViewOffset();
    cam.position.set(eye[0], eye[1], eye[2]);
    cam.lookAt(look[0], look[1], look[2]);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (i = 0; i < 8; i++) {
      v.set(i & 1 ? box.x1 : box.x0, i & 2 ? box.y1 : box.y0, i & 4 ? box.z1 : box.z0).project(cam);
      lo = [Math.min(lo[0], v.x), Math.min(lo[1], v.y)];
      hi = [Math.max(hi[0], v.x), Math.max(hi[1], v.y)];
    }
    var k = ZOOMS[stage.zoom], maxX = (k - 1) * stage.width / 2, maxY = (k - 1) * stage.height / 2;
    cam.zoom = k * 1.94 / Math.max(hi[0] - lo[0], hi[1] - lo[1]);
    // the picture cannot be slid further than its edge
    stage.panX = Math.max(-maxX, Math.min(maxX, stage.panX));
    stage.panY = Math.max(-maxY, Math.min(maxY, stage.panY));
    cam.setViewOffset(stage.width, stage.height, cam.zoom * (lo[0] + hi[0]) / 4 * stage.width - stage.panX,
      -cam.zoom * (lo[1] + hi[1]) / 4 * stage.height - stage.panY, stage.width, stage.height);
    stage.refit = false;
  }

  function wire(stage, on) {
    var canvas = stage.renderer.domElement, down = null, slop = on.slop === undefined ? 10 : on.slop;
    canvas.addEventListener('pointerdown', function (e) {
      down = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY, moved: false };
      if (on.drag || stage.zoom) canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > slop || Math.abs(e.clientY - down.y) > slop) down.moved = true;
      if (down.moved && stage.zoom) { // zoomed in: the picture follows the finger
        stage.panX += e.clientX - down.last;
        stage.panY += e.clientY - down.lastY;
        stage.refit = true;
      } else if (down.moved && on.drag) on.drag(e.clientX - down.last);
      down.last = e.clientX;
      down.lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', function (e) {
      var tap = down && !down.moved;
      down = null;
      if (tap && on.tap) on.tap(e);
    });
    canvas.addEventListener('pointercancel', function () { down = null; });
  }

  function pick(stage, e, objects, key) {
    var box = stage.renderer.domElement.getBoundingClientRect(), hit, node;
    stage.ray.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2), stage.camera);
    hit = stage.ray.intersectObjects(objects, true)[0];
    for (node = hit && hit.object; node; node = node.parent) {
      if (node.userData[key] !== undefined) return node.userData[key];
    }
  }

  // Drawn once with the renderer of the stage, in a scene of their own.
  function thumbs(stage, ids, makeOne, eye, lookY) {
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 50), out = {};
    lights(scene);
    camera.position.set(eye[0], eye[1], eye[2]);
    camera.lookAt(0, lookY, 0);
    stage.renderer.setSize(96, 96, false);
    ids.forEach(function (id) {
      var thing = makeOne(id);
      scene.add(thing);
      stage.renderer.render(scene, camera);
      out[id] = stage.renderer.domElement.toDataURL('image/png');
      scene.remove(thing);
    });
    stage.width = 0; // back to the size of the page on the next frame
    return out;
  }

  function buddy(stage) {
    stage.buddy = Pup3D.build();
    stage.buddy.parts.arrow.visible = false;
    stage.scene.add(stage.buddy.root);
    return stage.buddy;
  }

  function poseBuddy(stage, action, seconds, now) {
    var name = '', p = 0;
    if (action) {
      p = (now - action.at) / (seconds[action.name] * 1000);
      if (p < 1) name = action.name; else action = null;
    }
    Pup3D.pose(stage.buddy, still && !name ? 0.5 : (now - stage.start) / 1000, name, name ? p : 0);
    return action;
  }

  function pop(q) {
    q = Math.max(0, Math.min(1, q)); // a frame may be stamped a little before the thing was put there
    return Math.max(0.01, 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2));
  }

  return { add: add, group: group, make: make, show: show, showing: showing, fit: fit, wire: wire, pick: pick,
    thumbs: thumbs, buddy: buddy, poseBuddy: poseBuddy, pop: pop, still: still };
})();
