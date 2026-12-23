// The detective puzzle drawn in 3D: a row of houses, the animals and fruits in front of them, and
// the puppy (with a detective cap) watching, all put together in code with three.js r159.
//
// Detective3D.attach(map, shape, onTap)  lay out shape { houses: 'rby', foods: true / false } and put
//                                        its canvas in `map`. onTap(house, part): part 0 = the house,
//                                        1 = the animal's place, 2 = the fruit's place.
//                                        false = this device cannot draw it (keep the flat picture)
// Detective3D.update(state)              { animal, food, sel } from js/detective.js
// Detective3D.act(name)                  the puppy: 'happy' | 'no' | 'celebrate'
//                                        ('celebrate' also makes the animals dance)
// Detective3D.thumb(id)                  small picture of a house, an animal or a fruit (data URL)
var Detective3D = (function () {
  var W = 2.3;                  // from one house to the next
  var HOUSE_Z = -1.6, ANIMAL_Z = 0.4, FOOD_Z = 1.8;
  var ELEVATION = 0.62;         // the camera looks straight on, so left and right stay where they are
  var TAP_SLOP = 10;
  var ACTIONS = { happy: 0.5, no: 0.8, celebrate: 2.2 }; // seconds
  var POP_MS = 300, DANCE_MS = 2600;
  var HOUSES = { r: 0xe5484d, b: 0x4a7dff, y: 0xffc933, g: 0x3fae5a };
  var COLOR = { grass: 0x8ccf5c, path: 0xe9cfa0, wood: 0x8a5a33, dark: 0x1f2a44, white: 0xfafafa, pink: 0xff8fa8,
    cat: 0xf59a3c, chick: 0xffd84d, beak: 0xff8a1f, comb: 0xe5484d, pig: 0xf7a8b8, snout: 0xe77f98,
    apple: 0xe5484d, leaf: 0x3fae5a, banana: 0xffd23f, grape: 0x8e5bd6, melon: 0xff5a5f, rind: 0x2f9e4f, cap: 0x9b6b3f };

  var add = Stage3D.add, group = Stage3D.group;
  function matt(color, rough) { return new THREE.MeshStandardMaterial({ color: color, roughness: rough || 0.7 }); }
  function ball(r) { return new THREE.SphereGeometry(r, 22, 16); }

  // A "?" to lie on an empty place.
  function questionMark() {
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.width = canvas.height = 96;
    g.font = '800 78px "Baloo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#c77a14';
    g.fillText('?', 48, 54);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false });
  }

  function makeParts() {
    var L = { what: questionMark(), orange: new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
      plate: new THREE.CylinderGeometry(0.66, 0.66, 0.1, 28), dish: new THREE.CylinderGeometry(0.5, 0.5, 0.1, 24),
      mark: new THREE.PlaneGeometry(0.8, 0.8), ring: new THREE.TorusGeometry(0.72, 0.08, 10, 32), smallRing: new THREE.TorusGeometry(0.56, 0.07, 10, 28) };
    Object.keys(COLOR).forEach(function (k) { L[k] = matt(COLOR[k], k === 'dark' ? 0.3 : 0.6); });
    Object.keys(HOUSES).forEach(function (k) {
      L['wall-' + k] = matt(HOUSES[k]);
      L['roof-' + k] = matt(new THREE.Color(HOUSES[k]).multiplyScalar(0.62).getHex());
    });
    return L;
  }

  // ---------- things: houses, animals, fruits ----------
  function makeHouse(id, L) {
    var g = new THREE.Group(), roof;
    add(new THREE.BoxGeometry(1.6, 1.3, 1.3), L['wall-' + id], 0, 0.65, 0, g);
    roof = add(new THREE.ConeGeometry(1.32, 0.95, 4), L['roof-' + id], 0, 1.77, 0, g);
    roof.rotation.y = Math.PI / 4;
    add(new THREE.BoxGeometry(0.48, 0.78, 0.08), L.wood, 0, 0.39, 0.65, g);
    add(ball(0.045), L.banana, 0.15, 0.4, 0.7, g);
    return g;
  }

  // Two eyes on a head at height y, z = how far forward.
  function eyes(g, L, y, z, gap) {
    [-1, 1].forEach(function (side) { add(ball(0.055), L.dark, side * gap, y, z, g).scale.z = 0.6; });
  }

  var ANIMALS = {
    cat: function (g, L) {
      add(ball(0.38), L.cat, 0, 0.4, 0, g).scale.set(1, 1.1, 0.9);
      add(ball(0.34), L.cat, 0, 0.98, 0.06, g);
      [-1, 1].forEach(function (side) {
        add(new THREE.ConeGeometry(0.14, 0.26, 12), L.cat, side * 0.21, 1.3, 0.04, g).rotation.z = -side * 0.25;
        add(ball(0.11), L.white, side * 0.16, 0.1, 0.28, g).scale.y = 0.7;
      });
      add(ball(0.13), L.white, 0, 0.9, 0.33, g).scale.set(1.3, 0.8, 0.7);
      add(ball(0.04), L.pink, 0, 0.95, 0.42, g);
      eyes(g, L, 1.06, 0.34, 0.14);
      add(new THREE.CapsuleGeometry(0.06, 0.45, 6, 10), L.cat, 0.36, 0.5, -0.2, g).rotation.z = -0.5;
    },
    rabbit: function (g, L) {
      add(ball(0.38), L.white, 0, 0.4, 0, g).scale.set(1, 1.1, 0.9);
      add(ball(0.33), L.white, 0, 0.96, 0.06, g);
      [-1, 1].forEach(function (side) {
        var ear = group(side * 0.14, 1.2, 0, g);
        ear.rotation.z = -side * 0.14;
        add(new THREE.CapsuleGeometry(0.085, 0.42, 6, 12), L.white, 0, 0.3, 0, ear);
        add(new THREE.CapsuleGeometry(0.045, 0.32, 6, 10), L.pink, 0, 0.3, 0.06, ear);
        add(ball(0.11), L.white, side * 0.16, 0.1, 0.28, g).scale.y = 0.7;
        add(ball(0.1), L.pink, side * 0.2, 0.88, 0.27, g).scale.set(1, 0.7, 0.4);
      });
      add(ball(0.045), L.pink, 0, 0.93, 0.38, g);
      eyes(g, L, 1.03, 0.33, 0.13);
      add(ball(0.13), L.white, 0, 0.3, -0.36, g);
    },
    chick: function (g, L) {
      add(ball(0.42), L.chick, 0, 0.48, 0, g);
      add(ball(0.3), L.chick, 0, 1.02, 0.06, g);
      add(new THREE.ConeGeometry(0.09, 0.22, 12), L.beak, 0, 0.98, 0.4, g).rotation.x = Math.PI / 2;
      [-0.1, 0, 0.1].forEach(function (z, i) { add(ball(i === 1 ? 0.09 : 0.07), L.comb, 0, 1.33 - Math.abs(z) * 0.5, z + 0.04, g); });
      eyes(g, L, 1.08, 0.31, 0.13);
      [-1, 1].forEach(function (side) {
        add(ball(0.22), L.chick, side * 0.4, 0.5, 0, g).scale.set(0.4, 0.85, 0.75);
        add(new THREE.BoxGeometry(0.14, 0.05, 0.22), L.beak, side * 0.15, 0.03, 0.2, g);
      });
    },
    pig: function (g, L) {
      add(ball(0.44), L.pig, 0, 0.44, 0, g);
      add(ball(0.36), L.pig, 0, 1.0, 0.06, g);
      add(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 18), L.snout, 0, 0.94, 0.4, g).rotation.x = Math.PI / 2;
      [-1, 1].forEach(function (side) {
        add(ball(0.03), L.dark, side * 0.05, 0.94, 0.465, g);
        add(new THREE.ConeGeometry(0.13, 0.2, 10), L.snout, side * 0.25, 1.3, 0.06, g).rotation.z = -side * 0.5;
        add(ball(0.11), L.snout, side * 0.18, 0.08, 0.3, g).scale.y = 0.6;
      });
      eyes(g, L, 1.1, 0.35, 0.15);
      add(new THREE.TorusGeometry(0.09, 0.03, 8, 14), L.snout, 0, 0.5, -0.45, g).rotation.y = Math.PI / 2;
    }
  };

  var FOODS = {
    apple: function (g, L) {
      add(ball(0.3), L.apple, 0, 0.3, 0, g).scale.y = 0.92;
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), L.wood, 0, 0.62, 0, g);
      add(ball(0.1), L.leaf, 0.1, 0.64, 0, g).scale.set(1, 0.3, 0.6);
    },
    banana: function (g, L) {
      var arc = 2.3;
      add(new THREE.TorusGeometry(0.34, 0.1, 10, 18, arc), L.banana, 0, 0.47, 0, g).rotation.z = Math.PI + (Math.PI - arc) / 2;
      [-1, 1].forEach(function (side) { add(ball(0.06), L.wood, side * 0.34 * Math.sin(arc / 2), 0.47 - 0.34 * Math.cos(arc / 2), 0, g); });
    },
    grape: function (g, L) {
      [[-0.18, 0.5, 0], [0, 0.5, 0.06], [0.18, 0.5, 0], [-0.09, 0.33, 0.05], [0.09, 0.33, 0.05], [0, 0.16, 0.03], [0, 0.42, -0.1]].forEach(function (p) {
        add(ball(0.12), L.grape, p[0], p[1], p[2], g);
      });
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), L.wood, 0, 0.67, 0, g);
      add(ball(0.11), L.leaf, 0.1, 0.66, 0, g).scale.set(1, 0.3, 0.7);
    },
    melon: function (g, L) {
      // half a disc standing up, cut side on top
      [[0.4, 0.22, L.melon], [0.46, 0.17, L.rind]].forEach(function (p) {
        add(new THREE.CylinderGeometry(p[0], p[0], p[1], 24, 1, false, -Math.PI / 2, Math.PI), p[2], 0, 0.48, 0, g).rotation.x = Math.PI / 2;
      });
      [[-0.18, 0.36], [0, 0.26], [0.18, 0.36], [-0.08, 0.4], [0.1, 0.42]].forEach(function (p) {
        add(ball(0.03), L.dark, p[0], p[1], 0.11, g);
      });
    }
  };

  function makeThing(id, L) {
    var g = new THREE.Group();
    if (HOUSES[id]) return makeHouse(id, L);
    (ANIMALS[id] || FOODS[id])(g, L);
    return g;
  }

  // ---------- layout: houses in a row, a place for the animal and one for the fruit in front ----------
  function makeLayout(S, L) {
    var root = new THREE.Group(), n = S.houses.length, half = (n - 1) * W / 2, front = S.foods ? FOOD_Z + 0.9 : ANIMAL_Z + 1.1;
    var houses = [], slots = [];
    add(new THREE.BoxGeometry(half * 2 + 6.2, 0.5, front + 3.2), L.grass, 1.1, -0.25, (front - 2.8) / 2, root);
    S.houses.split('').forEach(function (id, h) {
      var x = h * W - half, house = makeHouse(id, L);
      house.position.set(x, 0, HOUSE_Z);
      house.userData.slot = h * 3;
      root.add(house);
      houses.push(house);
      (S.foods ? ['animal', 'food'] : ['animal']).forEach(function (kind, k) {
        var slot = { kind: kind, house: h, v: null, bornAt: 0, wave: h * 0.5 + k * 0.25, group: group(x, 0, k ? FOOD_Z : ANIMAL_Z, root) };
        slot.group.userData.slot = h * 3 + k + 1;
        add(k ? L.dish : L.plate, L.path, 0, 0.05, 0, slot.group);
        slot.mark = add(L.mark, L.what, 0, 0.12, 0, slot.group);
        slot.mark.rotation.x = -Math.PI / 2;
        slot.ring = add(k ? L.smallRing : L.ring, L.orange, 0, 0.15, 0, slot.group);
        slot.ring.rotation.x = -Math.PI / 2;
        slot.holder = group(0, 0.1, 0, slot.group);
        slots.push(slot);
      });
    });
    return { group: root, slots: slots, targets: houses.concat(slots.map(function (slot) { return slot.group; })), fresh: true,
      box: { x0: -half - 1.3, x1: half + 3.3, z0: HOUSE_Z - 0.9, z1: front }, buddyAt: [half + 2.2, ANIMAL_Z + 0.2] };
  }

  // ---------- stage: one canvas, moved into each new map ----------
  var stage = null, failed = false, layout = null, state = null, onTap = null, action = null, wonAt = 0, thumbs = {};
  var still = Stage3D.still;

  function makeStage() {
    var made = Stage3D.make(true), head;
    made.parts = makeParts();
    head = Stage3D.buddy(made).parts.head;
    // detective cap: a round top and a peak over the eyes
    add(new THREE.SphereGeometry(0.47, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), made.parts.cap, 0, 0.27, 0, head).scale.y = 0.8;
    add(ball(0.3), made.parts.cap, 0, 0.3, 0.38, head).scale.set(1.1, 0.14, 0.9);
    add(ball(0.07), made.parts.cap, 0, 0.66, 0, head);
    Stage3D.wire(made, { slop: TAP_SLOP, tap: function (e) {
      var at = layout && onTap ? Stage3D.pick(made, e, layout.targets, 'slot') : undefined;
      if (at !== undefined) onTap(Math.floor(at / 3), at % 3);
    } });
    return made;
  }

  // Small pictures for the tray and the clues. Houses are made smaller to fit the same frame.
  function makeThumbs() {
    var sizes = [[Object.keys(HOUSES), 0.6, 0.65], [Object.keys(ANIMALS), 1, 0.7], [Object.keys(FOODS), 1.9, 0.65]]; // ids, size, height looked at
    sizes.forEach(function (pair) {
      var made = Stage3D.thumbs(stage, pair[0], function (id) {
        var thing = makeThing(id, stage.parts);
        thing.scale.setScalar(pair[1]);
        return thing;
      }, [0.9, 1.7, 3.0], pair[2]);
      pair[0].forEach(function (id) { thumbs[id] = made[id]; });
    });
  }

  // Zoom and centre the view so the whole picture just fills the canvas.
  function fitCamera() {
    var b = layout.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, radius = 2.4 * Math.max(b.x1 - b.x0, b.z1 - b.z0);
    Stage3D.fit(stage, [cx, radius * Math.sin(ELEVATION), cz + radius * Math.cos(ELEVATION)], [cx, 0.6, cz],
      { x0: b.x0, x1: b.x1, y0: -0.3, y1: 2.3, z0: b.z0, z1: b.z1 });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!Stage3D.showing(stage) || !layout || !state) return; // the detective screen is not showing
    if (stage.refit) fitCamera();
    var t = (now - stage.start) / 1000, dance = wonAt ? Math.max(0, 1 - (now - wonAt) / DANCE_MS) : 0;
    layout.slots.forEach(function (slot) {
      var q = slot.bornAt ? Math.min(1, (now - slot.bornAt) / POP_MS) : 1;
      slot.holder.scale.setScalar(Stage3D.pop(q));
      slot.holder.position.y = 0.1 + (dance ? Math.abs(Math.sin(Math.max(0, (now - wonAt) / 1000 * 6 - slot.wave))) * 0.45 * dance : 0);
      if (slot.ring.visible) slot.ring.scale.setScalar(still ? 1 : 1 + Math.sin(t * 5) * 0.05);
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
    stage.buddy.root.rotation.y = -0.5; // looks at the child, a little towards the houses
    onTap = tapped;
    state = null;
    action = null;
    wonAt = 0;
    Stage3D.show(stage, map);
    return true;
  }

  function update(next) {
    var L = stage.parts, now = performance.now();
    state = next;
    layout.slots.forEach(function (slot) {
      var v = next[slot.kind][slot.house];
      slot.mark.visible = !v;
      slot.ring.visible = next.sel === slot.house;
      if (slot.v === v) return;
      slot.holder.clear();
      if (v) slot.holder.add(makeThing(v, L));
      slot.bornAt = layout.fresh ? 0 : now; // what is there at the start does not pop
      slot.v = v;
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
