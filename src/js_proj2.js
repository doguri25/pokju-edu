  /* ---------- projectiles: one pooled bullet mesh, five kinds ---------- */
  var bullets = [], bpool = [], bulletGeo = new T.BoxGeometry(0.14, 0.14, 1.7);
  function bkind(o) { o.mat = new T.MeshBasicMaterial({ color: o.color, fog: false }); o.glowCol = C(o.glow); return o; }
  var BK = {
    bullet: bkind({ speed: 95, dmg: 1, minZ: -48, color: 0xfff3b8, glow: 0xffb53d, sx: 1, sz: 1 }),
    shell: bkind({ speed: 95, dmg: 5, pierce: true, minZ: -48, color: 0xfff3b8, glow: 0xffb53d, sx: 2.4, sz: 1.3 }),
    pellet: bkind({ speed: 95, dmg: 1, minZ: -34, color: 0xfff3b8, glow: 0xffb53d, sx: 1, sz: 0.6 }),
    laser: bkind({ speed: 170, dmg: 1.6, pierce: true, minZ: -72, color: 0xe2fcff, glow: 0x35d8ff, sx: 0.9, sz: 2.6 }),
    water: bkind({ speed: 60, dmg: 1, pierce: true, push: 2.2, minZ: -30, color: 0xd6eeff, glow: 0x2f8fe0, sx: 2.8, sz: 0.8 })
  };
  function droneInLine(x) {
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.cfg.air && Math.abs(e.g.position.x - x) < 1.4 && e.g.position.z < -6 && e.g.position.z > -46) return e;
    }
    return null;
  }
  /* aim help (learning edition 1.3): a shot drifts toward the nearest hostile in a narrow cone ahead, so the guns actually reach the
     cars that attack, not only the ones dead ahead in the same lane */
  function aimVx(x, z, speed) {
    var best = null, bd = 1e9, i, e, dx, dz;
    if (quiz.b && quiz.phase === 'ask') return 0;   /* shooting answer balloons: the shot goes where the car points */
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i]; if (e.cfg.civ || e.cfg.air) continue;
      dz = z - e.g.position.z; dx = e.g.position.x - x;
      if (dz < 4 || dz > 70 || Math.abs(dx) > 1.5 + dz * 0.15) continue;
      if (dz + Math.abs(dx) * 4 < bd) { bd = dz + Math.abs(dx) * 4; best = e; }
    }
    if (!best) return 0;
    dz = z - best.g.position.z; dx = best.g.position.x - x;
    return clamp(dx / dz * speed, -speed * 0.2, speed * 0.2);
  }
  function newBullet(mat) { var b = { m: new T.Mesh(bulletGeo, mat), hits: [] }; b.g = glowSprite(0xffb53d, 1.5, 0.9); b.g.scale.set(1.1, 2.6, 1); b.m.add(b.g); scene.add(b.m); return b; }
  function fireBullet(x, y, z, kind, vx, mul) {
    var b = bpool.pop(), K = BK[kind];
    if (!vx && kind !== 'shell' && !droneInLine(x)) vx = aimVx(x, z, K.speed);   /* a drone overhead in the lane comes first: the shot climbs to it */
    if (!b) b = newBullet(K.mat);
    b.m.material = K.mat; b.g.material.color.copy(K.glowCol);
    b.m.visible = !cockpit.visible || z < camera.position.z - 5; b.m.position.set(x, y, z); b.hits.length = 0;
    b.K = K; b.dmg = K.dmg * (mul || 1); b.vx = vx || 0;
    b.m.scale.set(K.sx, K.sx, K.sz);
    b.m.rotation.y = b.vx ? -Math.atan2(b.vx, K.speed) : 0;
    var dr = b.vx ? null : droneInLine(x);
    b.vy = dr ? (4.5 - y) / ((z - dr.g.position.z) / K.speed) : 0;
    bullets.push(b);
  }
  function updBullets(dt) {
    var i, k, e, p, b;
    for (i = bullets.length - 1; i >= 0; i--) {
      b = bullets[i]; p = b.m.position;
      var z0 = p.z;
      p.z -= b.K.speed * dt; p.x += b.vx * dt;
      b.m.visible = !cockpit.visible || p.z < camera.position.z - 5;   /* from the driver's seat a roof gun's tracer passed as a slab over the bonnet */
      if (b.vy > 0) p.y = Math.min(4.7, p.y + b.vy * dt); else if (p.y > 1.15) p.y -= 7 * dt;
      var gone = p.z < b.K.minZ || Math.abs(p.x) > 11; b.z0 = z0;
      if (!gone && crate.active && b.hits.indexOf(crate) < 0 && Math.abs(p.x - crate.g.position.x) < 1.0 && p.z < crate.g.position.z + 1.6 && z0 > crate.g.position.z - 1.6 && p.y < 3) {
        b.hits.push(crate); crateHit(b.dmg); if (!b.K.pierce) gone = true;
      }
      if (!gone && quizShot(p, b) && !b.K.pierce) gone = true;
      for (k = enemies.length - 1; k >= 0 && !gone; k--) {
        e = enemies[k];
        if (e.cfg.civ) {   /* traffic is not a target, but it is solid: a shot that meets a car stops there with a spark instead of passing through */
          if (!b.K.pierce && p.y < 2.2 && Math.abs(p.x - e.g.position.x) < e.cfg.hw && p.z < e.g.position.z + e.cfg.hl && z0 > e.g.position.z - e.cfg.hl) { sparks(p.x, p.y, e.g.position.z + e.cfg.hl, 3, 5, veff * 0.6); gone = true; }
          continue;
        }
        if (e.cfg.air ? p.y < 3.2 : p.y > 3.4) continue;
        if (b.hits.indexOf(e) >= 0) continue;
        var ez = e.g.position.z, reach = e.cfg.hl + 0.9;
        if (Math.abs(p.x - e.g.position.x) < e.cfg.hw + 0.12 && p.z < ez + reach && z0 > ez - reach) {   /* swept: the stretch flown this frame overlaps the target */
          b.hits.push(e);
          if (b.K.push && !e.cfg.air && !e.cfg.boss) e.g.position.z -= b.K.push;
          hitEnemy(k, b.dmg, p.x, p.y, p.z); if (!b.K.pierce) gone = true;
        }
      }
      if (gone) { b.m.visible = false; bpool.push(b); bullets.splice(i, 1); }
    }
  }
  function crateHit(d) {
    crate.dmg += d;
    if (crate.dmg >= 6) {
      setCrateItem((crate.item + 1) % ITEMS.length); sfx('cycle');
      spawnP('glow', crate.g.position.x, 1.3, crate.g.position.z, 0, 0, 0, 0.2, 2, 5, ITEMS[crate.item].col, 0.9, 0);
    }
  }
  var ebullets = [], ebpool = [], ebGeo = new T.SphereGeometry(0.26, 8, 6), ebMat = new T.MeshBasicMaterial({ color: 0xff8a2a, fog: false });
  function newEBullet() { var b = { m: new T.Mesh(ebGeo, ebMat) }; b.m.add(glowSprite(0xff6a1a, 2.4, 0.9)); scene.add(b.m); return b; }
  function fireEnemyBullet(x, y, z, tx, tz, speed) {
    var b = ebpool.pop();
    if (!b) b = newEBullet();
    var dx = tx - x, dz2 = tz - z, d = Math.sqrt(dx * dx + dz2 * dz2) || 1;
    b.vx = dx / d * speed; b.vz = dz2 / d * speed; b.m.visible = true; b.m.position.set(x, y, z); ebullets.push(b);
    b.rocket = false; b.trail = 0; b.m.scale.setScalar(1);
    return b;
  }
  function clearEnemyBullets() { for (var i = 0; i < ebullets.length; i++) { ebullets[i].m.visible = false; ebpool.push(ebullets[i]); } ebullets.length = 0; }

  /* ---------- homing missiles ---------- */
  var missiles = [], mpool = [];
  function buildMissile() {
    var g = new T.Group();
    var m = gearMat(), k = new Kit(), i;   /* it flies nose first along +Z, so it is built backwards here */
    k.lathe([[0, -0.9], [0.06, -0.86, GF.r], [0.115, -0.7, GF.r], [0.13, -0.5], [0.13, -0.1, GF.r], [0.13, 0], [0.13, 0.36], [0.1, 0.46], [0.07, 0.47], [0, 0.4, VF.under]], 14, GF.w, 0, 0, 0, 'z', { flip: true, c: [0, 0, -0.2] });
    for (i = 0; i < 4; i++) k.box(i % 2 ? 0.04 : 0.46, i % 2 ? 0.46 : 0.04, 0.2, GF.r, 0, 0, 0.34, { b: 0.015 });
    g.add(k.mesh(m));
    var fl = glowSprite(0xffb03d, 2.4, 1); fl.position.z = -0.75; g.add(fl);
    scene.add(g);
    return { g: g, vel: new T.Vector3(), age: 0, trail: 0, target: null, dmg: 8 };
  }
  function fireMissile(x, y, z, side, mul) {
    var m = mpool.pop() || buildMissile();
    m.g.visible = true; m.g.position.set(x, y, z); m.vel.set(side * 7, 9, -14); m.age = 0; m.trail = 0; m.target = null; m.dmg = 8 * (mul || 1);
    missiles.push(m); mStat.fired++;
    for (var k = 0; k < 4; k++) spawnP('smoke', x, y, z + 0.6, rnd(-1.5, 1.5), rnd(0.5, 2), rnd(4, 10), 0.6, 0.7, 2.4, smokeColor(COL.smokeL), 0.6, 0.5);
    return m;
  }
  function pickTarget() {
    var best = null, bestV = -1e9;
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i], z = e.g.position.z;
      if (e.cfg.civ || z > -4 || z < -75) continue;
      var v = (e.cfg.air ? 300 : 0) + e.hp * 12 + z;
      for (var k = 0; k < missiles.length; k++) if (missiles[k].target === e) v -= 150;
      if (v > bestV) { bestV = v; best = e; }
    }
    return best;
  }
  /* squared distance from point q to the segment a→b: a fast projectile is tested along the whole path it flew this frame */
  function segD2(ax, ay, az, bx, by, bz, qx, qy, qz) {
    var dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz, t = l2 > 1e-9 ? ((qx - ax) * dx + (qy - ay) * dy + (qz - az) * dz) / l2 : 0;
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    var ex = ax + dx * t - qx, ey = ay + dy * t - qy, ez = az + dz * t - qz;
    return ex * ex + ey * ey + ez * ez;
  }
  var mPrev = new T.Vector3(), mStat = { fired: 0, hit: 0, ground: 0, lost: 0 };   /* mStat: for the test page */
  function updMissiles(dt) {
    var i, k, p, m;
    for (i = missiles.length - 1; i >= 0; i--) {
      m = missiles[i]; p = m.g.position; m.age += dt; mPrev.copy(p);
      if (!m.target || enemies.indexOf(m.target) < 0) m.target = m.age > 0.22 ? pickTarget() : null;
      var speed = Math.min(52, 22 + m.age * 60);
      if (m.target) v3.set(m.target.g.position.x, m.target.cfg.y, m.target.g.position.z).sub(p).normalize().multiplyScalar(speed);
      else v3.set(0, m.age > 0.22 ? -0.04 : 0.5, -1).normalize().multiplyScalar(speed);
      m.vel.lerp(v3, 1 - Math.exp(-dt * (m.age > 0.22 ? 7 : 1.5)));
      p.addScaledVector(m.vel, dt);
      m.g.lookAt(v3.copy(p).add(m.vel));
      m.trail -= dt;
      if (m.trail <= 0) { m.trail = 0.022; spawnP('smoke', p.x, p.y, p.z, rnd(-0.6, 0.6), rnd(0.2, 1), rnd(-1, 1), 0.75, 0.55, 1.9, smokeColor(COL.smokeL), 0.55, 0.45); }
      var boom = false;
      /* any hostile on the path flown this frame takes the hit, the target first: before, only the target was tested, and only where
         the missile ended up, so at 52 m/s on a slow frame it flew straight through */
      for (k = enemies.length - 1; k >= -1 && !boom; k--) {
        var e = k < 0 ? null : enemies[k];
        if (k < 0 || !e || e.cfg.civ) continue;
        var ep = e.g.position, rad = e.cfg.boss ? 3.8 : Math.max(e.cfg.hw, 0.9) + 0.8 + (e === m.target ? 0.4 : 0);
        if (Math.abs(ep.z - p.z) > 40) continue;
        if (segD2(mPrev.x, mPrev.y, mPrev.z, p.x, p.y, p.z, ep.x, e.cfg.y, ep.z) < rad * rad || segD2(mPrev.x, mPrev.y, mPrev.z, p.x, p.y, p.z, ep.x, e.cfg.y, ep.z + (e.cfg.hl - 0.5)) < rad * rad || segD2(mPrev.x, mPrev.y, mPrev.z, p.x, p.y, p.z, ep.x, e.cfg.y, ep.z - (e.cfg.hl - 0.5)) < rad * rad) {
          explode(p.x, p.y, p.z, 0.75, veff * 0.4, M.dark);
          hitEnemy(k, m.dmg, p.x, p.y, p.z); boom = true; mStat.hit++;
        }
      }
      if (!boom && p.y < 0.25) { explode(p.x, 0.4, p.z, 0.7, veff, M.dark); boom = true; mStat.ground++; }
      if (!boom && (m.age > 3.2 || p.z < -140)) mStat.lost++;
      if (boom || m.age > 3.2 || p.z < -140) { if (trackM === m) trackM = null; m.g.visible = false; mpool.push(m); missiles.splice(i, 1); }
    }
  }

  /* ---------- lightning bolts: a jagged flat ribbon between two points ---------- */
  var bolts = [], BOLT_N = 8;
  var boltMat = new T.MeshBasicMaterial({ color: C(0xbff4ff), blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
  for (var bo = 0; bo < 12; bo++) {
    var bg = new T.BufferGeometry();
    bg.setAttribute('position', new T.BufferAttribute(new Float32Array(BOLT_N * 2 * 3), 3));
    var idx = [];
    for (var q = 0; q < BOLT_N - 1; q++) idx.push(2 * q, 2 * q + 1, 2 * q + 2, 2 * q + 1, 2 * q + 3, 2 * q + 2);
    bg.setIndex(idx);
    var bm = new T.Mesh(bg, boltMat.clone()); bm.frustumCulled = false; bm.visible = false; scene.add(bm);
    bolts.push({ m: bm, life: 0 });
  }
  function zap(a, b) {
    for (var i = 0; i < bolts.length; i++) if (bolts[i].life <= 0) {
      var bolt = bolts[i], pos = bolt.m.geometry.attributes.position;
      var nx = -(b.z - a.z), nz = b.x - a.x, nl = Math.sqrt(nx * nx + nz * nz) || 1; nx /= nl; nz /= nl;
      for (var k = 0; k < BOLT_N; k++) {
        var t = k / (BOLT_N - 1), j = (k === 0 || k === BOLT_N - 1) ? 0 : rnd(-0.8, 0.8);
        var x = lerp(a.x, b.x, t) + nx * j, y = lerp(a.y, b.y, t) + (j ? rnd(-0.3, 0.3) : 0), z = lerp(a.z, b.z, t) + nz * j;
        pos.setXYZ(2 * k, x + nx * 0.17, y, z + nz * 0.17); pos.setXYZ(2 * k + 1, x - nx * 0.17, y, z - nz * 0.17);
      }
      pos.needsUpdate = true; bolt.life = 0.1; bolt.m.visible = true; bolt.m.material.opacity = 1;
      spawnP('glow', b.x, b.y, b.z, 0, 0, 0, 0.14, 2.6, 0.6, COL.cyan, 0.9, 0);
      return;
    }
  }

  /* ---------- mines: lobbed onto the road ahead, then fixed to the ground until something drives over them ---------- */
  var mines = [], minePool = [];
  function buildMine() {
    var g = new T.Group();
    var mt = gearMat(), k = new Kit(); mineShape(k, 0.46, 0, 0, 0); g.add(k.mesh(mt));
    var gl = glowSprite(0xff2a1a, 1.8, 0.8); gl.position.y = 0.4; g.add(gl);
    scene.add(g);
    return { g: g, gl: gl };
  }
  function throwMine(x, y, z, mul) {
    var m = minePool.pop() || buildMine();
    m.g.visible = true; m.g.position.set(x, y, z); m.vy = 8; m.vz = -(veff * 0.45 + 16); m.air = true; m.age = 0; m.dmg = 10 * (mul || 1);
    mines.push(m);
  }
  function updMines(dt) {
    var i, k, e, p, m;
    for (i = mines.length - 1; i >= 0; i--) {
      m = mines[i]; p = m.g.position; m.age += dt;
      if (m.air) {
        m.vy -= 26 * dt; p.y += m.vy * dt; p.z += m.vz * dt; m.g.rotation.x += 9 * dt;
        if (p.y <= 0) { p.y = 0; m.air = false; m.g.rotation.x = 0; }
      } else p.z += veff * dt;
      m.gl.material.opacity = 0.45 + 0.45 * Math.sin(m.age * 14);
      var boom = false;
      if (!m.air) for (k = 0; k < enemies.length; k++) {
        e = enemies[k];
        if (e.cfg.civ || e.cfg.air) continue;
        if (Math.abs(p.x - e.g.position.x) < e.cfg.hw + 0.5 && Math.abs(p.z - e.g.position.z) < e.cfg.hl + 0.6) { boom = true; break; }
      }
      if (boom) {
        explode(p.x, 0.5, p.z, 1.3, veff, M.dark);
        for (k = enemies.length - 1; k >= 0; k--) {
          e = enemies[k];
          if (e.cfg.civ || e.cfg.air) continue;
          var dx = e.g.position.x - p.x, dz = e.g.position.z - p.z;
          if (Math.abs(dx) < 4 + e.cfg.hw && Math.abs(dz) < 4 + e.cfg.hl) hitEnemy(k, m.dmg, e.g.position.x, e.cfg.y, e.g.position.z);
        }
      }
      if (boom || p.z > 14 || m.age > 9) { m.g.visible = false; minePool.push(m); mines.splice(i, 1); }
    }
  }

  /* ---------- bombs: ground-fixed markers used by bomber drones and air strikes ---------- */
  var bombs = [], bombPool = [];
  var markRingGeo = new T.RingGeometry(1.9, 2.25, 40); markRingGeo.rotateX(-Math.PI / 2);
  var markDiscGeo = new T.CircleGeometry(1.9, 32); markDiscGeo.rotateX(-Math.PI / 2);
  function makeBomb() {
    var g = new T.Group();
    var ring = new T.Mesh(markRingGeo, new T.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
    var disc = new T.Mesh(markDiscGeo, new T.MeshBasicMaterial({ color: 0xff3a22, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    ring.position.y = 0.07; disc.position.y = 0.06;
    var shell = new T.Group();
    var mt = gearMat(), k = new Kit(); k.lathe([[0, -0.72, GF.r], [0.14, -0.66, GF.r], [0.24, -0.46, GF.r], [0.27, -0.2], [0.25, 0.1, GF.y], [0.21, 0.22], [0.1, 0.42], [0, 0.44]], 16, GF.g, 0, 0, 0, 'y'); both(function (s) { k.box(0.44, 0.22, 0.04, GF.y, 0, 0.42, 0, { ry: s * 0.785, b: 0.015 }); }); shell.add(k.mesh(mt));
    g.add(ring); g.add(disc); g.add(shell); scene.add(g);
    return { g: g, disc: disc, ring: ring, shell: shell };
  }
  function dropBomb(x, z, fromY, T2, dmg) {
    var b = bombPool.pop() || makeBomb();
    b.t = 0; b.T = T2; b.fromY = fromY; b.dmg = dmg; b.fixed = false; b.R = 0; b.napalm = false; b.owner = null;
    b.g.position.set(x, 0, z); b.g.visible = true; b.g.scale.set(1, 1, 1); b.shell.visible = true; b.shell.position.y = fromY; b.disc.scale.set(0.01, 1, 0.01);
    bombs.push(b); if (fromY > 8 && live()) sfx('drop', 1, x - player.x, z);
    return b;
  }
  var plane = new T.Group();
  (function () {
    var mt = gearMat(), k = new Kit(), BD = vfin(0x7d8b99, 0.45, 0.2, 0.6);
    k.lathe([[0, -4.6], [0.3, -4.55, VF.under], [0.42, -4.4, GF.g], [0.62, -3.2], [0.72, -0.5], [0.7, 2.2], [0.5, 4.0, GF.r], [0.2, 5.2, GF.r], [0, 5.4, GF.r]], 18, BD, 0, 0.1, 0, 'z'); k.ball(0.42, 0.42, 1.1, VF.glass, 0, 0.62, 2.3, { nu: 14 });
    both(function (s) {   /* swept wings and tail planes, thick at the root */
      [[0.5, 1.6, -3.2, 6.2, -2.6, -3.8, 0.2, 0.16], [0.3, -3.1, -4.5, 2.4, -4.2, -4.9, 0.3, 0.1]].forEach(function (w) { k.grid(5, 9, function (i, j) { var t = i / 4, le = lerp(w[1], w[4], t), te = lerp(w[2], w[5], t), u = j / 8, v = u < 0.5 ? u * 2 : 2 - u * 2, th = w[7] * (1 - t * 0.6) * Math.sin(Math.min(1, v * 1.02) * 3.1416) * (u < 0.5 ? 1 : -1); return [s * lerp(w[0], w[3], t), w[6] + th, lerp(le, te, v)]; }, function (i) { return i === 3 ? GF.r : BD; }, { c: [s * 3, w[6], (w[1] + w[2]) / 2 - 1] }); });
      k.box(0.1, 1.3, 1.1, BD, s * 0.5, 1.0, -3.8, { b: 0.04, tl: 0.55, tf: -0.3, rz: s * -0.2 }); k.lathe([[0.18, -1.1], [0.24, -0.9], [0.24, 0.9], [0.16, 1.1], [0, 1.1, VF.under]], 14, GF.g, s * 0.75, -0.2, -0.4, 'z');
    });
    plane.add(k.mesh(mt));
    var pg = glowSprite(0xff7a2a, 3, 0.9); pg.position.set(0, 0.1, 4.8); plane.add(pg);
    plane.visible = false; scene.add(plane);
  })();
  /* the bomber's shadow runs along the road just ahead of the bombs */
  var planeShadow = (function () {
    var sh = new T.Shape(), pts = [[0, 5.4], [0.65, 4], [0.65, 1.6], [6.2, -2.6], [6.2, -3.8], [0.65, -3.2], [0.65, -4.5], [-0.65, -4.5], [-0.65, -3.2], [-6.2, -3.8], [-6.2, -2.6], [-0.65, 1.6], [-0.65, 4]];
    sh.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    var geo = new T.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
    var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));
    m.visible = false; m.renderOrder = 2; scene.add(m);
    return m;
  })();
