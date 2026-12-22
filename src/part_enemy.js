  /* the lamps themselves are part of the body; these are their glows after dark */
  function frontGlows(g, x, y, f) { (x ? [-x, x] : [0]).forEach(function (sx) { var s = glowSprite(0xfff0c0, 1.7, 0); s.position.set(sx, y, -f - 0.15); g.add(s); nightGlows.push(s); }); }
  function blinkers(g, x, y, f, sc) { g.userData.blink = []; both(function (s) { both(function (t) { var b = glowSprite(0xffa21a, sc, 0); b.position.set(s * x, y, t * f); g.add(b); g.userData.blink.push(b); }); }); }
  var GROUNDED = { sedan: 1, civ: 1, taxi: 1, cbus: 1, dump: 1, buggy: 1, tractor: 1, bike: 1, boss: 1 };
  /* a vehicle built once per kind (1.7): every other one of its kind shares the geometry and wears a paint of its own */
  function cloneVeh(src, skin, body) {
    var g = src.clone(true), so = [], co = [], i;
    src.traverse(function (o) { so.push(o); }); g.traverse(function (o) { co.push(o); });
    for (i = 0; i < so.length; i++) {
      if (co[i].isMesh && co[i].material === skin) co[i].material = body;
      if (co[i].isSprite && so[i].material !== foeMarkMat) { co[i].material = co[i].material.clone(); [headGlows, nightGlows].forEach(function (l) { if (l.indexOf(so[i]) >= 0) l.push(co[i]); }); }
    }
    return { g: g, of: function (o) { return co[so.indexOf(o)]; } };
  }
  function foe(type, g, body, wheels) { if (GROUNDED[type]) groundShadow(g); return { g: g, type: type, cfg: TYPES[type], body: body, wheels: wheels, hp: 1, x0: 0, phase: 0, flash: 0, fireT: 1, ws: 0, t: 0 }; }
  /* traffic, taxis and armed sedans are real cars from the garage (graphics upgrade 3): a clone of one of the sedans, hatchbacks
     and crossovers of a road car's size, sharing its geometry, in a paint of its own. Road traffic is mostly white, black and grey */
  var TRAFFIC = null, TRAFFIC_PAINT = [0xdde1e4, 0xdde1e4, 0xc6cdd3, 0x24282f, 0x3b424c, 0x8b949d, 0x5f6a75, 0x34548a, 0xa63230, 0xc2ab85, 0x557052, 0x2f8294, 0xc98a34];
  function trafficModels() {
    if (!TRAFFIC && typeof CAR_ORDER !== 'undefined' && CAR_ORDER) TRAFFIC = CAR_ORDER.filter(function (k) { var c = CARS[k]; return c && c.g && c.skin && c.spec && c.spec.L >= 4.1 && c.spec.L <= 5.0 && c.spec.H <= 1.72 && c.spec.W <= 1.95 && k !== 'police'; });
    return TRAFFIC || [];
  }
  /* a red chevron floats over every vehicle that attacks, so it can be told from traffic at a glance (the cars now look alike) */
  var foeMarkMat = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    g.shadowColor = '#ff2a3a'; g.shadowBlur = 10; g.fillStyle = '#ff3b4a';
    g.beginPath(); g.moveTo(10, 14); g.lineTo(54, 14); g.lineTo(32, 46); g.closePath(); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#ffd0d4'; g.beginPath(); g.moveTo(22, 20); g.lineTo(42, 20); g.lineTo(32, 34); g.closePath(); g.fill();
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false });
  })();
  function foeMark(g, y) { var s = new T.Sprite(foeMarkMat); s.scale.set(0.9, 0.9, 1); s.position.set(0, y, 0); s.renderOrder = 5; g.add(s); g.userData.mark = s; return s; }
  var SIGNF = vfin(0xffd23e, 0.4, 0, 0.4, 4), ORG = vfin(0xf08a24, 0.36, 0.05, 0.7), SUIT = vfin(0x2b303a, 0.7, 0, 0.15), SKINF = vfin(0xe3b48c, 0.7, 0, 0.1), WOOD = vfin(0x9a7348, 0.85, 0, 0.1), STRAW = vfin(0xd9bd72, 0.9, 0, 0.05), HAZ = vfin(0xf2b81c, 0.45, 0, 0.4), ROCK = vfin(0x8f8576, 0.95, 0, 0);
  var RIM_BIKE = { rim: VF.rimD, spoke: VF.rimD, hub: VF.silver, n: 5, kind: 'solo', low: 1, seg: 20 };
  function kitFor(gc) { return new Kit(function (x, y, z, nx, ny) { return clamp(0.45 + (y - gc) * 0.9, 0.38, 1) * (ny < -0.2 ? 1 + ny * 0.5 : 1); }); }
  function trafficEnemy(type) {
    var key = pick(trafficModels()), src = CARS[key], hex = type === 'taxi' ? pick([0xe8862a, 0xdfe2e2]) : (type === 'sedan' ? pick(enemyReds) : pick(TRAFFIC_PAINT));
    var body = skinMat(hex), v = cloneVeh(src.g, src.skin, body), g = v.g, k, H = src.spec.H, L = src.spec.L, W = src.spec.W, q;
    for (k in src.mounts) src.mounts[k].forEach(function (m) { var cm = v.of(m); if (cm) while (cm.children.length) cm.remove(cm.children[0]); });   /* no player weapons on traffic */
    g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    if (type === 'sedan') {   /* the pursuer's roof launcher and push bar */
      foeMark(g, H + 1.25); q = kitFor(-1);
      q.rod(0.32, 0.28, 0.1, 16, VF.blk, 0, H + 0.03, -0.2, 'y'); q.ball(0.25, 0.19, 0.3, function (i, j) { return j < 4 ? VF.paint : (j === 4 ? VF.white : VF.paint); }, 0, H + 0.18, -0.2, { pow: 0.8, nu: 16 });
      both(function (s) { q.lathe([[0, 0], [0.055, 0], [0.055, 0.5], [0.075, 0.52, ORG], [0.075, 0.64, ORG], [0.045, 0.66], [0.04, 0.5]], 12, VF.rimD, s * 0.11, H + 0.2, 0.02, 'z'); });
      q.box(Math.min(1.7, W - 0.2), 0.15, 0.13, VF.blk, 0, 0.62, L / 2 + 0.09, { b: 0.05 }); q.box(Math.min(1.5, W - 0.35), 0.1, 0.11, VF.blk, 0, 0.42, L / 2 + 0.08, { b: 0.04 }); both(function (s) { q.box(0.11, 0.44, 0.13, VF.blk, s * 0.42, 0.55, L / 2 + 0.08, { b: 0.04 }); q.ball(0.075, 0.075, 0.05, ORG, s * 0.42, 0.72, L / 2 + 0.15, { nu: 12, nv: 7 }); });
      g.add(q.mesh(body));
    }
    if (type === 'taxi') {   /* the roof lamp, lit when free */
      q = kitFor(-1); q.box(0.58, 0.05, 0.28, VF.gloss, 0, H + 0.02, 0.05, { b: 0.02 }); q.box(0.5, 0.17, 0.22, SIGNF, 0, H + 0.12, 0.05, { b: 0.05, tw: 0.86, sky: 1 }); [-0.13, 0, 0.13].forEach(function (x) { both(function (s) { q.dot(flatS(x, H + 0.12, 0.05 + s * 0.112, s), 0, 0, 0.07, 0.07, PLK, 0.004); }); });
      g.add(q.mesh(body)); blinkers(g, W / 2, 0.85, L * 0.467, 1.5);
    }
    return foe(type, g, body, src.wheels.map(v.of));
  }
  /* the vehicles that are not in the garage. Each fills a kit (paint, rubber, glass and lamps in one draw), then its axles, then its glows */
  var FOE = {
    /* a sport bike: fairing, tank and tail in the paint, engine and exhaust, raked forks, and a rider bent over the tank */
    bike: function (g, k, body, wh) {
      axle(g, wh, body, 0.34, 0.085, 0.022, 0.74, RIM_BIKE); axle(g, wh, body, 0.35, 0.11, 0.028, -0.76, RIM_BIKE);
      k.box(0.3, 0.34, 0.5, VF.rimD, 0, 0.55, 0.02, { b: 0.07 }); k.box(0.34, 0.12, 0.3, VF.silver, 0, 0.6, 0.04, { b: 0.05 }); k.limb([0.16, 0.42, -0.05], [0.19, 0.64, -0.92], 0.05, 0.068, VF.chrome); k.limb([0.19, 0.625, -0.86], [0.192, 0.65, -0.98], 0.055, 0.05, VF.blk);
      k.ball(0.19, 0.16, 0.34, function (i, j) { return j === 5 ? VF.white : VF.paint; }, 0, 1.0, 0.2, { pow: 0.85 }); k.ball(0.235, 0.27, 0.38, function (i, j) { return j === 3 ? VF.white : (j < 2 ? VF.blk : VF.paint); }, 0, 0.84, 0.6, { pow: 0.85, nu: 18, nv: 10 }); k.ball(0.17, 0.17, 0.2, VF.glass, 0, 1.08, 0.62, { nu: 12 });
      k.ball(0.1, 0.07, 0.25, VF.paint, 0, 0.7, 0.78, { nu: 10, nv: 7 }); k.box(0.24, 0.07, 0.46, VF.blk, 0, 0.95, -0.26, { b: 0.03 }); k.ball(0.12, 0.09, 0.34, VF.paint, 0, 0.99, -0.64, { pow: 0.8, nu: 12 }); k.box(0.15, 0.05, 0.04, M.tail, 0, 1.0, -0.96, { b: 0.015, sky: 1 }); k.box(0.17, 0.12, 0.02, PLW, 0, 0.8, -0.98, { b: 0.006 });
      k.limb([-0.33, 1.08, 0.44], [0.33, 1.08, 0.44], 0.022, 0.022, VF.blk);
      k.limb([0, 1.04, -0.3], [0, 1.4, 0.06], 0.17, 0.185, VF.paint); k.ball(0.19, 0.1, 0.13, VF.white, 0, 1.43, 0.0, { nu: 12, nv: 7 });
      k.ball(0.175, 0.185, 0.2, function (i, j) { return j === 6 ? VF.white : VF.paint; }, 0, 1.62, 0.22, { nu: 18, nv: 11 }); k.ball(0.15, 0.08, 0.12, VF.glass, 0, 1.62, 0.33, { nu: 14, nv: 7 });
      both(function (s) {
        k.ball(0.06, 0.035, 0.03, M.head, s * 0.1, 0.9, 0.95, { nu: 10, nv: 5, sky: 1 }); k.limb([s * 0.11, 1.05, 0.5], [s * 0.1, 0.36, 0.75], 0.03, 0.026, VF.chrome); k.limb([s * 0.1, 0.46, -0.2], [s * 0.1, 0.36, -0.76], 0.035, 0.03, VF.silver);
        k.limb([s * 0.2, 1.4, 0.05], [s * 0.3, 1.2, 0.24], 0.07, 0.055, VF.paint); k.limb([s * 0.3, 1.2, 0.24], [s * 0.27, 1.1, 0.44], 0.055, 0.05, SUIT); k.limb([s * 0.12, 1.02, -0.26], [s * 0.21, 0.92, 0.18], 0.1, 0.08, SUIT); k.limb([s * 0.21, 0.92, 0.18], [s * 0.18, 0.54, -0.1], 0.075, 0.06, SUIT); k.ball(0.055, 0.05, 0.12, VF.blk, s * 0.18, 0.47, -0.05, { nu: 8, nv: 6 });
      });
      frontGlows(g, 0, 0.9, 0.95);
    },
    /* a quarry truck: cab-over, ribbed tub with a canopy over the cab, a load of stones, hazard boards on the tailgate */
    dump: function (g, k, body, wh) {
      var S = truckCab(k, 1.28, 1.74, 3.66, 0.62, 1.74, 2.76, [2.6, 0.74, 0.58], [[3.24, 2.1]]), F = onFace(k, S.F, true, 0.2, { h: 0 }), i;
      F(1.5, 0.36, 0, 1.36, M.dark); k.box(2.62, 0.36, 0.28, VF.silver, 0, 0.72, 3.62, { b: 0.08 }); k.box(1.2, 0.08, 0.3, HAZ, 0, 0.72, 3.64, { b: 0.02 }); plateOn(k, flatS(0, 1.06, 3.68, 1), 0, 0, false, 0.004);
      k.box(1.1, 0.4, 7.0, VF.blk, 0, 0.86, 0, { b: 0.05 });
      k.box(2.62, 1.3, 4.8, VF.paint, 0, 1.92, -1.0, { b: 0.08, tw: 1.05 }); k.box(2.88, 0.14, 5.0, VF.paint, 0, 2.6, -1.0, { b: 0.05, sh: 0.8 }); k.box(2.5, 0.02, 4.6, VF.under, 0, 2.675, -1.0, { b: 0.005 }); k.box(2.7, 0.1, 1.5, VF.paint, 0, 2.95, 2.1, { b: 0.04 }); k.box(2.7, 0.4, 0.12, VF.paint, 0, 2.8, 1.42, { b: 0.04 });
      for (i = 0; i < 9; i++) { var a = i * 2.4; k.ball(0.55 + 0.16 * Math.sin(a * 3), 0.42 + 0.1 * Math.cos(a), 0.55, ROCK, 0.72 * Math.sin(a * 1.7), 2.66, -1.0 + (i - 4) * 0.46, { nu: 8, nv: 6, pow: 0.75, sh: function (u, v) { return 0.8 + 0.3 * ((u * 7 + v * 3 + i) % 4) / 4; } }); }
      k.box(2.3, 0.2, 0.06, VF.blk, 0, 1.16, -3.42, { b: 0.02 }); for (i = 0; i < 6; i++) k.box(0.2, 0.17, 0.03, i % 2 ? HAZ : VF.white, -1.0 + i * 0.4, 1.16, -3.46, { b: 0.006 }); plateOn(k, flatS(0, 0.92, -3.52, -1), 0, 0, false, 0.004);
      k.box(1.5, 0.12, 0.08, VF.blk, 0, 0.92, -3.46, { b: 0.02 });
      both(function (s) {
        F(0.4, 0.22, s * 0.92, 1.14, M.gloss); F(0.32, 0.15, s * 0.92, 1.14, M.head, 0.07); truckMirror(k, s * 1.5, 2.16, 3.3, 0.46); k.seam(S.S(s), [[1.98, 0.74], [1.98, 2.62]], 0.014, VF.under, 0.003); k.plate(S.S(s), 2.16, 1.6, 0.2, 0.045, VF.chrome, 0.014, { r: 0.015 });
        for (i = 0; i < 6; i++) k.box(0.09, 1.16, 0.15, VF.paint, s * 1.34, 1.94, 1.2 - i * 0.88, { b: 0.035, sh: 0.86, rz: s * -0.045 });
        k.rod(0.27, 0.27, 1.1, 16, VF.silver, s * 0.95, 0.86, 0.75, 'z'); k.box(0.5, 0.4, 0.03, VF.blk, s * 0.92, 0.52, -3.36, { b: 0.01 }); k.box(0.62, 0.05, 2.6, VF.blk, s * 0.98, 1.24, -1.95, { b: 0.02 });
        k.box(0.42, 0.16, 0.05, VF.lens, s * 0.98, 0.92, -3.5, { b: 0.02 }); k.box(0.26, 0.11, 0.02, M.tail, s * 1.05, 0.92, -3.53, { b: 0.008, sky: 1 }); k.box(0.1, 0.11, 0.02, M.amber, s * 0.84, 0.92, -3.53, { b: 0.008, sky: 1 });
      });
      frontGlows(g, 0.92, 1.14, 3.65);
      axle(g, wh, body, 0.58, 0.42, 1.04, 2.6, RIM_TRUCK); axle(g, wh, body, 0.58, 0.27, 1.12, -1.3, RIM_TRUCK, 0.8); axle(g, wh, body, 0.58, 0.27, 1.12, -2.62, RIM_TRUCK, 0.8);
    },
    /* the boss: a tanker with slanted lamps, a toothed grille and two round launchers on the tank */
    boss: function (g, k, body, wh) {
      var S = truckCab(k, 1.48, 2.72, 4.74, 0.72, 2.0, 3.12, [3.6, 0.8, 0.62], [[4.26, 3.14]]), F = onFace(k, S.F, true, 0.2, { h: 0 }), i;
      F(1.7, 0.5, 0, 1.4, M.gloss); for (i = -3; i <= 3; i++) k.plate(S.F, i * 0.23, 1.4 + (i % 2 ? 0.07 : -0.07), 0.17, 0.3, VF.silver, 0.02, { r: 0.06 });
      k.box(3.1, 0.5, 0.34, VF.silver, 0, 0.86, 4.74, { b: 0.12 }); for (i = 0; i < 7; i++) k.box(0.17, 0.34, 0.03, i % 2 ? HAZ : VF.blk, -0.9 + i * 0.3, 0.86, 4.915, { b: 0.008, rz: 0.3 });
      k.box(1.3, 0.5, 9.0, VF.blk, 0, 0.98, -0.1, { b: 0.05 });
      k.lathe([[0, -3.5], [0.9, -3.46], [1.32, -3.3], [1.5, -3.0], [1.5, -2.7, VF.paint], [1.5, -2.2], [1.5, -0.25, VF.paint], [1.5, 0.25], [1.5, 2.2, VF.paint], [1.5, 2.7], [1.5, 3.0], [1.32, 3.3], [0.9, 3.46], [0, 3.5]], 28, VF.silver, 0, 2.72, -1.1, 'z');
      [-2.45, 0, 2.45].forEach(function (f) { k.lathe([[1.5, -0.32], [1.57, -0.3], [1.57, 0.3], [1.5, 0.32]], 28, VF.paint, 0, 2.72, -1.1 + f, 'z'); }); k.box(0.7, 0.08, 6.0, VF.blk, 0, 4.24, -1.1, { b: 0.03 });
      k.ball(1.5, 0.34, 0.55, VF.paint, 0, 3.2, 3.5, { pow: 0.6, nu: 18, nv: 9 });
      both(function (s) {
        k.plate(S.F, s * 1.02, 1.64, 0.62, 0.3, VF.gloss, 0.022, { rot: s * 0.26, r: 0.09 }); k.plate(S.F, s * 1.02, 1.63, 0.46, 0.17, M.head, 0.034, { rot: s * 0.26, r: 0.07 }); truckMirror(k, s * 1.72, 2.5, 4.35, 0.5); k.seam(S.S(s), [[3.0, 0.86], [3.0, 2.95]], 0.016, VF.under, 0.003);
        k.rod(0.44, 0.38, 0.16, 18, VF.blk, s * 0.95, 4.02, -3.3, 'y'); k.ball(0.42, 0.34, 0.44, function (i, j) { return j === 5 ? VF.white : VF.paint; }, s * 0.95, 4.24, -3.3, { pow: 0.85, nu: 18, nv: 11 }); k.lathe([[0, 0], [0.12, 0], [0.12, 0.9], [0.17, 0.93, ORG], [0.17, 1.14, ORG], [0.11, 1.17], [0.1, 0.9]], 14, VF.rimD, s * 0.95, 4.36, -3.6, 'z', { flip: true });
        k.box(0.5, 0.6, 1.9, VF.paint, s * 1.18, 0.98, 0.95, { b: 0.08 }); k.box(0.02, 0.4, 0.8, VF.skid, s * 1.44, 0.98, 1.4, { b: 0.006 }); k.box(0.02, 0.4, 0.8, VF.skid, s * 1.44, 0.98, 0.5, { b: 0.006 }); k.box(0.72, 0.06, 3.9, VF.blk, s * 1.16, 1.36, -2.9, { b: 0.025 });
        k.box(0.66, 0.26, 0.06, VF.lens, s * 1.08, 1.4, -4.7, { b: 0.03 }); k.box(0.42, 0.18, 0.02, M.tail, s * 1.16, 1.4, -4.74, { b: 0.01, sky: 1 }); k.box(0.12, 0.18, 0.02, M.amber, s * 0.84, 1.4, -4.74, { b: 0.01, sky: 1 }); k.box(0.62, 0.4, 0.03, VF.blk, s * 1.12, 0.66, -4.72, { b: 0.01 });
        var tg = glowSprite(0xff2a1a, 2.2, 0.7); tg.position.set(s * 1.1, 1.4, 4.8); g.add(tg);
      });
      k.box(2.9, 0.16, 0.14, VF.blk, 0, 1.16, -4.64, { b: 0.04 }); plateOn(k, flatS(0, 1.4, -4.7, -1), 0, 0, false, 0.004);
      axle(g, wh, body, 0.62, 0.46, 1.2, 3.6, RIM_TRUCK); [-1.6, -2.95, -4.1].forEach(function (f) { axle(g, wh, body, 0.62, 0.28, 1.28, f, RIM_TRUCK, 0.94); });
    },
    /* city bus: the shell of the garage's bus, shorter, with its route number in amber */
    cbus: function (g, k, body, wh) {
      var S = busBody(k, 10.4, 2.44, 0.34, 3.02, { posts: [4.05, 2.95, 1.35, -0.2, -1.75, -3.2, -4.45], arch: [[2.6, 0.58, 0.478], [-2.55, 0.58, 0.478]] }), F = onFace(k, S.F, true, 0.1, { h: 0 }), WH = vfin(0xe4e8e4, 0.4, 0.05, 0.8), no = pick(['143', '272', '605', '750']), LED = vfin(0xffb02e, 0.4, 0, 0, 2);
      k.box(1.7, 0.32, 0.06, VF.gloss, 0, 2.74, 5.08, { b: 0.02 }); led(k, flatS(0, 2.74, 5.115, 1), no, 0.2, LED); k.box(0.9, 0.3, 0.05, VF.gloss, 0, 2.66, -5.15, { b: 0.02 }); led(k, flatS(0, 2.66, -5.18, -1), no, 0.18, LED);
      k.ball(0.92, 0.22, 2.5, WH, 0, 3.06, 0.9, { pow: 0.3, nu: 22, nv: 8 }); k.ball(0.76, 0.2, 0.9, WH, 0, 3.05, -3.3, { pow: 0.35, nu: 18, nv: 8 });
      F(1.3, 0.13, 0, 0.56, M.gloss); plateOn(k, S.Fm, 0, 0.8, true, 0.012); plateOn(k, S.R, 0, 0.94, true, 0.012); k.plate(S.R, 0, 0.62, 1.5, 0.3, VF.blk, 0.008, { r: 0.05 }); k.seam(S.F, [[-0.9, 1.5], [-0.06, 1.55]], 0.03, VF.blk, 0.03); k.seam(S.F, [[0.06, 1.5], [0.9, 1.55]], 0.03, VF.blk, 0.03);
      [3.65, -0.98].forEach(function (f) { k.plate(S.S(1), f, 1.5, 1.2, 2.04, VF.gloss, 0.008, { r: 0.05, seg: 0.7 }); both(function (s) { k.plate(S.S(1), f + s * 0.28, 1.56, 0.48, 1.78, VF.glass, 0.014, { r: 0.05, seg: 0.6, sh: 1.5 }); }); });
      both(function (s) {
        F(0.36, 0.17, s * 0.9, 0.86, M.gloss); F(0.32, 0.14, s * 0.9, 0.86, M.head, 0.07); k.plate(S.R, s * 0.96, 1.02, 0.2, 0.5, VF.lens, 0.008, { r: 0.06 }); [1.16, 1.0, 0.86].forEach(function (y, i) { k.plate(S.R, s * 0.96, y, 0.13, 0.12, i === 2 ? M.amber : M.tail, 0.016, { r: 0.06, seg: 1 }); }); truckMirror(k, s * 1.36, 2.3, 5.0, 0.44);
      });
      frontGlows(g, 0.9, 0.86, 5.2); blinkers(g, 1.25, 1.0, 4.9, 2.0);
      axle(g, wh, body, 0.478, 0.27, 1.06, 2.6, RIM_TRUCK); axle(g, wh, body, 0.478, 0.27, 1.06, -2.55, RIM_TRUCK);
    },
    /* 경운기: a walking tractor pulling a cart, the slow vehicle of country roads */
    tractor: function (g, k, body, wh) {
      k.box(0.5, 0.2, 1.3, VF.rimD, 0, 0.52, 1.2, { b: 0.05 }); k.ball(0.33, 0.29, 0.56, function (i, j) { return j === 4 ? VF.white : VF.paint; }, 0, 0.86, 1.3, { pow: 0.5, nu: 18, nv: 10 }); k.rod(0.24, 0.24, 0.1, 18, VF.paint, 0.36, 0.76, 1.12, 'x'); k.rod(0.13, 0.13, 0.12, 14, VF.silver, 0.37, 0.76, 1.12, 'x');
      k.limb([0.2, 1.08, 1.02], [0.2, 1.42, 1.02], 0.04, 0.04, VF.rimD); k.limb([0.2, 1.42, 1.02], [0.24, 1.5, 0.92], 0.045, 0.045, VF.rimD); k.lathe([[0, -0.05], [0.12, -0.04], [0.14, 0.04], [0.11, 0.055, M.head], [0, 0.06, M.head]], 16, VF.chrome, 0, 0.9, 1.86, 'z');
      k.box(1.5, 0.1, 2.0, WOOD, 0, 0.75, -0.9, { b: 0.02 }); k.box(0.12, 0.1, 1.3, VF.rimD, 0, 0.62, 0.3, { b: 0.03 }); k.box(1.5, 0.12, 0.05, WOOD, 0, 0.92, -1.9, { b: 0.02 }); k.box(1.5, 0.12, 0.05, WOOD, 0, 1.1, -1.9, { b: 0.02, sh: 0.88 });
      both(function (s) {
        k.sweep([[s * 0.16, 0.82, 0.8], [s * 0.26, 1.02, 0.5], [s * 0.3, 1.12, 0.2], [s * 0.3, 1.13, -0.02]], 0.028, 0.028, VF.silver); k.limb([s * 0.3, 1.13, 0.04], [s * 0.3, 1.13, -0.1], 0.036, 0.036, VF.blk);
        [0.92, 1.1].forEach(function (y, i) { k.box(0.05, 0.12, 2.0, WOOD, s * 0.75, y, -0.9, { b: 0.02, sh: i ? 0.88 : 1 }); }); [0.05, -0.9, -1.85].forEach(function (f) { k.box(0.06, 0.5, 0.07, WOOD, s * 0.76, 0.94, f, { b: 0.015, sh: 0.75 }); }); k.box(0.12, 0.1, 0.04, M.tail, s * 0.6, 0.72, -1.93, { b: 0.015, sky: 1 });
        k.limb([s * 0.2, 1.42, -0.12], [s * 0.3, 1.24, 0.02], 0.065, 0.05, VF.white); k.limb([s * 0.3, 1.24, 0.02], [s * 0.3, 1.15, -0.02], 0.045, 0.045, SKINF); k.limb([s * 0.12, 0.98, -0.2], [s * 0.16, 1.0, 0.14], 0.09, 0.075, SUIT); k.limb([s * 0.16, 1.0, 0.14], [s * 0.16, 0.7, 0.2], 0.07, 0.055, SUIT);
      });
      k.limb([0, 1.02, -0.22], [0, 1.4, -0.14], 0.17, 0.16, VF.white); k.ball(0.14, 0.16, 0.15, SKINF, 0, 1.69, -0.12, { nu: 12, nv: 8 }); k.lathe([[0.31, 0], [0.33, 0.015], [0.17, 0.07], [0.13, 0.17], [0, 0.2]], 18, STRAW, 0, 1.74, -0.12, 'y'); k.lathe([[0.31, 0], [0, 0.03]], 18, STRAW, 0, 1.735, -0.12, 'y', { flip: true });
      [[-0.36, -1.0, 1], [0.36, -1.05, 0.9], [0, -1.5, 1.05], [0.05, -0.8, 0.95], [-0.42, -1.55, 0.92], [0.44, -1.55, 1]].forEach(function (a) { k.ball(0.34, 0.24, 0.3, STRAW, a[0], 0.96 + (a[0] ? 0 : 0.18), a[1], { pow: 0.6, nu: 12, nv: 7, sh: function (i, j) { return a[2] * (j % 2 ? 1 : 0.88); } }); });
      frontGlows(g, 0, 0.9, 1.85);
      axle(g, wh, body, 0.4, 0.2, 0.48, 1.3, RIM_STEEL); axle(g, wh, body, 0.36, 0.18, 0.86, -1.0, RIM_STEEL);
    },
    /* rocket buggy: tub nose, roll cage, a driver, fat rear tyres and a launcher box over the engine */
    buggy: function (g, k, body, wh) {
      k.box(1.1, 0.24, 2.5, VF.blk, 0, 0.46, 0, { b: 0.08 }); k.ball(0.56, 0.26, 0.72, function (i, j) { return j === 5 ? VF.white : VF.paint; }, 0, 0.72, 0.82, { pow: 0.6, nu: 18, nv: 10 }); k.box(1.16, 0.34, 1.3, VF.paint, 0, 0.72, -0.2, { b: 0.1 }); k.box(0.86, 0.03, 0.9, VF.blk, 0, 0.9, -0.12, { b: 0.01 });
      k.box(0.8, 0.4, 0.62, VF.rimD, 0, 0.78, -1.05, { b: 0.08 }); k.box(0.62, 0.14, 0.44, VF.silver, 0, 1.0, -1.05, { b: 0.05 }); k.limb([-0.5, 0.62, 1.52], [0.5, 0.62, 1.52], 0.045, 0.045, VF.silver);
      k.box(0.44, 0.5, 0.12, VF.blk, 0, 1.08, -0.42, { b: 0.05, rx: 0.15 }); k.limb([0, 0.92, -0.26], [0, 1.2, -0.2], 0.17, 0.16, SUIT); k.ball(0.18, 0.19, 0.2, function (i, j) { return j === 6 ? VF.white : VF.paint; }, 0, 1.42, -0.14, { nu: 16, nv: 10 }); k.ball(0.15, 0.08, 0.12, VF.glass, 0, 1.42, -0.03, { nu: 12, nv: 7 }); k.lathe([[0.15, -0.015], [0.18, 0], [0.15, 0.015]], 16, VF.blk, 0, 1.12, 0.24, 'z');
      k.sweep([[-0.5, 0.86, 0.46], [-0.5, 1.3, 0.34], [-0.44, 1.64, 0.14], [0, 1.68, 0.12], [0.44, 1.64, 0.14], [0.5, 1.3, 0.34], [0.5, 0.86, 0.46]], 0.04, 0.04, ORG, { seg: 7 }); k.sweep([[-0.5, 0.86, -0.7], [-0.5, 1.3, -0.62], [-0.44, 1.64, -0.56], [0, 1.68, -0.55], [0.44, 1.64, -0.56], [0.5, 1.3, -0.62], [0.5, 0.86, -0.7]], 0.04, 0.04, ORG, { seg: 7 });
      k.box(0.84, 0.36, 0.95, VF.white, 0, 1.92, -0.25, { b: 0.1 }); k.box(0.88, 0.1, 0.7, VF.paint, 0, 1.92, -0.25, { b: 0.04 }); both(function (s) { both(function (t) { k.rod(0.1, 0.1, 0.04, 14, VF.blk, s * 0.2, 1.92 + t * 0.085, 0.225, 'z'); k.ball(0.07, 0.07, 0.13, M.redTip, s * 0.2, 1.92 + t * 0.085, 0.24, { nu: 10, nv: 7 }); }); });
      both(function (s) {
        k.limb([s * 0.44, 1.64, 0.13], [s * 0.44, 1.64, -0.55], 0.036, 0.036, ORG); k.ball(0.1, 0.1, 0.06, VF.blk, s * 0.32, 0.8, 1.42, { nu: 12, nv: 7 }); k.ball(0.075, 0.075, 0.05, M.head, s * 0.32, 0.8, 1.45, { nu: 12, nv: 7, sky: 1 }); k.box(0.18, 0.09, 0.04, M.tail, s * 0.36, 0.94, -1.38, { b: 0.02, sky: 1 }); k.limb([s * 0.3, 0.5, 1.0], [s * 0.62, 0.36, 1.0], 0.04, 0.04, VF.silver); k.limb([s * 0.3, 0.56, -0.95], [s * 0.62, 0.46, -0.95], 0.05, 0.05, VF.silver); k.limb([s * 0.28, 0.8, -1.3], [s * 0.3, 1.02, -1.56], 0.05, 0.06, VF.chrome);
      });
      frontGlows(g, 0.32, 0.8, 1.45);
      axle(g, wh, body, 0.34, 0.24, 0.72, 1.0, RIM_STEEL); axle(g, wh, body, 0.44, 0.36, 0.76, -0.95, RIM_STEEL);
    },
    /* a diving drone: a plump dart with a red nose and two ducted fans; it hovers ahead, locks on, then dives */
    kami: function (d, k) {
      k.lathe([[0, -0.62], [0.1, -0.6], [0.15, -0.45], [0.23, -0.05], [0.245, 0.3], [0.22, 0.55, VF.white], [0.2, 0.62, M.redTip], [0.13, 0.85, M.redTip], [0, 0.98, M.redTip]], 18, VF.paint, 0, 0, 0, 'z'); k.ball(0.13, 0.1, 0.24, VF.glass, 0, 0.18, 0.22, { nu: 12 }); k.box(1.2, 0.07, 0.3, VF.paint, 0, 0, -0.1, { b: 0.03 });
      both(function (s) { k.lathe([[0.36, -0.07], [0.42, -0.06], [0.43, 0.06], [0.37, 0.08], [0.35, 0], [0.36, -0.07]], 22, VF.white, s * 0.86, 0.02, -0.1, 'y'); k.rod(0.06, 0.05, 0.14, 10, VF.rimD, s * 0.86, 0.02, -0.1, 'y'); k.box(0.7, 0.03, 0.05, VF.rimD, s * 0.86, -0.02, -0.1, { b: 0.01 }); k.box(0.36, 0.05, 0.2, VF.paint, s * 0.22, 0.03, -0.52, { b: 0.02, ry: s * 0.2 }); k.box(0.05, 0.3, 0.2, VF.paint, s * 0.26, 0.14, -0.54, { b: 0.02, rz: s * -0.3 }); disc(d, 0.35, s * 0.86, 0.09, 0.1); });
      var kg = glowSprite(0xff2a1a, 2.4, 0.9); kg.position.set(0, 0, 0.7); d.add(kg); return kg;
    },
    /* a quadcopter: rounded hull, four guarded rotors, one round eye */
    drone: function (d, k) {
      k.ball(0.46, 0.24, 0.52, function (i, j) { return j < 4 ? VF.blk : (j === 4 ? VF.white : VF.paint); }, 0, 0.04, 0, { pow: 0.7, nu: 20, nv: 11 }); k.ball(0.2, 0.1, 0.24, VF.glass, 0, 0.24, 0.06, { nu: 12 });
      k.ball(0.19, 0.19, 0.19, VF.white, 0, -0.18, 0.22, { nu: 16, nv: 10 }); k.ball(0.115, 0.115, 0.1, VF.gloss, 0, -0.2, 0.34, { nu: 14 }); k.ball(0.07, 0.07, 0.07, M.tail, 0, -0.2, 0.4, { nu: 12, sky: 1 });
      both(function (s) { both(function (t) {
        k.limb([s * 0.28, 0.02, t * 0.28], [s * 0.88, 0.04, t * 0.88], 0.07, 0.05, VF.white); k.rod(0.1, 0.085, 0.2, 12, VF.rimD, s * 0.88, 0.05, t * 0.88, 'y'); k.lathe([[0.6, -0.045], [0.645, -0.035], [0.65, 0.04], [0.61, 0.055], [0.595, 0], [0.6, -0.045]], 26, VF.paint, s * 0.88, 0.1, t * 0.88, 'y'); k.box(1.2, 0.025, 0.04, VF.rimD, s * 0.88, 0.05, t * 0.88, { b: 0.01, ry: s * t * 0.785 }); disc(d, 0.59, s * 0.88, 0.15, t * 0.88);
      }); k.limb([s * 0.26, -0.14, 0.3], [s * 0.26, -0.14, -0.34], 0.03, 0.03, VF.rimD); k.limb([s * 0.22, 0, 0], [s * 0.27, -0.14, 0], 0.03, 0.03, VF.rimD); });
      var eg = glowSprite(0xff3b1f, 1.8, 0.8); eg.position.set(0, -0.2, -0.4); d.add(eg);
    }
  };
  function disc(d, r, x, y, z) { var m = new T.Mesh(new T.CylinderGeometry(r, r, 0.02, 18), M.rotor); m.position.set(x, y, z); d.add(m); }
  function led(k, S, txt, h, mat) { var i, j, w = h * 0.55, t = h * 0.16, x, s; for (i = 0; i < txt.length; i++) { s = SEG7[+txt[i]]; x = (i - (txt.length - 1) / 2) * w * 1.5; [0, 3, 6].forEach(function (q, n) { if (s[q] === '1') k.dot(S, x, (1 - n) * h * 0.42, w, t, mat, 0.004); }); for (j = 0; j < 2; j++) { if (s[j + 1] === '1') k.dot(S, x + (j ? w : -w) * 0.42, h * 0.21, t, h * 0.42, mat, 0.004); if (s[j + 4] === '1') k.dot(S, x + (j ? w : -w) * 0.42, -h * 0.21, t, h * 0.42, mat, 0.004); } } }
  var FOE1 = {}, TRACTOR = [0xc5321f, 0x2f6fa5, 0x3f8a5a];
  function buildEnemy(type) {
    if (type === 'civ' || type === 'sedan' || type === 'taxi') return trafficEnemy(type);
    var hex = type === 'cbus' ? pick([0x2f6fc0, 0x3a9555]) : (type === 'tractor' ? pick(TRACTOR) : (type === 'boss' ? M.bossRed.color : pick(enemyReds))), body = skinMat(hex), one = FOE1[type], air = type === 'kami' || type === 'drone', g, k, wh = [], v, e;
    if (!one) {
      g = new T.Group(); k = kitFor(air ? -1 : (type === 'tractor' ? 0 : 0.3)); one = FOE1[type] = { g: g, skin: body, wh: wh };
      if (air) { var d = new T.Group(); d.position.y = 4.6; g.add(d); one.glow = FOE[type](d, k); d.add(k.mesh(body)); bake(d); one.hover = d; g.userData.hover = d; if (one.glow) g.userData.glow = one.glow; }
      else { FOE[type](g, k, body, wh); g.add(k.mesh(body)); if (type === 'bike' || type === 'buggy' || type === 'dump') foeMark(g, type === 'dump' ? 4.4 : (type === 'bike' ? 2.4 : 2.6)); }
      return (one.e = foe(type, g, body, wh));
    }
    var ud = one.g.userData, keep = Object.assign({}, ud); Object.keys(ud).forEach(function (n) { delete ud[n]; });   /* clone() would try to write the links out as JSON */
    v = cloneVeh(one.g, one.skin, body); g = v.g; Object.assign(ud, keep);
    if (keep.hover) g.userData.hover = v.of(keep.hover); if (keep.glow) g.userData.glow = v.of(keep.glow); if (keep.mark) g.userData.mark = v.of(keep.mark); if (keep.blink) g.userData.blink = keep.blink.map(v.of);
    g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); if (keep.hover) { g.userData.hover.rotation.set(0, 0, 0); g.userData.hover.position.y = 4.6; }
    e = foe(type, g, body, one.wh.map(v.of)); return e;
  }
  var enemies = [], epool = { bike: [], sedan: [], civ: [], dump: [], drone: [], boss: [], buggy: [], kami: [], cbus: [], taxi: [], tractor: [] };
  function spawnEnemy(type, x, z, ws) {
    var e = epool[type].pop();
    if (!e) { e = buildEnemy(type); scene.add(e.g); }
    e.hp = e.cfg.hp; e.x0 = x; e.phase = rnd(0, 6.28); e.flash = 0; e.fireT = rnd(0.6, 1.6); e.ws = ws; e.t = 0; e.wsBase = undefined; e.dodge = null; e.brake = false; e.avoidT = 0;
    e.dropT = rnd(1.2, 2.0); e.holdZ = -rnd(20, 30); e.life = 15; e.strikeT = 5; e.st = 0; e.aimT = 1.1; e.lockX = 0; e.diveT = 0; e.stopD = undefined; e.state = 0; e.blinkOn = false; e.dieNow = false; e.hunted = false; e.lcT = rnd(2, 5); e.laneGo = undefined; e.entered = false; e.hpMax = 0; e.chase = 0; e.swT = 0;
    if (e.g.userData.hover) { e.g.userData.hover.position.y = 4.6; e.g.userData.hover.rotation.set(0, 0, 0); }
    e.body.emissive.setScalar(0);
    e.g.position.set(x, 0, z); e.g.rotation.set(0, ws < 0 ? Math.PI : 0, 0); e.g.visible = true;
    enemies.push(e);
    return e;
  }
  function releaseEnemy(i) { var e = enemies[i]; e.g.visible = false; epool[e.type].push(e); enemies.splice(i, 1); }

