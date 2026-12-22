  /* ---------- world: the four lanes stay flat; shoulders and everything beside the road can drop away under an elevated deck ---------- */
  var H_DECK = 10, sections = [], genD = 0, roadIdx = 0, props = [], propPool = {};
  /* text drawn on a canvas (shop signs, road signs, the bus's destination): a canvas does not wait for a web font, and most of these are
     drawn while the page starts, before any font file has arrived, so they kept a thin system face for good (1.5). Each is drawn now and
     drawn again once the parts of the font its text needs are in */
  function canvasFont(font, text, draw, tx) {
    draw();
    try { if (document.fonts && document.fonts.load && !document.fonts.check(font, text)) document.fonts.load(font, text).then(function () { draw(); tx.needsUpdate = true; }, function () {}); } catch (e) {}
  }
  /* ---------- the model kit (graphics upgrade 6) ----------
     Everything beside the road is put together from coloured pieces into ONE mesh with ONE shared material: the colours live in the
     corners of the mesh (darker near the ground and underneath, lighter on top), so a whole tree, house or row of shops is one draw
     call. Pieces keep their own normals, so round things look round and boxes keep their edges */
  var TAU = Math.PI * 2, kM = new T.Matrix4(), kL = new T.Matrix4(), kN = new T.Matrix3(), kV = new T.Vector3(), kW = new T.Vector3(), kQ = new T.Quaternion(), kE = new T.Euler(), kP = new T.Vector3(), kS = new T.Vector3(), KO = {}, LIN = {};
  function lin(h) { if (h.length) return h; var c = LIN[h]; if (!c) { var q = C(h); c = LIN[h] = [q.r, q.g, q.b]; } return c; }   /* a hex colour as the shader wants it; kept */
  function mixC(a, b, t) { a = lin(a); b = lin(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function litC(a, k) { a = lin(a); return [a[0] * k, a[1] * k, a[2] * k]; }
  function sat(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function hash3(x, y, z) { var s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, y, z) {   /* smooth value noise, 0..1 */
    var a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = x - a, v = y - b, w = z - c; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    function e(i, j) { return lerp(hash3(a, b + i, c + j), hash3(a + 1, b + i, c + j), u); }
    return lerp(lerp(e(0, 0), e(1, 0), v), lerp(e(0, 1), e(1, 1), v), w);
  }
  var kitMat = vcMat('S/0.90/0.00/0/1/-');   /* the one matte, smooth-shaded material of the kit */
  function Kit(uv) { this.p = []; this.n = []; this.c = []; this.i = []; this.u = uv ? [] : null; this.m = new T.Matrix4(); }
  /* where the next pieces stand: the kit's own origin moved, turned and scaled */
  Kit.prototype.at = function (x, y, z, ry, s) { if (x === undefined) this.m.identity(); else this.m.compose(kP.set(x, y, z), kQ.setFromAxisAngle(kV.set(0, 1, 0), ry || 0), kS.set(s || 1, s || 1, s || 1)); return this; };
  Kit.prototype.v = function (x, y, z, nx, ny, nz, c, u, w) {   /* one corner, already in the kit's space */
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); if (this.u) { if (u === undefined) this.u.push(WHITE_UV[0], WHITE_UV[1]); else this.u.push(u, w); }
    return this.p.length / 3 - 1;
  };
  /* a ready geometry. col: one colour, [bottom, top], or null for the geometry's own colours. o: rx ry rz, s or sx sy sz, tint */
  Kit.prototype.add = function (g, x, y, z, col, o) {
    o = o || KO; var s = o.s || 1, P = g.attributes.position, N = g.attributes.normal, G = g.attributes.color, U = g.attributes.uv, I = g.index, base = this.p.length / 3, n = P.count, i, y0 = 1e9, y1 = -1e9, a, b, t = o.tint || 1, flip, k, c;
    kE.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); kL.compose(kP.set(x, y, z), kQ.setFromEuler(kE), kS.set(o.sx || s, o.sy || s, o.sz || s)); kM.multiplyMatrices(this.m, kL); kN.getNormalMatrix(kM); flip = kM.determinant() < 0;
    if (col !== null) { a = lin(col.length === 2 ? col[0] : col); b = lin(col.length === 2 ? col[1] : col); }
    for (i = 0; i < n; i++) { kV.fromBufferAttribute(P, i).applyMatrix4(kM); this.p.push(kV.x, kV.y, kV.z); if (kV.y < y0) y0 = kV.y; if (kV.y > y1) y1 = kV.y; kV.fromBufferAttribute(N, i).applyMatrix3(kN).normalize(); this.n.push(kV.x, kV.y, kV.z); }
    for (i = 0; i < n; i++) {
      if (col === null) this.c.push(G.getX(i) * t, G.getY(i) * t, G.getZ(i) * t);
      else { k = y1 > y0 ? (this.p[(base + i) * 3 + 1] - y0) / (y1 - y0) : 0; this.c.push((a[0] + (b[0] - a[0]) * k) * t, (a[1] + (b[1] - a[1]) * k) * t, (a[2] + (b[2] - a[2]) * k) * t); }
      if (this.u) { if (col === null && U) this.u.push(U.getX(i), U.getY(i)); else this.u.push(WHITE_UV[0], WHITE_UV[1]); }
    }
    c = I ? I.count : n;
    for (i = 0; i < c; i += 3) { a = I ? I.getX(i) : i; b = I ? I.getX(i + 1) : i + 1; k = I ? I.getX(i + 2) : i + 2; if (flip) this.i.push(base + a, base + k, base + b); else this.i.push(base + a, base + b, base + k); }
    return this;
  };
  var U_BOX = new T.BoxGeometry(1, 1, 1);
  /* a box standing on y (not centred on it) */
  Kit.prototype.box = function (w, h, d, x, y, z, col, o) { var q = o || KO; return this.add(U_BOX, x, y + h / 2, z, col, { sx: w, sy: h, sz: d, rx: q.rx, ry: q.ry, rz: q.rz, tint: q.tint }); };
  /* the same with softened edges: the bevels borrow the faces' normals, so they shade like a rounded edge */
  function chamfer(w, h, d, b) {
    var P = [], N = [], I = [], X = w / 2, Y = h / 2, Z = d / 2, id = {}, a, s, t, r, g;
    function vert(ax, sx, sy, sz) { var k = ax + '' + sx + sy + sz; if (id[k] === undefined) { id[k] = P.length / 3; P.push(sx * (X - (ax ? b : 0)), sy * (Y - (ax === 1 ? 0 : b)), sz * (Z - (ax === 2 ? 0 : b))); N.push(ax === 0 ? sx : 0, ax === 1 ? sy : 0, ax === 2 ? sz : 0); } return id[k]; }
    function face(q) {   /* wound to face outward */
      var A = q[0] * 3, B = q[1] * 3, D = q[2] * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[A], vy = P[D + 1] - P[A + 1], vz = P[D + 2] - P[A + 2];
      var o = (uy * vz - uz * vy) * (P[A] + P[B] + P[D]) + (uz * vx - ux * vz) * (P[A + 1] + P[B + 1] + P[D + 1]) + (ux * vy - uy * vx) * (P[A + 2] + P[B + 2] + P[D + 2]);
      if (o > 0) I.push(q[0], q[1], q[2]); else I.push(q[0], q[2], q[1]);
      if (q.length > 3) face([q[0], q[2], q[3]]);
    }
    for (a = 0; a < 3; a++) for (s = -1; s < 2; s += 2) {
      r = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (e) { return a === 0 ? vert(0, s, e[0], e[1]) : a === 1 ? vert(1, e[0], s, e[1]) : vert(2, e[0], e[1], s); }); face(r);
      for (t = -1; t < 2; t += 2) face(a === 0 ? [vert(0, s, t, -1), vert(0, s, t, 1), vert(1, s, t, 1), vert(1, s, t, -1)] : a === 1 ? [vert(1, -1, s, t), vert(1, 1, s, t), vert(2, 1, s, t), vert(2, -1, s, t)] : [vert(2, s, -1, t), vert(2, s, 1, t), vert(0, s, 1, t), vert(0, s, -1, t)]);
    }
    for (a = 0; a < 8; a++) { var qx = a & 1 ? 1 : -1, qy = a & 2 ? 1 : -1, qz = a & 4 ? 1 : -1; face([vert(0, qx, qy, qz), vert(1, qx, qy, qz), vert(2, qx, qy, qz)]); }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  Kit.prototype.cbox = function (w, h, d, b, x, y, z, col, o) { return this.add(chamfer(w, h, d, b), x, y + h / 2, z, col, o); };
  /* a turned shape: rings [radius, height, colour?] from the bottom up, hard edges between the rings unless soft; col may be [bottom, top]. Stands on y */
  Kit.prototype.lathe = function (rings, seg, x, y, z, col, o) {
    o = o || KO; var P = [], N = [], K = [], I = [], j, k, a, r, q, b, dr, dy, l, g, two = col && col.length === 2, h0 = rings[0][1], h1 = rings[rings.length - 1][1];
    function hue(q) { return q[2] !== undefined ? lin(q[2]) : two ? mixC(col[0], col[1], sat((q[1] - h0) / (h1 - h0))) : lin(col); }
    for (j = 0; j < rings.length - 1; j++) {
      r = rings[j]; q = rings[j + 1]; dr = q[0] - r[0]; dy = q[1] - r[1]; l = Math.sqrt(dr * dr + dy * dy) || 1; b = P.length / 3;
      var n0 = [dy / l, -dr / l], n1 = n0;
      if (o.soft) { if (j) { var e = rings[j - 1], er = r[0] - e[0], ey = r[1] - e[1], el = Math.sqrt(er * er + ey * ey) || 1; n0 = [n1[0] + ey / el, n1[1] - er / el]; } if (j < rings.length - 2) { var f = rings[j + 2], fr = f[0] - q[0], fy = f[1] - q[1], fl = Math.sqrt(fr * fr + fy * fy) || 1; n1 = [n1[0] + fy / fl, n1[1] - fr / fl]; } }
      var c0 = hue(r), c1 = hue(q);
      for (k = 0; k <= seg; k++) { a = (k % seg) / seg * TAU + (o.turn || 0); P.push(Math.cos(a) * r[0], r[1], Math.sin(a) * r[0], Math.cos(a) * q[0], q[1], Math.sin(a) * q[0]); N.push(Math.cos(a) * n0[0], n0[1], Math.sin(a) * n0[0], Math.cos(a) * n1[0], n1[1], Math.sin(a) * n1[0]); K.push(c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]); }
      for (k = 0; k < seg; k++) { a = b + k * 2; if (r[0] > 1e-4) I.push(a, a + 1, a + 2); if (q[0] > 1e-4) I.push(a + 1, a + 3, a + 2); }
    }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I);
    return this.add(g, x, y, z, null, o);
  };
  Kit.prototype.cyl = function (r0, r1, h, seg, x, y, z, col, o) { return this.lathe([[0, 0], [r0, 0], [r1, h], [0, h]], seg, x, y, z, col, o); };
  /* a rod between two points */
  Kit.prototype.rod = function (ax, ay, az, bx0, by, bz, r, col, seg) { return this.tube([[ax, ay, az, r], [bx0, by, bz, r]], seg || 5, col, col); };
  /* a tapering limb through points [x, y, z, radius] */
  Kit.prototype.tube = function (pts, seg, cA, cB, snow) {
    if (coarse) seg = Math.max(3, seg - 3); var n = pts.length, j, k, a, base = this.p.length / 3, p, q, dx, dy, dz, l, ux, uz, cs, sn, nx, ny, nz, c, A = lin(cA), B = lin(cB === undefined ? cA : cB); kN.getNormalMatrix(this.m);
    for (j = 0; j < n; j++) {
      p = pts[Math.max(0, j - 1)]; q = pts[Math.min(n - 1, j + 1)]; dx = q[0] - p[0]; dy = q[1] - p[1]; dz = q[2] - p[2]; l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= l; dy /= l; dz /= l;
      /* a frame across the limb: u = d × ref, w = u × d */
      if (Math.abs(dy) > 0.9) { ux = 1 - dx * dx; var uy = -dx * dy; uz = -dx * dz; } else { ux = -dz; uy = 0; uz = dx; }
      l = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux /= l; uy /= l; uz /= l;
      var wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux; p = pts[j]; c = p[4] ? lin(p[4]) : mixC(A, B, n > 1 ? j / (n - 1) : 0);
      for (k = 0; k <= seg; k++) {
        a = (k % seg) / seg * TAU; cs = Math.cos(a); sn = Math.sin(a); nx = ux * cs + wx * sn; ny = uy * cs + wy * sn; nz = uz * cs + wz * sn;
        kV.set(p[0] + nx * p[3], p[1] + ny * p[3], p[2] + nz * p[3]).applyMatrix4(this.m); kW.set(nx, ny, nz).applyMatrix3(kN).normalize();
        this.v(kV.x, kV.y, kV.z, kW.x, kW.y, kW.z, snow && ny > 0.55 ? SNOWC : c);
      }
    }
    for (j = 0; j < n - 1; j++) for (k = 0; k < seg; k++) { a = base + j * (seg + 1) + k; this.i.push(a, a + seg + 1, a + 1, a + 1, a + seg + 1, a + seg + 2); }
    return this;
  };
  /* a flat four-cornered piece a-b-c-d (anticlockwise seen from its front); uv: [u0, v0, u1, v1] with a at u0 v0; col one colour or [at a-b, at c-d] */
  Kit.prototype.quad = function (a, b, c, d, col, uv) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], q = [a, b, c, d], i, k = this.p.length / 3, two = col.length === 2, c0 = lin(two ? col[0] : col), c1 = lin(two ? col[1] : col);
    kW.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize(); kN.getNormalMatrix(this.m); kW.applyMatrix3(kN).normalize(); var nx = kW.x, ny = kW.y, nz = kW.z;
    for (i = 0; i < 4; i++) { kV.set(q[i][0], q[i][1], q[i][2]).applyMatrix4(this.m); this.v(kV.x, kV.y, kV.z, nx, ny, nz, i < 2 ? c0 : c1, uv ? uv[i === 0 || i === 3 ? 0 : 2] : undefined, uv ? uv[i < 2 ? 1 : 3] : undefined); }
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this;
  };
  Kit.prototype.geo = function () {
    var g = new T.BufferGeometry(), big = this.p.length / 3 > 65535; g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); if (this.u) g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setIndex(big ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  };
  Kit.prototype.mesh = function (mat, noShadow) { var m = new T.Mesh(this.geo(), mat || (this.u ? wallMat : kitMat)); m.castShadow = !noShadow; m.receiveShadow = true; m.userData.baseY = 0; m.userData.baked = true; return m; };
  /* an outline [x, y] (anticlockwise) drawn out along the road by `len`, centred on z; hard edges, or soft ones where o.soft */
  Kit.prototype.prism = function (pts, len, x, y, z, col, o) {
    o = o || KO; var P = [], N = [], I = [], n = pts.length, i, j, a, b, nx, ny, l, L = len / 2, nn = [], g, tri = T.ShapeUtils.triangulateShape(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), []);
    for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; nx = b[1] - a[1]; ny = a[0] - b[0]; l = Math.sqrt(nx * nx + ny * ny) || 1; nn.push([nx / l, ny / l]); }
    for (i = 0; i < n; i++) {
      a = pts[i]; b = pts[(i + 1) % n]; j = P.length / 3; var n0 = nn[i], n1 = nn[i]; if (o.soft) { var p0 = nn[(i + n - 1) % n], p1 = nn[(i + 1) % n]; if (p0[0] * n0[0] + p0[1] * n0[1] > 0.5) n0 = [n0[0] + p0[0], n0[1] + p0[1]]; if (p1[0] * n1[0] + p1[1] * n1[1] > 0.5) n1 = [n1[0] + p1[0], n1[1] + p1[1]]; }
      P.push(a[0], a[1], L, b[0], b[1], L, b[0], b[1], -L, a[0], a[1], -L); N.push(n0[0], n0[1], 0, n1[0], n1[1], 0, n1[0], n1[1], 0, n0[0], n0[1], 0); I.push(j, j + 2, j + 1, j, j + 3, j + 2);
    }
    if (!o.open) [1, -1].forEach(function (s) { j = P.length / 3; pts.forEach(function (p) { P.push(p[0], p[1], s * L); N.push(0, 0, s); }); tri.forEach(function (t) { if (s > 0) I.push(j + t[0], j + t[1], j + t[2]); else I.push(j + t[0], j + t[2], j + t[1]); }); });
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return this.add(g, x, y, z, col, o);
  };
  /* ---------- trees (graphics upgrade 6): Korean roadside species, each with its own habit ----------
     은행나무 (ginkgo, an upright pointed oval, gold), 느티나무 (zelkova, a vase of limbs under a broad umbrella), 단풍나무 (maple, a wide dome),
     벚나무 (cherry, low and spreading), 소나무 (red pine, a leaning trunk and flat cloud-like pads), 전나무 (fir, drooping tiers; bare or
     laden with snow), 버드나무 (willow), 감나무 (persimmon with its fruit) and a bare winter tree. A crown is the outer
     skin of a cluster of round puffs: no hidden faces, soft light across it, darker in the folds and underneath. A few shapes of each are
     made once and shared by every tree of that kind */
  var SNOWC = lin(0xf3f7fb), ICO = {};
  function ico(n) {   /* a unit ball of 20 (n + 1)² faces with shared corners */
    if (ICO[n]) return ICO[n];
    var g = new T.IcosahedronGeometry(1, n), a = g.attributes.position, seen = {}, v = [], id = [], i, k;
    for (i = 0; i < a.count; i++) { k = a.getX(i).toFixed(3) + ',' + a.getY(i).toFixed(3) + ',' + a.getZ(i).toFixed(3); if (seen[k] === undefined) { seen[k] = v.length / 3; v.push(a.getX(i), a.getY(i), a.getZ(i)); } id.push(seen[k]); }
    g.dispose(); return (ICO[n] = { v: v, i: id });
  }
  /* pf: puffs [x, y, z, r] round (0, 0, 0); s: [sx, sy, sz] stretches them; pal: [deep, mid, light, accent] */
  Kit.prototype.crown = function (x, y, z, s, pf, n, pal, o) {
    o = o || KO; if (coarse) n = Math.max(1, n - (n > 4 ? 3 : 2)); var S = ico(n), V = S.v, N = V.length / 3, base = this.p.length / 3, i, j, seed = o.seed || Math.random() * 99, y0 = 1e9, y1 = -1e9, self = this, D = lin(pal[0]), Mi = lin(pal[1]), L = lin(pal[2]), Ac = lin(pal[3] || pal[1]), pt = pf.map(function (q, k) { return hash3(k, seed, 1); }), out = {}, rag = o.rag === undefined ? 0.05 : o.rag;
    for (j = 0; j < pf.length; j++) { y0 = Math.min(y0, pf[j][1] - pf[j][3]); y1 = Math.max(y1, pf[j][1] + pf[j][3]); }
    function skin(dx, dy, dz) {   /* how far out the cluster reaches in this direction, and the light and colour there */
      var t = 0.12, t2 = 0, b = 0, q, dp, h, r;
      for (q = 0; q < pf.length; q++) { var f = pf[q]; dp = dx * f[0] + dy * f[1] + dz * f[2]; h = f[3] * f[3] - f[0] * f[0] - f[1] * f[1] - f[2] * f[2] + dp * dp; if (h < 0) continue; r = dp + Math.sqrt(h); if (r > t) { t2 = t; t = r; b = q; } else if (r > t2) t2 = r; }
      var e = pf[b], k = 1 + rag * (hash3(dx * 7 + seed, dy * 7, dz * 7) - 0.5) * 2, nx = (dx * t - e[0]) / e[3], ny = (dy * t - e[1]) / e[3], nz = (dz * t - e[2]) / e[3];
      nx = lerp(nx, dx, 0.35); ny = lerp(ny, dy, 0.35) + 0.12; nz = lerp(nz, dz, 0.35);
      var py = (dy * t - y0) / (y1 - y0), fold = sat((t - t2) / (0.45 * e[3])), lit = sat(0.62 * py + 0.3 * ny + 0.18) * (0.62 + 0.38 * fold), v = pt[b], c;
      c = lit < 0.5 ? mixC(D, Mi, lit * 2) : mixC(Mi, L, (lit - 0.5) * 2);
      if (v > 0.6) c = mixC(c, Ac, (v - 0.6) * (o.acc === undefined ? 0.9 : o.acc)); c = litC(c, 0.93 + 0.14 * v);
      if (o.snow && ny > 0.3) c = mixC(c, SNOWC, sat((ny - 0.3) * 4) * o.snow);
      out.x = dx * t * k; out.y = dy * t * k; out.z = dz * t * k; out.nx = nx; out.ny = ny; out.nz = nz; out.c = c; return out;
    }
    kN.getNormalMatrix(this.m);
    function put(q, px, py, pz) { kV.set(x + px * s[0], y + py * s[1], z + pz * s[2]).applyMatrix4(self.m); kW.set(q.nx / s[0], q.ny / s[1], q.nz / s[2]).applyMatrix3(kN).normalize(); return self.v(kV.x, kV.y, kV.z, kW.x, kW.y, kW.z, q.c); }
    for (i = 0; i < N; i++) { var q = skin(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]); put(q, q.x, q.y, q.z); }
    for (i = 0; i < S.i.length; i++) this.i.push(base + S.i[i]);
    return this;
  };
  /* n puffs spread evenly over a ball, on a radius `at`, each of radius r0..r1, with one big one in the middle */
  function puffs(n, at, r0, r1, core, shape) {
    var l = [[0, 0, 0, core || 0.62]], i, y, a = Math.random() * 6.28, w, k;
    for (i = 0; i < n; i++) { y = 1 - (i + 0.5) / n * 2; w = Math.sqrt(1 - y * y); a += 2.39996; k = shape ? shape(y) : 1; l.push([Math.cos(a) * w * at * k * rnd(0.88, 1.1), y * at * rnd(0.92, 1.06), Math.sin(a) * w * at * k * rnd(0.88, 1.1), rnd(r0, r1) * (0.55 + 0.45 * k)]); }
    return l;
  }
  var LEAF = {   /* [deep, mid, light, accent] */
    ginkgo: [0xb87c14, 0xf0b21c, 0xffdf58, 0xffc62e], zelkova: [0x2f5a2c, 0x5c9440, 0x9cc85a, 0x86a83c], zelkovaA: [0x7a4a1c, 0xb9762c, 0xe2a648, 0xc9602c], maple: [0x7c1c18, 0xc83a24, 0xf0703a, 0xe8902e], cherry: [0xc07a94, 0xeba6bc, 0xffdde6, 0xf7c2d2],
    green: [0x27562f, 0x4f8f3f, 0x8fc658, 0x74aa46], pine: [0x1c4030, 0x33684a, 0x5f9a62, 0x48804e], fir: [0x1c3d28, 0x2f6540, 0x5c9a5c, 0x3f7848], willow: [0x4a7030, 0x86a846, 0xc4d870, 0xa8c258], persimmon: [0x4a5a22, 0x86963a, 0xc0b850, 0xd08a34]
  };
  var BARKC = { brown: [0x4a3424, 0x6e5038], dark: [0x33261f, 0x52402f], red: [0x6e4030, 0xb87048], grey: [0x57504a, 0x857b70] };
  function trunk(k, bark, h, r, lx, lz) { k.tube([[0, -0.15, 0, r * 1.9], [0, 0.12, 0, r * 1.35], [lx * 0.2, h * 0.3, lz * 0.2, r], [lx * 0.6, h * 0.7, lz * 0.6, r * 0.82], [lx, h, lz, r * 0.7]], 7, BARKC[bark][0], BARKC[bark][1]); }
  /* drooping tiers: each a skirt with a scalloped hem, pale (or snowy) on its shoulders and dark where the tier above shades it */
  function firTiers(k, h0, H, R, n, seg, snow) {
    var i, j, a, base, P = LEAF.fir, D = lin(P[0]), Mi = lin(P[1]), L = lin(P[2]);
    for (i = 0; i < n; i++) {
      var u = i / n, top = h0 + (H - h0) * Math.min(1, (i + 1.55) / n), low = h0 + (H - h0) * u, r = R * Math.pow(1 - u, 0.85) * rnd(0.94, 1.05) + 0.12, tw = rnd(0, 6), hem = (top - low) * 0.16, white = snow * (0.75 + 0.25 * Math.random());
      base = k.p.length / 3; kN.getNormalMatrix(k.m);
      for (j = 0; j <= seg; j++) {
        a = (j % seg) / seg * TAU + tw; var tip = j % 2 ? 1 : 0.8, w = 0.9 + 0.2 * hash3((j % seg), i, H), cs = Math.cos(a), sn = Math.sin(a), rr1 = r * tip * w, sN = 0.42;
        [[0, top, 0.5, 0.9, 0], [rr1 * 0.55, lerp(top, low, 0.62), 0.7, 0.75, 1], [rr1, low - (j % 2 ? hem : -hem * 0.6), 0.95, sN, 2], [rr1 * 0.5, low + hem * 1.3, 0.3, -0.9, 3]].forEach(function (q) {
          kV.set(cs * q[0], q[1], sn * q[0]).applyMatrix4(k.m); kW.set(cs * q[2], q[3], sn * q[2]).applyMatrix3(kN).normalize();
          var c = q[4] === 0 ? D : q[4] === 1 ? mixC(Mi, L, 0.25 * (j % 2)) : q[4] === 2 ? mixC(Mi, L, 0.45 + 0.55 * (j % 2)) : litC(D, 0.7);
          if (snow && q[4] < 3) c = mixC(c, SNOWC, (q[4] === 0 ? 0.55 : q[4] === 1 ? 0.95 : (j % 2 ? 0.7 : 0.3)) * white);
          k.v(kV.x, kV.y, kV.z, kW.x, kW.y, kW.z, c);
        });
      }
      for (j = 0; j < seg; j++) for (var m = 0; m < 3; m++) { a = base + j * 4 + m; if (m) k.i.push(a, a + 4, a + 1); k.i.push(a + 1, a + 4, a + 5); }
    }
  }
  function limbs(k, bark, n, h, r, reach, rise, fn, snow) {   /* n limbs fanning out from the top of the trunk; fn(x, y, z, i) at each tip */
    for (var i = 0; i < n; i++) { var a = i / n * 6.283 + rnd(-0.35, 0.35), l = reach * rnd(0.85, 1.12), x = Math.cos(a) * l, z = Math.sin(a) * l, y = h + rise * rnd(0.88, 1.12); k.tube([[0, h - 0.35, 0, r], [x * 0.45, h + rise * 0.42, z * 0.45, r * 0.72], [x, y, z, r * 0.4]], 5, BARKC[bark][0], BARKC[bark][1], snow); if (fn) fn(x, y, z, i); }
  }
  function growTree(k, kind) {
    var i, h, a, L = LEAF[kind] || LEAF.green;
    if (kind === 'ginkgo') { h = rnd(2.0, 2.4); trunk(k, 'grey', h + 2.6, 0.2, rnd(-0.1, 0.1), rnd(-0.1, 0.1)); k.crown(0, h + 2.75, 0, [1.95, 3.1, 1.95], puffs(15, 0.62, 0.3, 0.42, 0.6, function (y) { return y > 0 ? 1 - 0.62 * y * y : 1 - 0.28 * y * y; }), 6, L); }
    else if (kind === 'zelkova' || kind === 'zelkovaA') { h = rnd(1.7, 2.0); trunk(k, 'grey', h, 0.27, 0, 0); limbs(k, 'grey', 5, h, 0.15, 1.7, 1.9); k.crown(0, h + 2.55, 0, [3.0, 1.75, 3.0], puffs(16, 0.66, 0.3, 0.42, 0.62), 5, L); }
    else if (kind === 'maple' || kind === 'green') { h = rnd(1.5, 1.8); trunk(k, 'brown', h, 0.22, 0, 0); limbs(k, 'brown', 4, h, 0.12, 1.1, 1.4); k.crown(0, h + 2.0, 0, [2.35, 1.95, 2.35], puffs(13, 0.64, 0.32, 0.46, 0.62), 5, L); }
    else if (kind === 'persimmon') { h = 1.5; trunk(k, 'dark', h, 0.2, 0, 0); limbs(k, 'dark', 4, h, 0.12, 1.1, 1.3); k.crown(0, h + 1.8, 0, [2.0, 1.6, 2.0], puffs(12, 0.62, 0.32, 0.46, 0.6), 4, L); for (i = 0; i < (coarse ? 0 : 22); i++) { a = rnd(0, 6.28); var pu = rnd(-0.5, 0.6), pw = Math.sqrt(1 - pu * pu); k.lathe([[0, -0.12], [0.13, -0.03], [0.12, 0.06], [0, 0.1]], 6, Math.cos(a) * pw * 1.86, h + 1.8 + pu * 1.5, Math.sin(a) * pw * 1.86, 0xff7a1e, { soft: 1 }); } }
    else if (kind === 'cherry') {
      h = 1.35; trunk(k, 'dark', h, 0.24, 0.1, 0);
      limbs(k, 'dark', 4, h, 0.15, 1.75, 1.35, function (x, y, z) { k.crown(x, y + 0.45, z, [1.55, 1.0, 1.55], puffs(8, 0.6, 0.36, 0.48, 0.6), 2, L); });
      k.crown(0, h + 2.45, 0, [1.9, 1.15, 1.9], puffs(10, 0.62, 0.34, 0.46, 0.6), 3, L);
    } else if (kind === 'willow') {
      h = 2.2; trunk(k, 'grey', h, 0.26, 0.2, 0); limbs(k, 'grey', 5, h, 0.13, 1.4, 1.3); k.crown(0, h + 1.7, 0, [2.3, 1.35, 2.3], puffs(12, 0.62, 0.32, 0.44, 0.62), 3, L);
      for (i = 0; i < 22; i++) {   /* hanging fronds */
        a = i / 22 * 6.283 + rnd(-0.1, 0.1); var fr = rnd(1.5, 2.5), fx = Math.cos(a) * fr, fz = Math.sin(a) * fr, fl = rnd(1.4, 2.7), fy = h + 1.7, w = 0.24, tx = -Math.sin(a) * w, tz = Math.cos(a) * w, c0 = mixC(L[1], L[2], Math.random()), c1 = mixC(L[0], L[1], 0.5);
        [1, -1].forEach(function (s) { k.quad([fx * 1.1 - s * tx * 0.5, fy - fl, fz * 1.1 - s * tz * 0.5], [fx * 1.1 + s * tx * 0.5, fy - fl, fz * 1.1 + s * tz * 0.5], [fx + s * tx * 1.6, fy, fz + s * tz * 1.6], [fx - s * tx * 1.6, fy, fz - s * tz * 1.6], [c1, c0]); });
      }
    } else if (kind === 'pine') {
      var lean = rnd(-0.9, 0.9); h = rnd(4.4, 5.6);
      k.tube([[0, -0.15, 0, 0.42], [0, 0.15, 0, 0.3], [lean * 0.55, h * 0.35, 0.1, 0.22], [lean * 0.65, h * 0.6, -0.12, 0.18], [lean * 1.25, h * 0.85, 0, 0.13], [lean * 1.35, h + 0.2, 0, 0.07]], 7, BARKC.red[0], BARKC.red[1]);
      for (i = 0; i < 6; i++) {
        var t = 0.5 + i * 0.1, py = h * t + 0.35, pa = i * 2.4 + rnd(-0.4, 0.4), pr = i === 5 ? 0 : rnd(1.0, 1.6) * (1.15 - i * 0.13), sx = lean * (0.6 + 0.75 * t), px = sx + Math.cos(pa) * pr, pz = Math.sin(pa) * pr, sz = (i === 5 ? 1.35 : rnd(1.15, 1.45)) * (1.12 - i * 0.05);
        if (pr) k.tube([[sx * 0.9, py - 0.55, 0, 0.09], [px * 0.7 + sx * 0.3, py - 0.2, pz * 0.7, 0.06], [px, py - 0.05, pz, 0.04]], 4, BARKC.red[0], BARKC.red[1]);
        k.crown(px, py + 0.1, pz, [sz, sz * 0.36, sz], puffs(8, 0.62, 0.34, 0.46, 0.6), 2, L, { rag: 0.1 });
      }
    } else if (kind === 'fir' || kind === 'firSnow') { h = rnd(6.4, 8.2); k.tube([[0, -0.15, 0, 0.3], [0, 0.2, 0, 0.2], [0, h * 0.5, 0, 0.12]], 6, BARKC.dark[0], BARKC.dark[1]); firTiers(k, 1.0, h, rnd(1.7, 2.0), coarse ? 5 : 7, coarse ? 10 : 14, kind === 'firSnow' ? 1 : 0); }
    else {   /* a bare winter tree; bareSnow has snow lying along its limbs */
      var sn = kind === 'bareSnow'; h = rnd(1.9, 2.3); trunk(k, 'dark', h, 0.2, 0.05, 0);
      limbs(k, 'dark', 5, h, 0.13, 1.5, 2.1, function (x, y, z) { for (var q = 0; q < 3; q++) { var b = Math.atan2(z, x) + rnd(-0.9, 0.9), l = rnd(0.7, 1.2), m = 0.55 + q * 0.22; k.tube([[x * m, h + (y - h) * m, z * m, 0.055], [x * m + Math.cos(b) * l * 0.6, h + (y - h) * m + l * 0.55, z * m + Math.sin(b) * l * 0.6, 0.035], [x * m + Math.cos(b) * l * 0.9, h + (y - h) * m + l * 1.15, z * m + Math.sin(b) * l * 0.9, 0.012]], 4, BARKC.dark[0], BARKC.dark[1], sn); } }, sn);
    }
  }
  /* loose leaves lying round the foot: small cards in the tree's own colours, part of the same mesh */
  function litter(k, L, n, r) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.28), q = Math.sqrt(Math.random()) * r, x = Math.cos(a) * q, z = Math.sin(a) * q, b = rnd(0, 6.28), s = rnd(0.07, 0.14), c = Math.cos(b) * s, d = Math.sin(b) * s; k.quad([x - c, 0.07, z - d], [x - d * 0.6, 0.07, z + c * 0.6], [x + c, 0.07, z + d], [x + d * 0.6, 0.07, z - c * 0.6], mixC(L[1], L[2], Math.random())); } }
  /* runs fn with its random numbers replayed from a seed, so that a thing can be built twice alike: in full, and coarser for the distance */
  function replay(seed, fn) { var keep = Math.random; Math.random = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; try { return fn(); } finally { Math.random = keep; } }
  var TREE_GEO = {}, TREE_VAR = 2, FALL = { ginkgo: 1, maple: 1, cherry: 1, zelkovaA: 1 }, coarse = false;
  function treeGeo(kind, v, far) {
    v = v === undefined ? (Math.random() * TREE_VAR) | 0 : v; var id = kind + v + (far ? 'f' : '');
    if (!TREE_GEO[id]) TREE_GEO[id] = replay(7919 + v * 5437 + kind.length * 311, function () { var k = new Kit(); coarse = !!far; growTree(k, kind); coarse = false; if (FALL[kind] && !far) litter(k, LEAF[kind], 34, 2.6); return k.geo(); });
    return TREE_GEO[id];
  }
  /* each place is one season with one or two kinds of tree and a rare accent: [kind, weight] */
  var TREE_MIX = { city: [['ginkgo', 1]], country: [['zelkova', 5], ['persimmon', 3]], highway: [['zelkova', 5], ['pine', 3]], offroad: [['fir', 6], ['pine', 2], ['green', 3]],
    mountain: [['pine', 5], ['maple', 4]], creek: [['willow', 3], ['green', 4], ['cherry', 1]], snow: [['firSnow', 6], ['bareSnow', 3]], coast: [['pine', 1]] };
  TREE_MIX.coastE = TREE_MIX.coast;
  function pickKind(mix) {
    var list = TREE_MIX[mix], sum = 0, i, r;
    for (i = 0; i < list.length; i++) sum += list[i][1];
    r = Math.random() * sum;
    for (i = 0; i < list.length - 1 && r >= list[i][1]; i++) r -= list[i][1];
    return list[i][0];
  }

  /* ---------- rocks (graphics upgrade 6): a ball cut by a dozen random planes, the cuts melting into each other, banded like bedded
     stone, dark where it meets the ground, with moss or snow lying on top ---------- */
  var ROCK = { grey: [0x484a48, 0x757772, 0x9c9d94], brown: [0x4c4238, 0x786a58, 0xa09078], warm: [0x5e5040, 0x8f7b60, 0xb9a482] };
  Kit.prototype.rock = function (x, y, z, sx, sy, sz, pal, top, n, ry) {
    var S = ico(n || 3), V = S.v, N = V.length / 3, base = this.p.length / 3, seed = Math.random() * 99, pl = [[0, -1, 0, 0.42]], i, j, a, u, w, P = ROCK[pal] || ROCK.grey, cr = Math.cos(ry || 0), sr = Math.sin(ry || 0);
    for (i = 0; i < 11; i++) { u = 1 - (i + 0.5) / 11 * 1.7; w = Math.sqrt(Math.max(0, 1 - u * u)); a = i * 2.39996 + seed; pl.push([Math.cos(a) * w, u, Math.sin(a) * w, rnd(0.62, 1.0)]); }
    kN.getNormalMatrix(this.m);
    for (i = 0; i < N; i++) {
      var dx = V[i * 3], dy = V[i * 3 + 1], dz = V[i * 3 + 2], sum = Math.pow(1.08, -38), nx = 0, ny = 0, nz = 0, k, tone = 0;
      for (j = 0; j < pl.length; j++) { k = (dx * pl[j][0] + dy * pl[j][1] + dz * pl[j][2]) / pl[j][3]; if (k > 0.3) { k = Math.pow(k, 38); sum += k; nx += pl[j][0] * k; ny += pl[j][1] * k; nz += pl[j][2] * k; tone += k * hash3(j, seed, 7); } }
      var t = Math.pow(sum, -1 / 38) * (0.96 + 0.08 * vnoise(dx * 4 + seed, dy * 4, dz * 4)), px = dx * t * sx, py = dy * t * sy, pz = dz * t * sz; nx += dx * sum * 0.1; ny += dy * sum * 0.1; nz += dz * sum * 0.1;
      var qx = px * cr + pz * sr, qz = -px * sr + pz * cr, mx = nx / sx, mz = nz / sz, my = ny / sy, l = Math.sqrt(mx * mx + my * my + mz * mz) || 1; mx /= l; my /= l; mz /= l;
      var hy = sat((dy * t + 0.42) / 1.3), band = Math.sin((dy * t * sy) * 5.2 + vnoise(dx * 2 + seed, 3, dz * 2) * 5) * 0.5 + 0.5, c = mixC(P[0], P[1], sat(hy * 2.2)); c = mixC(c, P[2], sat(my * 0.6 + hy * 0.35 - 0.1)); c = litC(c, 0.8 + 0.12 * band + 0.24 * tone / sum);
      if (top === 'moss') { k = sat((my - 0.55) * 3) * sat(vnoise(dx * 3 + seed, 9, dz * 3) * 2.2 - 0.55); c = mixC(c, 0x6f8f3e, k); } else if (top === 'snow') c = mixC(c, SNOWC, sat((my - 0.25) * 3.4));
      kV.set(x + qx, y + py, z + qz).applyMatrix4(this.m); kW.set(mx * cr + mz * sr, my, -mx * sr + mz * cr).applyMatrix3(kN).normalize(); this.v(kV.x, kV.y, kV.z, kW.x, kW.y, kW.z, c);
    }
    for (i = 0; i < S.i.length; i++) this.i.push(base + S.i[i]);
    return this;
  };
  /* ---------- many of one thing in one draw call (graphics upgrade 6) ----------
     Trees, rail posts, lamps, cones, tunnel pieces: each kind is one shape drawn at a list of places. Every frame the places are written
     nearest group first: those within reach of the shadows, then the rest up to where the haze hides them; what is farther is not drawn */
  var kitInst = kitMat.clone(), instDepth = new T.MeshDepthMaterial(), SH_REACH = -98, rM = new T.Matrix4();
  function instanced(geo, mat, cap, o, shared) {
    var im = new T.InstancedMesh(geo, mat === kitMat ? kitInst : mat, shared ? 0 : cap);
    if (shared) im.instanceMatrix = shared; else im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    im.count = im.near = im.all = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = !o.flat; im.receiveShadow = !o.glow; im.userData.baseY = 0; im.userData.baked = true; if (o.order) im.renderOrder = o.order;
    if (!o.flat) im.customDepthMaterial = instDepth;   /* its own, so the shadow pass never flips one shader between single and repeated things */
    im.onBeforeShadow = function () { im.count = im.near; }; im.onAfterShadow = function () { im.count = im.all; };
    return im;
  }
  /* things that stand still beside the road and come round again every `per` metres. list: [x, z, turn, scale, y]. o.lod: a simpler shape for the
     distance; o.drop: they stand on the ground that falls away beside an elevated deck; o.shear: they lean along with its slope */
  function flock(geo, mat, list, o) {
    o = o || KO; var n = list.length, P = o.per || 308, im = instanced(geo, mat, n, o), fr = o.lod ? instanced(o.lod, mat, n, { flat: true }) : null, a = im.instanceMatrix.array, b = fr ? fr.instanceMatrix.array : a, t = new Float32Array(n * 16), seen = -1, seenF = 0;
    list.forEach(function (q, j) { var s = q[3] || 1; rM.compose(kP.set(q[0], q[4] || 0, q[1]), kQ.setFromAxisAngle(kV.set(0, 1, 0), q[2] || 0), kS.set(s, s, s)); rM.toArray(t, j * 16); });
    if (fr) im.add(fr);
    im.updateMatrixWorld = function () {
      if (!im.visible || !im.parent.visible) return;
      var D = dist || 0, far = -scene.fog.far * 1.1 - 20, k = 0, pass, j, i, m, z, e, w, deck = false;
      if (D === seen && far === seenF) return; seen = D; seenF = far;
      if (o.drop) for (j = 0; j < sections.length && !deck; j++) deck = sections[j].type === 'deck';
      for (pass = 0; pass < 2; pass++) {
        w = pass ? b : a; if (pass && fr) k = 0;
        for (j = 0; j < n; j++) {
          m = (58 - t[j * 16 + 14] - D) % P; if (m < 0) m += P; z = 58 - m; if (z < far || (z < SH_REACH) !== (pass === 1)) continue;
          i = k++ * 16; for (e = 0; e < 14; e++) w[i + e] = t[j * 16 + e]; w[i + 14] = z; w[i + 15] = 1;
          if (deck) { w[i + 13] -= H_DECK * elevAt(D - z); if (o.shear) { e = H_DECK * (elevAt(D - z + 3) - elevAt(D - z - 3)) / 6; w[i + 9] = e * t[j * 16 + 10]; w[i + 1] = e * t[j * 16 + 2]; } }
        }
        if (!pass) im.near = k;
        if (fr) { if (pass) fr.all = fr.count = k; else im.all = im.count = k; } else im.all = im.count = k;
      }
      im.instanceMatrix.needsUpdate = true; if (fr) fr.instanceMatrix.needsUpdate = true;
    };
    return im;
  }
  /* the same places repeated along the whole loop: places [x, z, turn, scale, y] every `step` metres */
  function along(step, per, places) { var l = []; for (var z = 0; z < per; z += step) places.forEach(function (q) { l.push([q[0], z + q[1], q[2], q[3], q[4]]); }); return l; }
  /* road objects (props) of one kind: BUILD[type] hands out light place-holders, and all of them are drawn together from the props list.
     make(v, side) gives the parts of variant v as [geometry, material, options]; mirrored objects have shapes of their own */
  var BATCHES = [], batchRoot = new T.Object3D(); scene.add(batchRoot); batchRoot.matrixAutoUpdate = false;
  function propSet(type, cap, vars, make, body, o) {
    o = o || KO; var B = null, next = 0, two = o.mirror ? 2 : 1;
    function ready() {
      B = { mirror: !!o.mirror, vars: [] };
      for (var v = 0; v < vars * two; v++) { var at = null, set = { k: 0, near: 0, im: [] }; make((v / two) | 0, two === 2 && v % 2 ? -1 : 1).forEach(function (p) { var im = instanced(p[0], p[1] || kitMat, cap, p[2] || KO, at); at = im.instanceMatrix; set.im.push(im); batchRoot.add(im); }); set.at = at; set.a = at.array; set.cap = cap; B.vars.push(set); BATCHES.push(set); }
    }
    BUILD[type] = function () { if (!B) ready(); var g = new T.Object3D(); g.userData.baseY = 0; g.userData.batch = B; g.userData.v = (next++ % vars) * two; if (body) g.userData.body = body; if (o.blink) g.userData.blink = o.blink; return g; };
  }
  batchRoot.updateMatrixWorld = function () {
    var i, j, pass, p, u, s, k, a, c, q, z, far = -scene.fog.far * 1.1 - 20, sc;
    for (i = 0; i < BATCHES.length; i++) BATCHES[i].k = 0;
    for (pass = 0; pass < 2; pass++) {
      for (i = 0; i < props.length; i++) {
        p = props[i]; u = p.m.userData; if (!u.batch || !p.m.visible) continue;
        z = p.m.position.z; if (z < far || (z < SH_REACH) !== (pass === 1)) continue;
        s = u.batch.vars[u.v + (u.batch.mirror && p.m.scale.x < 0 ? 1 : 0)]; if (s.k >= s.cap) continue;
        k = s.k++ * 16; a = s.a; c = Math.cos(p.m.rotation.y); q = Math.sin(p.m.rotation.y); sc = p.m.scale.y;
        a[k] = c * sc; a[k + 1] = 0; a[k + 2] = -q * sc; a[k + 3] = 0; a[k + 4] = 0; a[k + 5] = sc; a[k + 6] = 0; a[k + 7] = 0; a[k + 8] = q * sc; a[k + 9] = 0; a[k + 10] = c * sc; a[k + 11] = 0; a[k + 12] = p.m.position.x; a[k + 13] = p.m.position.y; a[k + 14] = z; a[k + 15] = 1;
      }
      if (!pass) for (i = 0; i < BATCHES.length; i++) BATCHES[i].near = BATCHES[i].k;
    }
    for (i = 0; i < BATCHES.length; i++) { s = BATCHES[i]; if (s.k) s.at.needsUpdate = true; for (j = 0; j < s.im.length; j++) { s.im[j].visible = s.k > 0; s.im[j].near = s.near; s.im[j].count = s.im[j].all = s.k; } }
  };
  /* a material that only shows after dark: nothing is drawn while its strength is nought */
  function nightOnly(m) { var v = m.opacity; Object.defineProperty(m, 'opacity', { get: function () { return v; }, set: function (q) { v = q; m.visible = q > 0.008; } }); m.opacity = v; return m; }
  M.dirt = std(0x8a6a4a, 1);
  M.sign = new T.MeshBasicMaterial({ color: 0xffc21a });
  /* tunnel walls are drawn already lit (tiles, joints every 5 m, a dark skirting and an orange guide line), so they look the same at any time of day */
  M.tunWall = (function () {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128;
    var x = c.getContext('2d'), i;
    var gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#6f6a5c'); gr.addColorStop(0.35, '#b9b09a'); gr.addColorStop(1, '#a39a86');
    x.fillStyle = gr; x.fillRect(0, 0, 512, 128);
    x.fillStyle = 'rgba(60,56,48,0.35)'; for (i = 1; i < 6; i++) x.fillRect(0, 12 + i * 15, 512, 1);
    for (i = 0; i < 16; i++) x.fillRect(i * 32, 20, 1, 90);
    x.fillStyle = '#4a463e'; for (i = 0; i < 4; i++) x.fillRect(i * 128, 0, 4, 110);
    x.fillStyle = '#ff8a2a'; x.fillRect(0, 100, 512, 4);
    x.fillStyle = '#4b4e54'; x.fillRect(0, 110, 512, 18);
    var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    return new T.MeshBasicMaterial({ map: tx, vertexColors: true });
  })();
  M.tunLamp = new T.MeshBasicMaterial({ color: 0xfff0cf, fog: false });
  M.exitGreen = new T.MeshBasicMaterial({ color: 0x35d07f });
  var tunPoolMat = new T.MeshBasicMaterial({ map: texGlow, color: C(0xffd9a0), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.32 });
  var fireStripMat = new T.MeshBasicMaterial({ color: 0x7a1206, transparent: true, depthWrite: false, opacity: 0.4, fog: false });
  function checkerMat() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 32;
    var x = c.getContext('2d');
    for (var i = 0; i < 16; i++) for (var j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#15171a' : '#f4f4f0'; x.fillRect(i * 16, j * 16, 16, 16); }
    return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) });
  }
  /* road layout randomness: seeded for time-attack tracks so a track is the same road every run */
  var roadSeed = 0, holeSeed = 0;
  /* potholes are laid out by their own random stream, so adding them did not move anything else on the seeded tracks */
  function hr() {
    if (!holeSeed) return Math.random();
    holeSeed = (holeSeed + 0x6D2B79F5) | 0;
    var t = Math.imul(holeSeed ^ (holeSeed >>> 15), 1 | holeSeed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rr() {
    if (!roadSeed) return Math.random();
    roadSeed = (roadSeed + 0x6D2B79F5) | 0;
    var t = Math.imul(roadSeed ^ (roadSeed >>> 15), 1 | roadSeed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rrnd(a, b) { return a + rr() * (b - a); }
  function rpick(arr) { return arr[(rr() * arr.length) | 0]; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function elevAt(d) {
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (s.type === 'deck' && d > s.d0 && d < s.d1) return smooth((d - s.d0) / 50) * smooth((s.d1 - d) / 50);
    }
    return 0;
  }
  function sectionAt(d) { for (var i = 0; i < sections.length; i++) if (d >= sections[i].d0 && d < sections[i].d1) return sections[i]; return null; }
  function blockedAt(d) {
    var s = sectionAt(d);
    if (s && s.type === 'split') {
      var ws = Math.min(clamp((d - s.d0) / 30, 0, 1), clamp((s.d1 - d) / 20, 0, 1));
      return ws < 0.05 ? null : { a: -0.5 * ws, b: 0.5 * ws, split: true };
    }
    if (!s || s.type !== 'work') return null;
    var w = Math.min(clamp((d - s.d0) / 36, 0, 1), clamp((s.d1 - d) / 14, 0, 1));
    if (w < 0.03) return null;
    var outer = s.side * 8.1, inner = s.side * (8.1 - s.width * w);
    return { a: Math.min(outer, inner), b: Math.max(outer, inner) };
  }
  function laneOpen(x, d) { var iv = blockedAt(d); return !iv || x < iv.a - 1 || x > iv.b + 1; }
  /* side: 1 = right shoulder, -1 = left shoulder. A full deck or a tunnel closes both; a split road closes only the shoulder on its elevated side */
  function shoulderClosed(d, side) {
    if (region.noLeft && side === -1) return true;   /* an expressway has a median barrier where the left shoulder would be */
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (d <= s.d0 - 14 || d >= s.d1 + 4) continue;
      if (s.type === 'deck' || s.type === 'tunnel' || s.type === 'toll') return true;
      if (s.type === 'split' && side === s.deck) return true;
    }
    return false;
  }
  /* split road: two lanes stay on a deck while the other two and their shoulder run at ground level beside it. The value is the height difference at distance d;
     its sign tells the shader which side is the low one (positive: x > 0) */
  var H_SPLIT = 6.5, stops = [];
  function splitDepth(s, d) { return H_SPLIT * smooth((d - s.d0 - 34) / 60) * smooth((s.d1 - 34 - d) / 60); }
  function splitVal(d) {
    for (var i = 0; i < sections.length; i++) { var s = sections[i]; if (s.type === 'split' && d > s.d0 && d < s.d1) return -s.deck * splitDepth(s, d); }
    return 0;
  }
  function updateSplit(dist, px) {
    var a = splitU.value, v = splitVal(dist);
    for (var k = 0; k < HILL_N; k++) a[k] = splitVal(dist - 60 + 5 * k);
    liftU.value = (v > 0 && px > 0.2) || (v < 0 && px < -0.2) ? Math.abs(v) : 0;
  }
  function inTunnel(d) { var s = sectionAt(d); return !!s && s.type === 'tunnel'; }
  var dropStrips = [], STRIP_ROWS = 88;
  function strip(x, width, y, mat, drop) {
    var g = new T.PlaneGeometry(width, 440, 1, STRIP_ROWS); g.rotateX(-Math.PI / 2);
    var m = new T.Mesh(g, mat); m.position.set(x, y, -170); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    if (drop) dropStrips.push(m);
    return m;
  }
  /* asphalt (graphics upgrade 3): one lane wide and 16 m long per tile. Stone chips in the binder, two darker wheel paths and an oily
     strip down the middle where cars drip, a few sealed cracks and a repair patch; the colour itself comes from the material */
  function asphaltTex() {
    var W = 256, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), i, x, y, v;
    g.fillStyle = '#c6c6c6'; g.fillRect(0, 0, W, H);
    for (i = 0; i < 60; i++) {   /* broad mottling */
      x = rnd(0, W); y = rnd(0, H); v = Math.random() < 0.5 ? 0 : 255;
      var mg = g.createRadialGradient(x, y, 0, x, y, rnd(30, 90)); mg.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.05)'); mg.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
      g.fillStyle = mg; g.fillRect(0, 0, W, H);
    }
    [[0.28, 0.13], [0.72, 0.13], [0.5, 0.06]].forEach(function (b) {   /* wheel paths and the oily middle */
      var bx = b[0] * W, lg = g.createLinearGradient(bx - 26, 0, bx + 26, 0);
      lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, 'rgba(20,20,24,' + b[1] + ')'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.fillRect(bx - 26, 0, 52, H);
    });
    for (i = 0; i < 26; i++) { g.fillStyle = 'rgba(10,10,12,' + rnd(0.06, 0.16) + ')'; g.beginPath(); g.ellipse(W * 0.5 + rnd(-10, 10), rnd(0, H), rnd(3, 9), rnd(5, 16), 0, 0, 6.283); g.fill(); }   /* drips */
    for (i = 0; i < 9000; i++) {   /* the stone chips */
      v = Math.random() < 0.55 ? Math.round(rnd(215, 255)) : Math.round(rnd(60, 110));
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rnd(0.12, 0.38) + ')';
      g.fillRect(Math.random() * W, Math.random() * H, rnd(0.8, 2.2), rnd(0.8, 2.2));
    }
    x = rnd(30, W - 110); y = rnd(200, H - 360); v = rnd(120, 260);   /* a repair patch */
    var pw = rnd(60, 100);
    g.fillStyle = 'rgba(30,30,34,0.13)'; g.fillRect(x, y, pw, v);
    g.strokeStyle = 'rgba(20,20,22,0.25)'; g.lineWidth = 1.5; g.strokeRect(x, y, pw, v);
    g.lineCap = 'round';
    for (i = 0; i < 4; i++) {   /* sealed cracks: dark wandering lines, a little wider where the sealant spread */
      x = rnd(20, W - 20); y = rnd(60, H - 160);
      g.strokeStyle = 'rgba(12,12,14,' + rnd(0.3, 0.5) + ')'; g.lineWidth = rnd(1.2, 2.6);
      g.beginPath(); g.moveTo(x, y);
      for (var s = 0, n = 6 + (Math.random() * 10 | 0); s < n; s++) { x = clamp(x + rnd(-14, 14), 4, W - 4); y += rnd(6, 16); g.lineTo(x, y); }
      g.stroke();
    }
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  var groundTex = grassTex(); groundTex.repeat.set(90, 33);
  var groundMat = new T.MeshStandardMaterial({ map: groundTex, roughness: 1 });
  strip(0, 1200, -0.06, groundMat, true);
  var roadTex = asphaltTex(); roadTex.repeat.set(1, 27.5);   /* each lane strip runs 0..1 across, so one tile is one lane; 440 m / 27.5 = 16 m per tile */
  var roadMat = new T.MeshStandardMaterial({ map: roadTex, roughness: 0.85, shadowSide: T.DoubleSide });
  var roadOutMat = new T.MeshStandardMaterial({ map: roadTex, roughness: 0.85, shadowSide: T.DoubleSide });
  [[-8.1148, -4.2, 1], [-4.2, -0.2052, 0], [-0.2048, 0.2048, 0], [0.2052, 4.2, 0], [4.2, 8.1148, 1]].forEach(function (r) { strip((r[0] + r[1]) / 2, r[1] - r[0], 0, r[2] ? roadOutMat : roadMat, false).castShadow = true; });
  var shoulderTex = noiseTex(1.6); shoulderTex.repeat.set(1, 110);
  var shoulderMat = new T.MeshStandardMaterial({ map: shoulderTex, roughness: 0.95 });
  var walkMat = new T.MeshStandardMaterial({ roughness: 0.95 });
  [groundMat, roadMat, roadOutMat, shoulderMat, walkMat].forEach(function (m) { NOMERGE.add(m); });   /* recoloured under snow and in tunnels */
  var sideKerbs = [], sideRails = [], edgeLines = [];
  [-1, 1].forEach(function (s) {
    strip(s * 9.8076, 3.3848, -0.01, shoulderMat, true);
    sideKerbs.push(strip(s * 11.65, 0.3, 0.1, walkMat, true));
    strip(s * 13.5, 3.5, 0.03, walkMat, true);
    sideRails.push(strip(s * 11.6, 0.14, 0.82, M.rail, true));
    var edge = new T.Mesh(new T.PlaneGeometry(0.22, 440, 1, STRIP_ROWS), M.white);
    edge.rotation.x = -Math.PI / 2; edge.position.set(s * 7.95, 0.015, -170); scene.add(edge); edgeLines.push(edge);
  });
  function updateStrips() {
    for (var k = 0; k < dropStrips.length; k++) {
      var pos = dropStrips[k].geometry.attributes.position;
      for (var r = 0; r <= STRIP_ROWS; r++) {
        var y = -H_DECK * elevAt(dist + 390 - r * 5);
        pos.setY(r * 2, y); pos.setY(r * 2 + 1, y);
      }
      pos.needsUpdate = true;
    }
  }
  var loops = [];
  function loopGroup(period, drop) { var g = new T.Group(); g.userData.period = period; g.userData.drop = !!drop; scene.add(g); loops.push(g); return g; }
  var dashes = loopGroup(9, false);
  var dashGeo = new T.PlaneGeometry(0.22, 3.4); dashGeo.rotateX(-Math.PI / 2);
  for (var dz = -297; dz <= 45; dz += 9) [-4, 0, 4].forEach(function (x) {
    var d = new T.Mesh(dashGeo, M.white); d.position.set(x, 0.012, dz); d.receiveShadow = true; dashes.add(d);
  });
  var nightGlows = [];
  var poolMat = new T.MeshBasicMaterial({ map: texGlow, color: C(0xffd9a0), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false });
  /* a lamp's reflection on a wet or night road: a long warm streak running towards the viewer (graphics upgrade) */
  var streakMat = new T.MeshBasicMaterial({ map: texGlow, color: C(0xffb066), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false });
  /* the edge of the road: a steel guard rail on posts (one 6 m length repeated), and street lamps with a curved arm and a flat head */
  var posts = new T.Group(), lamps = new T.Group(); scene.add(posts, lamps);
  sideRails.forEach(function (m) { scene.remove(m); dropStrips.splice(dropStrips.indexOf(m), 1); }); sideRails.length = 0;   /* the plain rail strip: the new rail has its own beam */
  (function () {
    var k = new Kit(), S = [0x8f979d, 0xd3d9dc], pf = [[-0.1, 0.46], [-0.02, 0.5], [-0.1, 0.59], [-0.1, 0.64], [-0.02, 0.73], [-0.1, 0.79]], i;
    for (i = 0; i < 5; i++) { var a = pf[i], b = pf[i + 1]; k.quad([a[0], a[1], -3], [a[0], a[1], 3], [b[0], b[1], 3], [b[0], b[1], -3], [i % 2 ? 0xdde2e4 : 0xa7afb4, i % 2 ? 0xc3cace : 0xdfe4e6]); }
    k.quad([0.01, 0.46, 3], [0.01, 0.46, -3], [0.01, 0.79, -3], [0.01, 0.79, 3], S); k.quad([-0.1, 0.79, -3], [-0.1, 0.79, 3], [0.01, 0.79, 3], [0.01, 0.79, -3], 0xe4e8ea);
    [-1.5, 1.5].forEach(function (z) { k.box(0.12, 0.76, 0.1, 0.08, 0, z, S); }); k.quad([-0.115, 0.57, -0.09], [-0.115, 0.57, 0.09], [-0.115, 0.67, 0.09], [-0.115, 0.67, -0.09], 0xff8a2a);
    posts.add(flock(k.geo(), kitMat, along(6, 306, [[11.6, 0, 0], [-11.6, 0, Math.PI]]), { per: 306, drop: true, shear: true }));
    k = new Kit(); var P = [0x5f6a72, 0x8d989f];
    k.cyl(0.24, 0.2, 0.35, 8, 0, 0, 0, 0x8d989f); k.tube([[0, 0.3, 0, 0.13], [0, 4, 0, 0.1], [0, 6.6, 0, 0.08], [-0.18, 7.2, 0, 0.07], [-0.7, 7.5, 0, 0.06], [-1.7, 7.6, 0, 0.05]], 7, P[0], P[1]); k.cbox(1.15, 0.13, 0.4, 0.05, -2.2, 7.5, 0, [0x4c565d, 0xa3adb3]); k.box(0.3, 0.5, 0.22, 0.06, 2.4, 0, 0x7d888f);
    var hd = new T.PlaneGeometry(0.92, 0.3), pl = along(48, 336, [[-12.1, 0, Math.PI], [12.1, 24, 0]]), N = { per: 336, drop: true, flat: true, glow: true }; hd.rotateX(Math.PI / 2); hd.translate(-2.25, 7.49, 0);
    lamps.add(flock(k.geo(), kitMat, pl, { per: 336, drop: true })); lamps.add(flock(hd, M.lamp, pl, N));
    /* after dark: a halo, a pool of light on the road and its long reflection. Glows on the road have rows, so they bend over a crest */
    var halo = new T.PlaneGeometry(4.4, 4.4), pool = new T.PlaneGeometry(14, 17, 1, 4), streak = new T.PlaneGeometry(1.6, 26, 1, 6), hm = nightOnly(new T.MeshBasicMaterial({ map: texGlow, color: C(0xffd08a), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false, side: T.DoubleSide }));
    nightGlows.push({ material: hm }); nightOnly(poolMat); nightOnly(streakMat); pool.rotateX(-Math.PI / 2); streak.rotateX(-Math.PI / 2);
    function near(dx, y, dz) { return pl.map(function (q) { return [q[0] - (q[0] > 0 ? 1 : -1) * dx, q[1] + dz, 0, 1, y]; }); }
    lamps.add(flock(halo, hm, near(2.25, 7.4, 0.3), N)); lamps.add(flock(pool, poolMat, near(4.6, 0.05, 0), N)); lamps.add(flock(streak, streakMat, near(3.4, 0.06, 9), N));
  })();
  /* ---------- the street (graphics upgrade 6) ----------
     One picture (1024 px) holds every wall bay, shop front and sign; one more, half as large, holds what is lit after dark. A building is
     laid out bay by bay from it, so each window can be a different one, and its solid parts (ledges, parapet, awnings, roof plant) take
     the plain white patch and get their colours from the mesh. A whole stretch of street, trees included, is one draw call */
  var ATL = 1024, WHITE_UV = [992 / ATL, 1 - 992 / ATL];
  function cell(x, y, w, h, i) { i = i === undefined ? 1.5 : i; return [(x + i) / ATL, 1 - (y + h - i) / ATL, (x + w - i) / ATL, 1 - (y + i) / ATL]; }
  /* shop signs: [text, plate, letters, blade text, shop front] */
  var SIGN_TEXT = [['전설 카센터', '#23568f', '#ffffff', '카센터', 6], ['한울 분식', '#c8452f', '#fff6e6', '분식', 2], ['구구단 학원', '#f4f1e8', '#1f4a86', '학원', 7], ['24시 편의점', '#1f8658', '#ffffff', '편의점', 0],
    ['마성 전자', '#33415c', '#f2f6fb', '전자', 5], ['노래방', '#5d4691', '#ffe08a', '노래방', 5], ['맞춤법 서점', '#6b4c34', '#fbeed6', '서점', 4], ['한울 약국', '#f6f8f4', '#1f8a4c', '약국', 3],
    ['떡볶이', '#e2702c', '#fff8ea', '떡볶이', 2], ['PC방', '#2a313d', '#7fe0e8', 'PC방', 5], ['새벽 카페', '#43332a', '#f6e4c8', '카페', 1], ['한울 꽃집', '#f3e7dc', '#b8456a', '꽃집', 4]];
  function townPaint(g, E) {
    var i, j, x, y;
    function R(c, a, b, w, h) { g.fillStyle = c; g.fillRect(a, b, w, h); }
    function V(a, b, h, l) { var q = g.createLinearGradient(0, b, 0, b + h); l.forEach(function (s, n) { q.addColorStop(n / (l.length - 1), s); }); return q; }
    R(E ? '#000' : '#e9e7e2', 0, 0, ATL, ATL);
    /* glass by day: pale sky above, deeper below, one soft streak */
    function glass(a, b, w, h, lit, tone) {
      if (E) { if (lit) { R(V(a, b, h, lit > 1 ? ['#cfe0f2', '#a8bfd8'] : ['#ffd694', '#f0a850']), a, b, w, h); } return; }
      R(V(a, b, h, tone || ['#b9cddc', '#7f98ac', '#5a7085']), a, b, w, h);
      g.save(); g.beginPath(); g.rect(a, b, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(a + w * 0.12, b + h); g.lineTo(a + w * 0.52, b); g.lineTo(a + w * 0.78, b); g.lineTo(a + w * 0.38, b + h); g.fill(); g.restore();
    }
    function frame(a, b, w, h, c, t) { if (E) c = '#000'; R(c, a, b, w, t); R(c, a, b + h - t, w, t); R(c, a, b, t, h); R(c, a + w - t, b, t, h); }
    function blind(a, b, w, h, c) { if (E) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(a, b, w, h); } else { R(c, a, b, w, h); g.fillStyle = 'rgba(0,0,0,0.05)'; for (var q = 3; q < h; q += 5) g.fillRect(a, b + q, w, 1.5); } }
    function band(a, b, c) { if (!E) { R(c || 'rgba(70,62,52,0.13)', a, b + 122, 128, 6); R('rgba(255,255,255,0.35)', a, b + 119, 128, 3); } }
    function sill(a, b, w) { if (!E) { R('#f6f4ef', a - 3, b, w + 6, 5); R('rgba(40,34,28,0.22)', a - 3, b + 5, w + 6, 4); } }
    function bricks(a, b) {
      if (E) return; R('#b0745a', a, b, 128, 128);
      for (var r = 0; r < 16; r++) for (var q = -1; q < 7; q++) { var h = hash3(r, q, a); g.fillStyle = h < 0.33 ? 'rgba(120,58,38,0.22)' : h < 0.66 ? 'rgba(214,150,120,0.2)' : 'rgba(0,0,0,0)'; g.fillRect(Math.max(a, a + q * 20 + (r % 2) * 10), b + r * 8, 19, 7); }
      g.fillStyle = 'rgba(232,214,196,0.3)'; for (r = 0; r < 16; r++) g.fillRect(a, b + r * 8 + 7, 128, 1);
    }
    /* row 1: plaster bays (lit, dark, blind drawn, air conditioner, plain), brick bays (lit, dark, plain) */
    for (i = 0; i < 8; i++) {
      x = i * 128; y = 0; if (i > 4) bricks(x, y); band(x, y, i > 4 ? 'rgba(70,40,30,0.2)' : 0);
      if (i === 4 || i === 7) continue;
      if (!E) R('rgba(50,44,38,0.2)', x + 21, y + 21, 86, 80);
      glass(x + 24, y + 24, 80, 74, i === 0 || i === 5 ? 1 : i === 2 ? 1 : 0);
      if (i === 2) blind(x + 24, y + 24, 80, 34, '#e6dfd0'); if (i === 5) blind(x + 24, y + 24, 22, 74, '#d8cdb8');
      if (i === 0) { if (E) R('rgba(0,0,0,0.35)', x + 86, y + 24, 18, 74); else R('rgba(236,226,206,0.75)', x + 86, y + 24, 18, 74); }
      frame(x + 24, y + 24, 80, 74, '#f1efe9', 4); if (!E) R('#f1efe9', x + 62, y + 24, 4, 74); else R('#000', x + 62, y + 24, 4, 74);
      sill(x + 22, y + 99, 84);
      if (i === 3 && !E) { R('rgba(40,34,28,0.2)', x + 66, y + 84, 38, 32); R('#dcdcd6', x + 64, y + 80, 38, 32); g.fillStyle = '#8f938f'; g.beginPath(); g.arc(x + 80, y + 96, 11, 0, 6.3); g.fill(); g.fillStyle = '#c4c7c2'; g.beginPath(); g.arc(x + 80, y + 96, 4, 0, 6.3); g.fill(); }
    }
    /* row 2: office glass (lit, dark, half lit, spandrel) and apartments (balcony lit, balcony dark, stair window, plain) */
    for (i = 0; i < 8; i++) {
      x = i * 128; y = 128;
      if (i < 4) {
        if (!E) R('#cfd6da', x, y, 128, 128);
        if (i < 3) for (j = 0; j < 2; j++) { glass(x + j * 64 + 3, y + 4, 58, 92, i === 0 ? 2 : i === 2 && j ? 2 : 0, ['#a9c4d6', '#7d9db4', '#64839b']); if (E && (i === 0 || (i === 2 && j))) { R('#ffffff', x + j * 64 + 8, y + 12, 48, 4); R('rgba(0,0,0,0.5)', x + j * 64 + 3, y + 66, 58, 30); } }
        if (!E) { R(V(x, y + 98, 28, ['#8fa5b5', '#7a90a1']), x + 3, y + 99, 58, 26); R(V(x, y + 98, 28, ['#8fa5b5', '#7a90a1']), x + 67, y + 99, 58, 26); if (i === 3) { R('#9fb0bc', x + 3, y + 4, 58, 92); R('#9fb0bc', x + 67, y + 4, 58, 92); } R('#e3e8ea', x + 62, y, 4, 128); R('#e3e8ea', x, y + 96, 128, 3); }
      } else {
        if (i < 6) {
          if (!E) R('rgba(60,58,54,0.16)', x + 5, y + 14, 118, 104);
          glass(x + 8, y + 18, 112, 78, i === 4 ? 1 : 0, ['#a8bccb', '#748b9e', '#556a7d']);
          if (E ? i === 4 : true) { if (E) R('rgba(0,0,0,0.5)', x + 86, y + 18, 34, 78); else { g.fillStyle = 'rgba(238,232,218,0.6)'; g.fillRect(x + (i === 4 ? 86 : 8), y + 18, 34, 78); } }
          [8, 45, 82, 117].forEach(function (q) { R(E ? '#000' : '#f4f4f1', x + q, y + 18, 3, 78); }); frame(x + 8, y + 18, 112, 78, '#f4f4f1', 3);
          if (!E) { R('#f2f1ed', x + 2, y + 94, 124, 5); for (j = 0; j < 20; j++) R('rgba(120,124,128,0.55)', x + 6 + j * 6.1, y + 72, 1.5, 22); R('#dfe0dd', x + 4, y + 70, 120, 3); R('#d8d6d0', x, y + 104, 128, 14); }
          else { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 4, y + 70, 120, 26); }
        } else if (i === 6) { glass(x + 44, y + 30, 40, 58, 1); frame(x + 44, y + 30, 40, 58, '#f4f4f1', 4); sill(x + 42, y + 89, 44); }
        if (!E) { R('rgba(70,66,60,0.14)', x, y + 124, 128, 4); }
      }
    }
    /* rows 3 and 4: shop fronts, 256 × 192. Lit rooms behind glass: shelves, goods, counters, posters */
    var SH = [{ f: '#e9ecea', r: ['#f4f6ef', '#dfe6d8'], n: '#fff6dc', k: 'shelf' }, { f: '#4a382c', r: ['#8a6444', '#5a4230'], n: '#ffc98a', k: 'cafe' }, { f: '#d9d2c4', r: ['#f0dcb4', '#c89a64'], n: '#ffd59a', k: 'menu' }, { f: '#f1f3ef', r: ['#f4f8f2', '#d4e4d8'], n: '#f2fff2', k: 'shelf2' },
      { f: '#6b4f3a', r: ['#c8a47c', '#8e6a4a'], n: '#ffd9a4', k: 'book' }, { f: '#3a4352', r: ['#7f93ae', '#465670'], n: '#b8d4ff', k: 'poster' }, { f: '#b9bcba', r: 0, n: '#ffe2b0', k: 'garage' }, { f: '#d6d0c4', r: ['#cfc4b0', '#8d8474'], n: '#ffe6bc', k: 'lobby' }];
    SH.forEach(function (s, n) {
      var a = (n % 4) * 256, b = 256 + (n > 3 ? 192 : 0), q, w, r, col = ['#d8574a', '#e8b23c', '#4f9a62', '#4a7fb8', '#e9e2d2', '#c86f9a', '#7a62a8'];
      if (!E) R('#dcd8d0', a, b, 256, 192);   /* the pier on either side */
      if (s.k === 'garage') {   /* a rolled shutter beside an open bay */
        if (!E) { R('#c3c7c6', a + 12, b + 14, 118, 166); for (q = 0; q < 14; q++) { R('rgba(50,54,58,0.22)', a + 12, b + 22 + q * 11.4, 118, 2); R('rgba(255,255,255,0.3)', a + 12, b + 25 + q * 11.4, 118, 2); } R(V(a, b, 166, ['#5b6066', '#3c4046']), a + 142, b + 14, 102, 166); R('#8c9298', a + 148, b + 110, 40, 8); R('#c8452f', a + 196, b + 84, 40, 44); R('#e8b23c', a + 150, b + 88, 22, 22); }
        else { R(V(a, b, 166, ['#ffe6ba', '#c89858']), a + 142, b + 14, 102, 166); R('rgba(0,0,0,0.55)', a + 196, b + 84, 40, 44); }
        return;
      }
      R(E ? '#000' : s.f, a + 10, b + 10, 236, 176);
      if (E) { g.fillStyle = V(a, b, 166, [s.n, s.r[1]]); g.fillRect(a + 17, b + 17, 222, 160); } else { g.fillStyle = V(a, b, 166, [s.r[0], s.r[1]]); g.fillRect(a + 17, b + 17, 222, 160); }
      g.globalAlpha = E ? 0.62 : 0.9;
      if (s.k === 'shelf' || s.k === 'shelf2' || s.k === 'book') for (r = 0; r < 4; r++) { for (q = 0; q < 15; q++) { w = hash3(q, r, n); R(s.k === 'shelf2' ? ['#ffffff', '#cfe6d6', '#8fc6a4', '#e6eef0'][(w * 4) | 0] : col[(w * 7) | 0], a + 24 + q * 9.6, b + 56 + r * 28 - (w * 10), 8, 14 + w * 10); } R(s.k === 'book' ? '#5b4230' : '#c9ccc4', a + 20, b + 70 + r * 28, 150, 4); }
      if (s.k === 'cafe') { for (q = 0; q < 3; q++) { R('#2e221a', a + 44 + q * 48, b + 17, 2, 26); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(a + 45 + q * 48, b + 50, 9, 0, 6.3); g.fill(); } R('#3a2a20', a + 24, b + 118, 146, 60); R('#d9b88a', a + 24, b + 114, 146, 6); R('#22302a', a + 40, b + 70, 60, 30); R('#e8e4d6', a + 46, b + 76, 40, 3); R('#e8e4d6', a + 46, b + 84, 30, 3); }
      if (s.k === 'menu') { for (q = 0; q < 4; q++) { R('#fff7e4', a + 28 + q * 36, b + 34, 28, 40); R(col[q], a + 31 + q * 36, b + 38, 22, 20); R('#8a5a34', a + 31 + q * 36, b + 63, 18, 3); } R('#a8663a', a + 24, b + 126, 146, 52); R('#f0d8a8', a + 24, b + 122, 146, 6); }
      if (s.k === 'poster') for (q = 0; q < 3; q++) { R(['#3f6fb0', '#7a5ab0', '#2f9aa0'][q], a + 28 + q * 48, b + 40, 38, 58); R('rgba(255,255,255,0.75)', a + 34 + q * 48, b + 50, 26, 6); R('rgba(255,255,255,0.4)', a + 34 + q * 48, b + 62, 20, 4); R('#20283a', a + 26 + q * 48, b + 130, 40, 46); }
      if (s.k === 'lobby') { R('#efe6d4', a + 40, b + 40, 56, 40); R('#6a8a5a', a + 120, b + 116, 26, 40); R('#8a7a66', a + 122, b + 152, 22, 26); R('#a89a84', a + 24, b + 130, 80, 48); }
      g.globalAlpha = 1;
      if (!E) { g.save(); g.beginPath(); g.rect(a + 17, b + 17, 222, 160); g.clip(); g.fillStyle = 'rgba(214,232,244,0.24)'; g.fillRect(a + 17, b + 17, 222, 160); g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(a + 60, b + 180); g.lineTo(a + 130, b + 14); g.lineTo(a + 168, b + 14); g.lineTo(a + 98, b + 180); g.fill(); g.restore(); }
      R(E ? '#000' : s.f, a + 92, b + 10, 5, 172); R(E ? '#000' : s.f, a + 172, b + 10, 7, 172); R(E ? '#000' : s.f, a + 17, b + 44, 222, 4); R(E ? '#000' : s.f, a + 232, b + 10, 7, 172);
      if (!E) { R('#4a4f55', a + 184, b + 100, 4, 30); R(litHex(s.f, -0.25), a + 10, b + 166, 165, 16); R('rgba(30,28,26,0.35)', a, b + 182, 256, 10); }
    });
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    /* rows 5 to 7: the shop signs, 256 × 64: a plate with a soft edge, by night lit from inside */
    SIGN_TEXT.forEach(function (t, n) {
      var a = (n % 4) * 256, b = 640 + ((n / 4) | 0) * 64;
      R(E ? litHex(t[1], -0.35) : t[1], a, b, 256, 64); if (!E) { R('rgba(255,255,255,0.22)', a, b, 256, 3); R('rgba(0,0,0,0.2)', a, b + 60, 256, 4); }
      g.font = '400 46px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; g.fillStyle = t[2]; var tw = g.measureText(t[0]).width; if (tw > 232) g.font = '400 ' + Math.floor(46 * 232 / tw) + 'px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; g.fillText(t[0], a + 128, b + 34);
      /* blade signs, 64 × 192, letters one under another */
      if (n < 8) { a = n * 64; b = 832; t = SIGN_TEXT[[5, 7, 9, 1, 2, 6, 3, 10][n]]; R(E ? litHex(t[1], -0.35) : t[1], a, b, 64, 192); if (!E) { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.strokeRect(a + 4, b + 4, 56, 184); } var ch = t[3] === 'PC방' ? ['PC', '방'] : t[3].split(''), st = ch.length > 2 ? 56 : 70; g.fillStyle = t[2]; ch.forEach(function (s, q) { g.font = '400 ' + (s.length > 1 ? 40 : 50) + 'px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; g.fillText(s, a + 32, b + 98 + (q - (ch.length - 1) / 2) * st); }); }
    });
    /* apartment block numbers, awning cloth, a green pharmacy cross, the plain white patch */
    ['101', '102', '103', '105'].forEach(function (t, n) { var a = 512 + n * 112; if (!E) { R('#e9e7e2', a, 832, 112, 96); g.fillStyle = '#3f5f86'; g.font = '400 58px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; g.fillText(t, a + 56, 884); } });
    if (!E) for (i = 0; i < 5; i++) { x = 512 + i * 80; for (j = 0; j < 5; j++) R(j % 2 ? '#f7f3ea' : ['#c8503c', '#2f7a5a', '#33659c', '#e0a03a', '#6b5a86'][i], x + j * 16, 936, 16, 24); }
    /* boards of the bus stop and the taxi stand: [text, plate, letters, x, y, w, h] */
    [['버스 정류장', '#1a5fb4', '#ffffff', 512, 960, 224, 32], ['택시 승강장', '#f2b01e', '#1c1f24', 512, 992, 224, 32], ['BUS', '#1a5fb4', '#ffffff', 736, 960, 64, 64], ['TAXI', '#f2b01e', '#1c1f24', 800, 960, 64, 64], ['버스', 0, '#ffd23a', 864, 960, 96, 32], ['택시', 0, '#ffd23a', 864, 992, 96, 32]].forEach(function (t) {
      if (E && !t[1]) return; R(E ? litHex(t[1], -0.3) : t[1] || '#4a4f57', t[3], t[4], t[5], t[6]); g.fillStyle = t[2]; g.font = '400 ' + (t[6] > 40 ? 26 : 25) + 'px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; g.fillText(t[0], t[3] + t[5] / 2, t[4] + t[6] / 2 + 1);
    });
    /* a panelled front door with a small lit pane */
    if (!E) { R('#e9e7e2', 960, 832, 64, 128); R('#5a4632', 964, 836, 56, 124); R('#7d6146', 969, 842, 46, 118); R('rgba(0,0,0,0.18)', 975, 890, 34, 26); R('rgba(0,0,0,0.18)', 975, 924, 34, 28); R('#d8c48a', 1008, 906, 4, 10); } R(E ? '#ffd08a' : '#9fb8c8', 976, 850, 32, 30);
    if (!E) R('#ffffff', 960, 960, 64, 64);
  }
  function litHex(hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); }; return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; }
  var wallMat = (function () {
    var c = document.createElement('canvas'), e = document.createElement('canvas'), g, h, tx, te; c.width = c.height = ATL; e.width = e.height = ATL / 2; g = c.getContext('2d'); h = e.getContext('2d'); h.scale(0.5, 0.5);
    tx = new T.CanvasTexture(c); te = new T.CanvasTexture(e); [tx, te].forEach(function (t) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; });
    canvasFont('400 46px "Black Han Sans"', SIGN_TEXT.map(function (t) { return t[0] + t[3]; }).join('') + '1235버스택시정류승강장BUSTAXI', function () { townPaint(g, false); townPaint(h, true); te.needsUpdate = true; }, tx);
    var m = new T.MeshStandardMaterial({ map: tx, emissiveMap: te, emissive: new T.Color(1, 1, 1), emissiveIntensity: 0, vertexColors: true, roughness: 0.82 }); NOMERGE.add(m); return m;
  })();
  var bMats = [[wallMat]];   /* lit after dark by js_gb.js */
  var NEON_SIGNS = [];
  var W0 = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return cell(i * 128, 0, 128, 128); }), W1 = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return cell(i * 128, 128, 128, 128); });
  var SHOPS = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return cell((i % 4) * 256, 256 + (i > 3 ? 192 : 0), 256, 192); }), FASCIA = SIGN_TEXT.map(function (t, n) { return cell((n % 4) * 256, 640 + ((n / 4) | 0) * 64, 256, 64, 1); }), BLADE = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return cell(n * 64, 832, 64, 192, 1); });
  var BOARDS = [cell(512, 960, 224, 32, 0.5), cell(512, 992, 224, 32, 0.5), cell(736, 960, 64, 64, 1), cell(800, 960, 64, 64, 1), cell(864, 960, 96, 32, 0.5), cell(864, 992, 96, 32, 0.5)], DOOR = cell(960, 832, 64, 128), BLOCKNO = [0, 1, 2, 3].map(function (n) { return cell(512 + n * 112, 832, 112, 96); }), CLOTH = [0, 1, 2, 3, 4].map(function (n) { return cell(512 + n * 80, 936, 80, 24, 1); });
  /* wall kinds: which bays they use, how wide and high a bay is, wall tints, trim */
  var WALLS = {
    plaster: { c: [W0[0], W0[1], W0[1], W0[2], W0[3]], blank: W0[4], bw: 3.3, fh: 3.1, tint: [0xffffff, 0xf0e6d6, 0xe3d6c2, 0xdcdedd, 0xd2cabd, 0xcfd6d0], trim: 0xf2efe8 },
    brick: { c: [W0[5], W0[6], W0[6]], blank: W0[7], bw: 3.2, fh: 3.0, tint: [0xffffff, 0xe8d6c8, 0xd8c0b0, 0xfff0dc], trim: 0xe6ddd0 },
    glass: { c: [W1[0], W1[1], W1[1], W1[2]], blank: W1[3], bw: 3.6, fh: 3.5, tint: [0xffffff, 0xe6f0f4, 0xf4f2ea], trim: 0xd8dfe2 },
    flat: { c: [W1[4], W1[5], W1[5]], blank: W1[7], side: W1[6], bw: 4.0, fh: 2.9, tint: [0xffffff, 0xf6f0e4, 0xeef1f0], trim: 0xf4f3ee }
  };
  /* one storeyed volume with its road face at x = x0 looking to -x. z0..z1 along the road; end walls get a window column now and then */
  function volume(k, kind, x0, w, z0, z1, y0, floors, tint, f) {
    var S = WALLS[kind], nb = Math.max(1, Math.round((z1 - z0) / S.bw)), bw = (z1 - z0) / nb, ne = Math.max(1, Math.round(w / S.bw)), ew = w / ne, i, j, y, h = floors * S.fh, t = lin(tint), sideCol = (Math.random() * ne) | 0;
    for (j = 0; j < floors; j++) {
      y = y0 + j * S.fh; var c0 = litC(t, 0.86 + 0.14 * sat(y / 9)), c1 = litC(t, 0.86 + 0.14 * sat((y + S.fh) / 9)), q;
      for (i = 0; i < nb; i++) k.quad([x0, y, z0 + i * bw], [x0, y, z0 + (i + 1) * bw], [x0, y + S.fh, z0 + (i + 1) * bw], [x0, y + S.fh, z0 + i * bw], [c0, c1], pick(S.c));
      for (i = 0; i < ne; i++) {   /* the two end walls: the one turned to the driver is lit a little brighter by its tint */
        q = kind === 'glass' ? pick(S.c) : i === sideCol && ne > 1 ? (S.side || pick(S.c)) : S.blank;
        k.quad([x0 + i * ew, y, z1], [x0 + (i + 1) * ew, y, z1], [x0 + (i + 1) * ew, y + S.fh, z1], [x0 + i * ew, y + S.fh, z1], [c0, c1], q);
        k.quad([x0 + (i + 1) * ew, y, z0], [x0 + i * ew, y, z0], [x0 + i * ew, y + S.fh, z0], [x0 + (i + 1) * ew, y + S.fh, z0], [c0, c1], q);
      }
      if (kind === 'flat') { for (i = 0; i < nb; i++) k.box(0.7, 0.16, bw - 0.12, x0 - 0.35, y - 0.02, z0 + (i + 0.5) * bw, [litC(t, 0.7), t]); }   /* balcony slabs */
      else if (kind !== 'glass' && j) k.box(0.14, 0.16, z1 - z0 + 0.1, x0 - 0.06, y - 0.08, (z0 + z1) / 2, S.trim);
    }
    if (kind === 'glass') for (i = 0; i <= nb; i++) k.box(0.22, h, 0.12, x0 - 0.1, y0, z0 + i * bw, S.trim);   /* fins */
    roofTop(k, x0, w, z0, z1, y0 + h, kind, S.trim); return y0 + h;
  }
  function roofTop(k, x0, w, z0, z1, y, kind, trim) {
    var d = z1 - z0, zc = (z0 + z1) / 2, green = kind === 'plaster' || kind === 'brick', c = green && Math.random() < 0.6 ? 0x6f9478 : 0xa9aaa6;
    k.quad([x0, y + 0.06, z1], [x0 + w, y + 0.06, z1], [x0 + w, y + 0.06, z0], [x0, y + 0.06, z0], c);
    k.box(0.3, 0.75, d + 0.2, x0 + 0.05, y - 0.05, zc, [litC(trim, 0.86), trim]); [z0 + 0.05, z1 - 0.05].forEach(function (z) { k.box(w, 0.75, 0.3, x0 + w / 2, y - 0.05, z, [litC(trim, 0.86), trim]); });
    k.box(0.42, 0.12, d + 0.34, x0 + 0.03, y + 0.68, zc, trim);
    var px = x0 + w * rnd(0.45, 0.65), pz = zc + d * rnd(-0.2, 0.2);
    k.box(Math.min(4, w * 0.4), 2.4, Math.min(3.6, d * 0.35), px, y, pz, [0xc9c4ba, 0xe4dfd4]); k.box(Math.min(4, w * 0.4) + 0.3, 0.14, Math.min(3.6, d * 0.35) + 0.3, px, y + 2.4, pz, 0xb8b4aa);
    if (green) { var tz = pz + (pz > zc ? -1 : 1) * d * 0.3; k.cyl(0.95, 0.95, 1.5, 12, px - 0.6, y + 0.35, tz, Math.random() < 0.5 ? [0xb88a20, 0xe8bc3c] : [0x3d6c94, 0x6fa2c8]); k.cyl(0.98, 0.3, 0.3, 12, px - 0.6, y + 1.85, tz, 0xd9dcd8); }
    else for (var i = 0; i < 3; i++) k.cbox(1.5, 1.1, 1.3, 0.08, x0 + w * 0.25 + i * 1.9, y + 0.1, z0 + d * 0.22, [0x9ba1a4, 0xcdd2d3]);
  }
  function signBox(k, uv, w, x, y, z) { k.box(0.24, w / 4 + 0.12, w + 0.12, x - 0.12, y - 0.06, z, 0x5b6066); k.quad([x - 0.25, y, z - w / 2], [x - 0.25, y, z + w / 2], [x - 0.25, y + w / 4, z + w / 2], [x - 0.25, y + w / 4, z - w / 2], 0xffffff, uv); }
  function bladeSign(k, uv, x, y, z, h) {   /* sticks out from the wall, so its two faces look up and down the road */
    var w = h / 3, a = x - 0.35 - w, b = x - 0.35; k.box(w + 0.1, h + 0.1, 0.2, (a + b) / 2, y - 0.05, z, 0x5b6066); [0.2, 0.8].forEach(function (t) { k.box(0.4, 0.08, 0.08, x - 0.18, y + h * t, z, 0x6a7076); });
    k.quad([a, y, z + 0.11], [b, y, z + 0.11], [b, y + h, z + 0.11], [a, y + h, z + 0.11], 0xffffff, uv); k.quad([b, y, z - 0.11], [a, y, z - 0.11], [a, y + h, z - 0.11], [b, y + h, z - 0.11], 0xffffff, uv);
  }
  /* the ground floor: shop fronts between piers, a sign over each, some with an awning */
  function shopRow(k, x0, w, z0, z1, tint, used) {
    var n = Math.max(1, Math.round((z1 - z0) / 5.2)), su = (z1 - z0) / n, i, t = lin(tint), G = 4.1, u, zc, sg, cl, a, b;
    k.quad([x0, 3.05, z0], [x0, 3.05, z1], [x0, G, z1], [x0, G, z0], litC(t, 0.8));
    [[z1, x0, x0 + w], [z0, x0 + w, x0]].forEach(function (e) { k.quad([e[1], 0, e[0]], [e[2], 0, e[0]], [e[2], G, e[0]], [e[1], G, e[0]], [litC(t, 0.66), litC(t, 0.86)]); });
    for (i = 0; i < n; i++) {
      zc = z0 + (i + 0.5) * su; do sg = (Math.random() * SIGN_TEXT.length) | 0; while (used[sg] && used.n < 9); used[sg] = 1; used.n = (used.n || 0) + 1; u = SHOPS[SIGN_TEXT[sg][4]]; a = zc - su / 2; b = zc + su / 2;
      k.quad([x0, 0, a], [x0, 0, b], [x0, 3.05, b], [x0, 3.05, a], [0xe2ded8, 0xffffff], u);
      signBox(k, FASCIA[sg], Math.min(su - 0.5, 4.4), x0, 3.02, zc);
      if (Math.random() < 0.45) {   /* an awning: striped cloth on a slope, with a hanging edge */
        cl = pick(CLOTH); a += 0.35; b -= 0.35; k.quad([x0 - 1.25, 2.42, a], [x0 - 1.25, 2.42, b], [x0, 2.98, b], [x0, 2.98, a], [0xffffff, 0xd8d8d8], cl); k.quad([x0 - 1.25, 2.2, a], [x0 - 1.25, 2.2, b], [x0 - 1.25, 2.42, b], [x0 - 1.25, 2.42, a], 0xe4e4e4, cl);
        k.quad([x0, 2.98, a], [x0, 2.98, b], [x0 - 1.25, 2.4, b], [x0 - 1.25, 2.4, a], 0x8a8a86);
      }
    }
    k.box(0.5, 0.16, z1 - z0, x0 - 0.2, 0, (z0 + z1) / 2, 0xb9b5ad);   /* the step */
    return G;
  }
  /* street furniture on the pavement; x is measured from the kerb */
  function furniture(k, x, z) {
    var t = Math.random();
    if (t < 0.3) { k.cbox(0.5, 0.1, 1.7, 0.04, x, 0.42, z, [0x8a5f3a, 0xb98654]); k.box(0.08, 0.5, 1.7, x + 0.26, 0.55, z, [0x8a5f3a, 0xb98654], { rz: -0.15 }); [-0.6, 0.6].forEach(function (q) { k.box(0.4, 0.42, 0.08, x, 0, z + q, 0x4c5258); }); }   /* bench */
    else if (t < 0.6) { k.cbox(0.9, 0.5, 2.2, 0.06, x, 0, z, [0x9a958c, 0xcfcac0]); k.crown(x, 0.62, z, [0.5, 0.34, 1.05], puffs(8, 0.6, 0.34, 0.46, 0.62), 2, LEAF.green, { rag: 0.2 }); }   /* planter */
    else if (t < 0.75) { k.lathe([[0.17, 0], [0.17, 0.1], [0.12, 0.14], [0.12, 0.62], [0.17, 0.66], [0.14, 0.78], [0, 0.86]], 8, x, 0, z, [0xa82c1e, 0xe0533a]); }   /* hydrant */
    else k.cbox(0.7, 1.15, 0.5, 0.05, x + 0.3, 0, z, [0x6d8078, 0x9db0a6]);   /* utility cabinet */
  }
  /* one 22 m stretch of buildings on one side. s = 1 right, -1 left (turned round, so `f` is the end that faces oncoming drivers) */
  function makeStreet(s, z, idx) {
    var k = new Kit(true), f = s, X = 5.7, r = Math.random(), i, y, used = {}, kind, tint, w, d, g, dz = rnd(-0.6, 0.6), tall = s > 0 ? 1 : 0;   /* the sun stands on the left: high fronts there would lay the whole road in shadow */
    if (r < 0.62) {   /* 상가: one or two shop-houses side by side, each with its own wall and height */
      var two = Math.random() < 0.6, parts = two ? [[-10.4, -0.25], [0.25, 10.4]] : [[-9.6, 9.6]];
      parts.forEach(function (p, pi) {
        kind = pick(['plaster', 'plaster', 'brick', 'glass']); tint = pick(WALLS[kind].tint); w = rnd(9, 12); g = X + (two ? rnd(0, 1.2) : rnd(0, 0.8)); i = 1 + (Math.random() * (kind === 'glass' ? 3 + 3 * tall : 3)) | 0;
        y = shopRow(k, g, w, p[0] + dz, p[1] + dz, kind === 'brick' ? 0xb0745a : kind === 'glass' ? 0xc8d0d4 : tint, used); y = volume(k, kind, g, w, p[0] + dz, p[1] + dz, y, i, tint, f);
        var ez = (f > 0 ? p[1] : p[0]) + dz, bn = (Math.random() * 8) | 0; bladeSign(k, BLADE[bn], g, 4.5, ez - f * 0.6, 2.4); if (i > 1 && Math.random() < 0.6) bladeSign(k, BLADE[(bn + 3) % 8], g, 7.3, ez - f * 0.6, 2.1);
        if (Math.random() < 0.7 && kind !== 'glass') signBox(k, FASCIA[[2, 5, 9][(Math.random() * 3) | 0]], 4.6, g, 7.05 - WALLS[kind].fh * 0.18, (p[0] + p[1]) / 2 + dz);
      });
    } else if (r < 0.8) {   /* offices: a low front with a tower stepping back behind it */
      kind = 'glass'; tint = pick(WALLS.glass.tint); y = shopRow(k, X, 14, -9.8 + dz, 9.8 + dz, 0xd5d6d2, used); y = volume(k, 'plaster', X, 14, -9.8 + dz, 9.8 + dz, y, 1, 0xe6e6e2, f);
      volume(k, kind, X + 3.6, 10.4, -8 + dz, 8 + dz, y, 3 + (Math.random() * 3 | 0) + 2 * tall, tint, f); bladeSign(k, BLADE[(Math.random() * 8) | 0], X, 4.4, f * 9 + dz, 2.4);
    } else if (r < 0.93) {   /* an apartment slab behind a wall and a line of trees */
      tint = pick(WALLS.flat.tint); var bn2 = (Math.random() * 4) | 0, nf = 7 + (Math.random() * 3 | 0) + 2 * tall, bx1 = X + 8 + (tall ? 0 : 4), ac = pick([0x6f92ae, 0x9a7a5e, 0x7f9a80]);
      k.box(0.3, 1.1, 21.6, X - 0.4, 0, 0, [0xa9a49a, 0xd4cfc4]); k.box(0.42, 0.12, 21.8, X - 0.4, 1.1, 0, 0xe8e4da);
      k.quad([bx1, 0, -9], [bx1, 0, 9], [bx1, 2.9, 9], [bx1, 2.9, -9], [0xa8a49c, 0xd0ccc4]); y = volume(k, 'flat', bx1, 11, -9, 9, 0, nf, tint, f);
      [[9.02, bx1 + 1.5, bx1 + 6.5], [-9.02, bx1 + 6.5, bx1 + 1.5]].forEach(function (e) { k.quad([e[1], y - 6.4, e[0]], [e[2], y - 6.4, e[0]], [e[2], y - 2.1, e[0]], [e[1], y - 2.1, e[0]], tint, BLOCKNO[bn2]); });
      k.box(11.1, 0.9, 18.2, bx1 + 5.5, y - 1.2, 0, ac); k.box(1.6, y - 1.2, 3, bx1 - 0.5, 0, 0, [litC(tint, 0.85), tint]);
      [-7, -2.4, 2.4, 7].forEach(function (q) { k.at(X + 2.6 + rnd(-0.4, 0.4), 0, q, rnd(0, 6), rnd(0.62, 0.8)).add(treeGeo('green', undefined, true), 0, 0, 0, null); k.at(); });
    } else {   /* a pocket park */
      for (i = 0; i < 5; i++) k.at(X + rnd(0.5, 11), 0, -9 + i * 4.4 + rnd(-1, 1), rnd(0, 6), rnd(0.8, 1.1)).add(treeGeo(i % 2 ? 'zelkovaA' : 'ginkgo', undefined, true), 0, 0, 0, null); k.at();
      k.box(0.6, 0.5, 21, X - 0.8, 0, 0, [0x9a958c, 0xcfcac0]); for (i = 0; i < 6; i++) k.crown(X - 0.8, 0.72, -8.8 + i * 3.5, [0.55, 0.45, 1.9], puffs(8, 0.62, 0.34, 0.46, 0.62), 2, LEAF.green, { rag: 0.2 });
    }
    furniture(k, 2.9, rnd(-2, 2)); if (Math.random() < 0.5) furniture(k, 2.9, f * -9);
    var m = k.mesh(wallMat); m.position.set(s * 11.9, 0, z); if (s < 0) m.rotation.y = Math.PI; scene.add(m); scenery.push(m);
  }
  var scenery = [], shopGlass = { emissiveIntensity: 0 };   /* shop windows are lit by the town picture now; the night step in js_gb.js still sets this one */
  for (var bi = 0; bi < 14; bi++) { makeStreet(-1, -250 + bi * 22); makeStreet(1, -250 + bi * 22); }

  /* ---------- road props: ground-fixed objects for work zones, decks, overpasses and shoulder hazards ----------
     One colour code for the whole game: orange and white stripes mean "keep off", yellow with a white mark means "take it" */
  var OR = 0xff7418, WH = 0xf6f4ee, BUILD = {};
  function part(fn, uv) { var k = new Kit(uv); fn(k); return k.geo(); }
  propSet('cone', 150, 1, function () {
    return [[part(function (k) { k.cbox(0.56, 0.07, 0.56, 0.02, 0, 0, 0, [0xb8480c, 0xe0601a]); k.lathe([[0.205, 0.06, 0xe8620f], [0.165, 0.26, OR], [0.165, 0.26, WH], [0.13, 0.42, WH], [0.13, 0.42, OR], [0.1, 0.56, OR], [0.1, 0.56, WH], [0.075, 0.68, WH], [0.075, 0.68, OR], [0.05, 0.8, 0xff8a3a], [0, 0.82, 0xff8a3a]], 12, 0, 0, 0, OR); })]];
  });
  /* a plastic road barrier, wide at the foot; orange with a white band, or white with an orange one */
  function barrierGeo(a, a2, b) {
    return part(function (k) {
      k.prism([[-0.26, 0.02], [0.26, 0.02], [0.26, 0.2], [0.15, 0.4], [0.11, 0.74], [0.07, 0.8], [-0.07, 0.8], [-0.11, 0.74], [-0.15, 0.4], [-0.26, 0.2]], 2.54, 0, 0, 0, [a2, a], { soft: true });
      [1, -1].forEach(function (s) { k.quad([s * 0.146, 0.47, s * 1.18], [s * 0.146, 0.47, -s * 1.18], [s * 0.124, 0.66, -s * 1.18], [s * 0.124, 0.66, s * 1.18], b); [-0.62, 0.62].forEach(function (z) { k.box(0.02, 0.1, 0.36, s * 0.258, 0.03, z, 0x4a3a30); }); k.quad([-0.1 * s, 0.47, s * 1.275], [0.1 * s, 0.47, s * 1.275], [0.09 * s, 0.66, s * 1.275], [-0.09 * s, 0.66, s * 1.275], b); });
    });
  }
  propSet('barrier', 60, 1, function () { return [[barrierGeo(0xff8026, 0xc9540f, WH)]]; });
  propSet('barrierW', 60, 1, function () { return [[barrierGeo(0xf4f2ec, 0xb9b6ae, OR)]]; });
  /* the edge of an elevated deck: a concrete parapet 12 m long with a joint, a drip edge below, and a steel hand rail on top */
  propSet('parapet', 80, 1, function () {
    return [[part(function (k) {
      k.box(0.36, 1.7, 11.94, 0, -0.95, 0, [0x8f908d, 0xd2d2cb]); k.box(0.5, 0.16, 11.94, 0, 0.66, 0, 0xdedfd8); k.box(0.62, 0.7, 11.98, 0, -1.62, 0, [0x77797a, 0xb3b4af]);
      [-4, 0, 4].forEach(function (z) { k.box(0.38, 1.5, 0.05, 0, -0.9, z, 0x8d8e8a); }); [-5, -2.5, 0, 2.5, 5].forEach(function (z) { k.box(0.07, 0.34, 0.07, 0, 0.8, z, 0x9fb0bb); }); k.box(0.1, 0.07, 12, 0, 1.12, 0, [0x8ea2b0, 0xcfdce4]);
    })]];
  });
  /* a deck pier: a rounded column spreading into a head, and a bearing under the deck */
  propSet('pier', 24, 1, function () {
    return [[part(function (k) { k.lathe([[0.85, -11.6, 0x7f817f], [0.72, -6, 0xb4b5b0], [0.72, -3.6, 0xc4c5bf], [1.25, -2.3, 0xa9aaa6], [1.25, -1.85, 0xb9bab5], [0, -1.85, 0xb9bab5]], 14, 0, 0, 0, 0xc0c1bb); k.box(0.7, 0.25, 0.7, 0, -1.85, 0, 0x3f4549); })]];
  });
  /* a pillar standing in the road: round, with a striped sleeve at bumper height */
  propSet('pillar', 24, 1, function () {
    return [[part(function (k) {
      var r = [[0.76, 0, 0xa8551c], [0.76, 0.22, 0xc9651f]], i; for (i = 0; i < 5; i++) r.push([0.64, 0.22 + i * 0.26, i % 2 ? WH : OR], [0.64, 0.48 + i * 0.26, i % 2 ? WH : OR]);
      k.lathe(r, 16, 0, 0, 0, OR); k.lathe([[0.58, 1.5, 0xa2a39f], [0.58, 6.1, 0xd0d0c9], [0.86, 6.7, 0xb5b6b1], [0.86, 7, 0xb5b6b1]], 16, 0, 0, 0, 0xc4c5bf);
    })]];
  });
  var signInst = M.sign.clone();
  propSet('arrow', 6, 1, function (v, s) {   /* the closed-lane board: three chevrons point to the open side */
    return [[part(function (k) {
      k.cbox(2.6, 1.6, 0.14, 0.05, 0, 1.35, 0, [0x23272d, 0x363c44]); k.cbox(2.72, 0.1, 0.2, 0.03, 0, 1.3, 0, OR); k.cbox(2.72, 0.1, 0.2, 0.03, 0, 2.9, 0, OR); [-0.9, 0.9].forEach(function (x) { k.box(0.1, 1.4, 0.1, x, 0, 0, 0x8d989f); k.box(0.12, 0.1, 1.1, x, 0.04, 0, 0x6d777e); });
    })], [part(function (k) { [-0.75, 0, 0.75].forEach(function (x) { x *= s; var w = 0.22 * s, d = 0.42 * s; [[1, 1.55], [-1, 2.75]].forEach(function (e) { var a = [x - d / 2, e[1], 0.08], b = [x - d / 2 + w, e[1], 0.08], c = [x + d / 2 + w, 2.15, 0.08], q = [x + d / 2, 2.15, 0.08]; if (e[0] * s > 0) k.quad(a, b, c, q, 0xffffff); else k.quad(q, c, b, a, 0xffffff); }); }); }), signInst, { flat: true, glow: true }]];
  }, null, { mirror: true });
  propSet('pile', 12, 2, function (v) { return [[replay(77 + v, function () { return part(function (k) { heap(k, 1.6, 1.35, [0x6a5038, 0x94744e, 0xb8966a]); for (var i = 0; i < 5; i++) { var a = i * 1.3; k.rock(Math.cos(a) * 1.35, 0.08, Math.sin(a) * 1.35, 0.17, 0.14, 0.17, 'brown', 0, 1, a); } }); })]]; }, M.dirt);
  function heap(k, r, h, P) {   /* loose earth or snow: a soft mound with an uneven foot */
    var n = 16, i, j, sd = Math.random() * 9, id = k.p.length / 3, R = [[1, 0], [0.82, 0.2], [0.58, 0.55], [0.3, 0.88], [0.001, 1]];
    R.forEach(function (q, j) { for (i = 0; i <= n; i++) { var a = (i % n) / n * TAU, w = 0.84 + 0.32 * vnoise(Math.cos(a) * 1.6 + sd, j * 0.5, Math.sin(a) * 1.6 + sd), l = q[1]; kV.set(Math.cos(a) * r * q[0] * w, l * h * (0.9 + 0.1 * w), Math.sin(a) * r * q[0] * w).applyMatrix4(k.m); kW.set(Math.cos(a) * h, r * (0.55 + 0.6 * l), Math.sin(a) * h).normalize(); k.v(kV.x, kV.y, kV.z, kW.x, kW.y, kW.z, l < 0.4 ? mixC(P[0], P[1], l * 2.5) : mixC(P[1], P[2], (l - 0.4) / 0.6)); } });
    for (j = 0; j < 4; j++) for (i = 0; i < n; i++) { var a = id + j * (n + 1) + i; k.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  }
  propSet('digger', 8, 1, function () {   /* a small excavator at work */
    return [[part(function (k) {
      var Y = [0xc98412, 0xf6b72c], D = 0x3a3f44, tr = []; for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; tr.push([Math.cos(a) * 0.3 + (Math.cos(a) > 0 ? 0.85 : -0.85), Math.sin(a) * 0.3 + 0.32]); }
      [-0.72, 0.72].forEach(function (x) { k.prism(tr, 0.42, x, 0, 0, [0x2c3034, 0x4d5358], { ry: Math.PI / 2, soft: true }); }); k.box(1.1, 0.22, 1.2, 0, 0.4, 0, D);
      k.cbox(1.7, 0.75, 1.9, 0.12, 0, 0.66, -0.25, Y); k.cbox(1.5, 0.5, 0.6, 0.12, 0, 0.72, -1.1, [0x33383d, 0x5a6167]); k.cbox(0.82, 1.15, 1.1, 0.1, -0.4, 1.4, 0.05, [0x4a6274, 0x9fbccd]); k.cbox(0.92, 0.12, 1.2, 0.05, -0.4, 2.52, 0.05, Y);
      [[-0.8, 0.58], [0.0, 0.58], [-0.8, -0.48], [0.0, -0.48]].forEach(function (q) { k.box(0.07, 1.15, 0.07, q[0], 1.4, q[1], 0xdc9a1c); });
      k.tube([[0.45, 1.3, 0.5, 0.17], [0.45, 2.5, 1.5, 0.16], [0.45, 2.55, 2.4, 0.13]], 6, 0xe0a020, 0xf6b72c); k.tube([[0.45, 2.6, 2.3, 0.12], [0.45, 1.1, 3.1, 0.1]], 6, 0xf6b72c, 0xd9971a); k.rod(0.45, 1.6, 0.9, 0.45, 2.45, 1.75, 0.07, 0xc9d0d4); k.cbox(0.6, 0.5, 0.5, 0.1, 0.45, 0.62, 3.05, [0x3f4448, 0x6b7176]);
    })]];
  });
  propSet('junk', 30, 2, function (v) {   /* what fell off a lorry: a tyre, a crate, a carton */
    return [[part(function (k) {
      k.add(new T.TorusGeometry(0.31, 0.135, 8, 16), -0.42, 0.14, 0.2, [0x24272b, 0x4b5056], { rx: Math.PI / 2 }); if (v) k.add(new T.TorusGeometry(0.31, 0.135, 8, 16), -0.34, 0.4, 0.26, [0x24272b, 0x4b5056], { rx: Math.PI / 2 - 0.12 });
      k.cbox(0.72, 0.56, 0.62, 0.04, 0.42, 0, -0.25, [0x8a5f3a, 0xc08e58], { ry: 0.3 }); k.cbox(0.76, 0.08, 0.66, 0.02, 0.42, 0.24, -0.25, 0x6f4a2c, { ry: 0.3 }); k.box(1.1, 0.07, 0.2, 0.15, 0.02, 0.75, 0xa87c4e, { ry: -0.35 }); if (!v) k.cbox(0.42, 0.34, 0.42, 0.03, 0.4, 0.56, -0.22, [0xb48a5c, 0xdcb684], { ry: 0.7 });
    })]];
  }, M.dirt);
  propSet('gravel', 40, 2, function (v) { return [[replay(31 + v, function () { return part(function (k) { [[-0.3, 0.1, 0.3], [0.32, -0.2, 0.26], [0.05, 0.4, 0.22], [-0.1, -0.45, 0.19]].forEach(function (p) { k.rock(p[0], p[2] * 0.38, p[1], p[2], p[2] * 0.85, p[2], 'grey', 0, 1, p[0] * 9); }); }); })]]; }, M.gravel);
  /* one 20 m piece of underground road: tiled walls and a ceiling that face inward only, so cameras above or beside the tunnel see into it,
     two rows of lamps in a trough, a cable tray, a kerb. Everything is drawn already lit, so it looks the same at any time of day */
  propSet('tseg', 26, 1, function () {
    return [[part(function (k) {
      [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) { var z0 = s * (10 - i * 5), z1 = s * (5 - i * 5), a = [s * 8.45, 0, z1], b = [s * 8.45, 0, z0]; k.quad(a, b, [s * 8.45, 5.9, z0], [s * 8.45, 5.9, z1], 0xffffff, [0, 0, 0.25, 0.995]); k.quad([s * 8.45, 5.9, z1], [s * 8.45, 5.9, z0], [s * 7.5, 6.8, z0], [s * 7.5, 6.8, z1], [0xd6cfc0, 0xa4a4a2], [0.985, 0.5, 0.985, 0.5]); k.quad([s * 7.5, 6.8, z1], [s * 7.5, 6.8, z0], [0, 6.8, z0], [0, 6.8, z1], [0xa4a4a2, 0x85878b], [0.985, 0.5, 0.985, 0.5]); } });
    }, true), M.tunWall, { flat: true, glow: true }], [part(function (k) { [-3.4, 3.4].forEach(function (x) { k.box(0.4, 0.07, 8, x, 6.7, 0, 0xffffff); }); }), M.tunLamp, { flat: true, glow: true }], [(function () { var g = new T.PlaneGeometry(17, 19, 1, 4); g.rotateX(-Math.PI / 2); g.translate(0, 0.05, 0); return g; })(), tunPoolMat, { flat: true, glow: true, order: -1 }]];
  });
  propSet('tfan', 8, 1, function () {
    return [[part(function (k) { k.lathe([[0.42, -1.3, 0x4a4f55], [0.52, -1.25, 0xaab2b8], [0.52, 1.25, 0xaab2b8], [0.42, 1.3, 0x4a4f55], [0.2, 1.2, 0x2f3338], [0, 1.2, 0x2f3338]], 14, 0, 5.95, 0, 0xaab2b8, { rx: Math.PI / 2 }); [-0.8, 0.8].forEach(function (z) { k.box(0.5, 0.4, 0.1, 0, 6.42, z, 0x6a7076); }); }), 0, { flat: true }], [(function () { var g = new T.PlaneGeometry(1.1, 0.5); g.translate(0, 5.05, 0.1); return g; })(), M.exitGreen, { flat: true, glow: true }]];
  });
  /* one 20 m piece of the elevated half of a split road, built with the deck on the left (mirrored for a deck on the right): a slab with a
     deep edge beam, girders on a crosshead, a round pier; parapets on both edges. Nothing reaches past the deck's own half: the shader sinks that */
  propSet('sdeck', 20, 1, function (v, s) {
    return [[part(function (k) {
      function b(w, h, d, x, y, z, c) { k.box(w, h, d, x * s, y, z, c); }
      b(8.2, 0.4, 20, -3.955, -0.5, 0, [0xb4b6b4, 0xb4b6b4]); b(0.34, 1.35, 19.94, 0.03, -1.4, 0, [0xa2a4a2, 0xd4d5cf]); b(0.34, 1.35, 19.94, -7.93, -1.4, 0, [0xa2a4a2, 0xd4d5cf]);
      b(0.2, 0.86, 19.96, 0.08, 0, 0, [0xb7b8b3, 0xdedfd8]); b(0.22, 0.86, 19.96, -7.995, 0, 0, [0xb7b8b3, 0xdedfd8]); b(0.24, 0.1, 20, 0.08, 0.84, 0, 0xe8e9e2); b(0.26, 0.1, 20, -7.995, 0.84, 0, 0xe8e9e2);
      [-6.2, -4.7, -3.2, -1.7].forEach(function (x) { b(0.5, 0.75, 20, x, -1.25, 0, [0x8e9190, 0xa8aaa8]); }); b(6.6, 0.75, 1.5, -3.955, -2.0, 0, [0x9b9d9a, 0xbdbeb8]);
      k.lathe([[0.72, -1.4 - H_SPLIT, 0x8a8c89], [0.62, -5, 0xbfc0ba], [0.62, -2.6, 0xc8c9c3], [1.0, -2.0, 0xaeafab]], 14, -3.955 * s, 0, 0, 0xc0c1bb);
    })]];
  }, null, { mirror: true });
  /* a wreck: a whole car of the game's own traffic melted into one shape, with a warning triangle set out behind it. All of them blink in step */
  function carShape(e, hue, keep) {
    var k = new Kit(), g = e.g, inv; g.updateMatrixWorld(true); inv = new T.Matrix4().copy(g.matrixWorld).invert();
    (function walk(o) {
      o.children.forEach(function (c) {
        if (!c.visible) return; walk(c); var m = c.material;
        if (!c.isMesh || Array.isArray(m) || !c.geometry.attributes.normal || (keep && keep(c)) || m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.5)) return;
        k.m.multiplyMatrices(inv, c.matrixWorld); k.add(c.geometry, 0, 0, 0, c.geometry.attributes.color && m.vertexColors ? null : m === e.body ? hue : [m.color.r, m.color.g, m.color.b]);
      });
    })(g); k.at(); return k;
  }
  var blinkMat = new T.MeshBasicMaterial({ map: texGlow, color: C(0xffa020), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.9, side: T.DoubleSide });
  var CARC = [0x7d95ad, 0xb7a68c, 0xa9503f, 0x5f7f72, 0xd8d6cf, 0x4a5a72];
  propSet('wreck', 24, 3, function (v) {
    var k = carShape(buildEnemy('civ'), CARC[v]), q = part(function (b) { [-0.72, 0.72].forEach(function (x) { b.quad([x - 0.7, 0.2, 2.42], [x + 0.7, 0.2, 2.42], [x + 0.7, 1.6, 2.42], [x - 0.7, 1.6, 2.42], 0xffffff, [0, 0, 1, 1]); }); }, true);
    [[0.5, 0xd8321e, 0], [0.3, WH, 0.012]].forEach(function (t) { k.quad([-t[0], 0.08 + t[2] * 9, 5 + t[2]], [t[0], 0.08 + t[2] * 9, 5 + t[2]], [0.01, 0.1 + t[0] * 1.55, 5 + t[2]], [-0.01, 0.1 + t[0] * 1.55, 5 + t[2]], t[1]); }); k.box(0.7, 0.05, 0.3, 0, 0.02, 4.9, 0x3a3f44);
    return [[k.geo(), shellInst], [q, blinkMat, { flat: true, glow: true }]];
  }, M.dark, { blink: [{ material: blinkMat }, { material: blinkMat }] });
  var shellInst = vcMat('E/0.45/0.15/0/1/0.55').clone(); ENV_MATS.push(shellInst);
  function fadeMat() { var m = kitMat.clone(); m.transparent = true; m.userData = {}; return m; }   /* turns see-through as the car passes under it: one per object */
  function single(meshes, mat) { var g = new T.Group(); meshes.forEach(function (m) { g.add(m); }); if (mat) g.userData.mat = mat; g.userData.baseY = 0; return g; }
  function signPlane(w, h, x, y, z, mat) { var m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); return m; }
  /* an overpass: a slab with parapets on four girders tied by cross-beams, on abutments with bearing seats */
  BUILD.bridge = function () {
    var mat = fadeMat(), k = new Kit(), a = new Kit(), i;
    k.box(35, 0.42, 9.6, 0, 7.78, 0, [0xa3a5a2, 0xc8c9c3]); [-4, -1.35, 1.35, 4].forEach(function (z) { k.box(33, 0.62, 0.36, 0, 7.18, z, [0x8d908f, 0xb0b2af]); k.box(33, 0.14, 0.7, 0, 7.04, z, [0x84878a, 0x9fa2a0]); }); for (i = -3; i < 4; i++) k.box(0.3, 0.5, 8.2, i * 4.4, 7.24, 0, 0x8c8f8e);
    [-1, 1].forEach(function (s) {
      k.box(35, 0.95, 0.3, 0, 7.72, s * 4.86, [0xb3b4ae, 0xe2e3dc]); k.box(35, 0.12, 0.44, 0, 8.66, s * 4.86, 0xecece5); k.box(35, 0.08, 0.08, 0, 9.1, s * 4.86, 0x7f98aa); for (i = -7; i < 8; i++) { k.box(0.08, 0.36, 0.08, i * 2.35, 8.76, s * 4.86, 0x7f98aa); if (i % 3 === 0) k.box(0.06, 0.9, 0.32, i * 2.35 + 1.1, 7.74, s * 4.86, 0x9a9b96); }
      a.box(2.1, 6.7, 9.6, s * 16.45, 0, 0, [0x7d7f7c, 0xc6c7c1]); a.box(2.6, 0.4, 10, s * 16.25, 6.55, 0, 0xd3d4cd); [-4, -1.35, 1.35, 4].forEach(function (z) { a.box(0.7, 0.12, 0.6, s * 15.4, 6.93, z, 0x40464b); }); for (i = 1; i < 4; i++) a.box(2.14, 0.05, 9.64, s * 16.45, i * 1.65, 0, 0x8f918d); a.prism([[0, 0], [5, 0], [5, 0.8], [0, 6.4]], 0.5, s * 17.4, 0, 4.4, [0x868884, 0xbfc0ba], { ry: s > 0 ? 0 : Math.PI });
    });
    return single([k.mesh(mat), a.mesh()], mat);
  };
  /* the mouth of the underground road: a frame with a cornice, a striped bar at the clearance height, and wing walls stepping down */
  BUILD.portal = function () {
    var mat = fadeMat(), k = new Kit(), i; k.box(20, 1.75, 1.3, 0, 6.82, 0, [0xaaaba6, 0xd6d7d0]); k.box(20.6, 0.24, 1.7, 0, 8.52, 0, 0xe6e7e0); k.box(20, 0.1, 1.36, 0, 8.28, 0, 0x2f6fae);
    for (i = 0; i < 24; i++) k.box(0.705, 0.22, 0.06, -8.11 + i * 0.705, 6.6, 0.64, i % 2 ? WH : OR);
    [-1, 1].forEach(function (s) { k.box(1.35, 6.85, 1.3, s * 9.17, 0, 0, [0x83857f, 0xd2d3cc]); k.box(1.41, 0.9, 1.36, s * 9.17, 0, 0, [0x6f716d, 0x8b8d88]); k.prism([[0, 0], [6.5, 0], [6.5, 1.1], [0, 5.2]], 0.5, s * 9.8, 0, 0, [0x83857f, 0xc6c7c0], { ry: s > 0 ? 0 : Math.PI }); });
    return single([k.mesh(mat), signPlane(7.2, 1.2, 0, 7.6, 0.68, textMat('한울 지하차도', '#ffffff', '#1a5fb4', 512, 86))], mat);
  };
  BUILD.gate = function () {   /* start and finish: a chequered banner between two masts */
    var ck = checkerMat(), k = new Kit(), line = new T.Mesh(new T.PlaneGeometry(16.4, 2.2), ck), ban = new T.Mesh(new T.PlaneGeometry(17.7, 1.3), ck), back = ban.clone(); line.rotation.x = -Math.PI / 2; line.position.y = 0.03; ban.position.set(0, 6.9, 0.12); back.position.set(0, 6.9, -0.12); back.rotation.y = Math.PI;
    [-1, 1].forEach(function (s) { k.cbox(0.95, 0.5, 0.95, 0.08, s * 9, 0, 0, [0x24588f, 0x3a7cc0]); k.lathe([[0.22, 0.5, 0xd8d9d4], [0.15, 7.7, 0xf6f5f0], [0.22, 7.75, 0x3a7cc0], [0.22, 7.95, 0x3a7cc0], [0, 8.1, 0x3a7cc0]], 12, s * 9, 0, 0, WH, { soft: true }); });
    k.box(17.9, 0.12, 0.16, 0, 7.56, 0, 0x3a7cc0); k.box(17.9, 0.12, 0.16, 0, 6.16, 0, 0x3a7cc0); return single([k.mesh(), line, ban, back]);
  };
  BUILD.fire = function () {
    var mat = fireStripMat.clone(), m = new T.Mesh(new T.PlaneGeometry(3.3, 36, 1, 8), mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.07; m.renderOrder = -1; return single([m], mat);
  };
  /* bus stop or taxi stand: a glass shelter with a lit board and waiting people on the pavement, a marked bay on the shoulder. s = which side of the road */
  function person(k, x, z, hex, ry) {
    k.at(x, 0, z, ry); k.box(0.13, 0.76, 0.17, -0.09, 0, 0, [0x2c3340, 0x47536a]); k.box(0.13, 0.76, 0.17, 0.09, 0, 0, [0x2c3340, 0x47536a]);
    k.lathe([[0.16, 0.7], [0.2, 0.85], [0.21, 1.2], [0.15, 1.38], [0.06, 1.42]], 8, 0, 0, 0, [litC(hex, 0.7), hex], { soft: true, sz: 0.72 }); [-1, 1].forEach(function (s) { k.tube([[s * 0.2, 1.32, 0, 0.055], [s * 0.26, 1.02, 0.02, 0.05], [s * 0.24, 0.78, 0.06, 0.04]], 5, hex, 0xe8c39e); });
    k.lathe([[0, 1.4], [0.09, 1.43], [0.135, 1.54], [0.12, 1.66], [0, 1.72]], 9, 0, 0, 0, 0xeac6a2, { soft: true }); k.lathe([[0.142, 1.56], [0.135, 1.67], [0.07, 1.745], [0, 1.755]], 9, 0, 0, -0.012, 0x3a2c24, { soft: true }); k.at();
  }
  function stopProp(kind, s) {
    var k = new Kit(true), bus = kind === 'bus', col = bus ? 0x1a5fb4 : 0xf2b01e, bay = -s * 2.85, len = bus ? 15 : 9, deep = bus ? 4.6 : 2.6, i, e, Y = 0xffd23a, u = bus ? BOARDS[0] : BOARDS[1], q = [0xd9683a, 0x3f5f96, 0x4f9f72, 0xe2ae3c, 0xa8465a, 0xa9aeb2];
    function flat(w, d, x, z, c, uv) { k.quad([x - w / 2, 0.021, z + d / 2], [x + w / 2, 0.021, z + d / 2], [x + w / 2, 0.021, z - d / 2], [x - w / 2, 0.021, z - d / 2], c, uv); }
    for (e = -1; e < 2; e += 2) { flat(0.14, len, bay + e * 1.35, 0, Y); flat(2.84, 0.14, bay, e * len / 2, Y); } flat(2.2, 1.1, bay, len / 2 - 1.6, 0xffffff, bus ? BOARDS[4] : BOARDS[5]);
    k.box(2.6, 0.1, deep + 0.8, s * 0.2, 0.02, 0, 0xb9b5ad); k.cbox(2.0, 0.14, deep + 0.3, 0.05, s * 0.15, 2.5, 0, [0x4a5259, 0x7b868e]); k.box(0.2, 0.06, deep + 0.3, -s * 0.84, 2.62, 0, col);
    for (e = -1; e < 2; e += 2) { k.box(0.09, 2.5, 0.09, s * 1.0, 0, e * (deep / 2 - 0.08), 0x8d989f); k.box(0.09, 2.5, 0.09, -s * 0.65, 0, e * (deep / 2 - 0.08), 0x8d989f); k.box(1.1, 1.5, 0.05, s * 0.4, 0.55, e * (deep / 2 - 0.08), [0xa9c6d2, 0xd2e4ea]); }
    k.box(0.05, 1.75, deep - 0.3, s * 1.02, 0.5, 0, [0x9dbecb, 0xd2e4ea]); k.box(0.07, 1.3, 0.95, s * 0.97, 0.75, -deep / 2 + 0.75, 0xffffff); if (bus) k.cbox(0.42, 0.07, 2.6, 0.02, s * 0.7, 0.45, 0.4, [0x8a5f3a, 0xc08e58]); if (bus) [-0.6, 1.4].forEach(function (z) { k.box(0.3, 0.45, 0.07, s * 0.7, 0, z, 0x6a7379); });
    var bz = deep / 2 - 0.2, bx1 = -s * 0.86; k.box(0.12, 0.62, deep - 0.3, bx1 + s * 0.07, 2.78, 0, 0x4a5259); if (s > 0) k.quad([bx1, 2.82, -bz], [bx1, 2.82, bz], [bx1, 3.36, bz], [bx1, 3.36, -bz], 0xffffff, u); else k.quad([bx1, 2.82, bz], [bx1, 2.82, -bz], [bx1, 3.36, -bz], [bx1, 3.36, bz], 0xffffff, u);
    k.cyl(0.05, 0.05, 2.6, 7, -s * 0.9, 0, -deep / 2 - 1.4, 0x9aa5ac); k.cbox(0.66, 0.66, 0.08, 0.03, -s * 0.9, 2.5, -deep / 2 - 1.4, 0x4a5259); [1, -1].forEach(function (f) { var x0 = -s * 0.9 - 0.3 * f, x1 = -s * 0.9 + 0.3 * f, z = -deep / 2 - 1.4 + f * 0.045; k.quad([x0, 2.53, z], [x1, 2.53, z], [x1, 3.13, z], [x0, 3.13, z], 0xffffff, bus ? BOARDS[2] : BOARDS[3]); });
    for (i = 0; i < (bus ? 4 : 2); i++) person(k, -s * (0.1 + (i % 2) * 0.35), (i - 1.5) * (bus ? 0.95 : 0.8), q[(i * 5 + (bus ? 0 : 2)) % 6], s * (1.2 + (i % 3) * 0.4));
    return single([k.mesh(wallMat)]);
  }
  BUILD.busstop = function () { return stopProp('bus', 1); }; BUILD.busstopL = function () { return stopProp('bus', -1); };
  BUILD.taxistand = function () { return stopProp('taxi', 1); }; BUILD.taxistandL = function () { return stopProp('taxi', -1); };
  function addProp(type, d, x, o) {
    var pool = propPool[type] || (propPool[type] = []);
    var p = pool.pop();
    if (!p) { p = { type: type, m: bake(BUILD[type](), null, type === 'wreck') }; scene.add(p.m); }   /* a wreck no longer moves: its wheels merge with the rest */
    p.d = d; p.x = x; p.drop = !!(o && o.drop); p.solid = (o && o.solid) || null; p.hit = false; p.rh = 0;
    p.m.position.x = x; p.m.scale.x = (o && o.sx) || 1; p.m.rotation.y = (o && o.ry) || 0; p.m.visible = true; p.m.position.z = dist - d; p.m.position.y = p.m.userData.baseY;
    props.push(p);
    return p;
  }
  function releaseProp(i) { var p = props[i]; p.m.visible = false; propPool[p.type].push(p); props.splice(i, 1); }
  function genShoulder(dA, dB) {
    [-1, 1].forEach(function (s) {
      for (var d = dA + rrnd(25, 70); d < dB - 10; d += rrnd(80, 150)) {
        if (stops.some(function (st) { return st.side === s && Math.abs(st.d - d) < 30; })) continue;
        if (region.edge) { var ek = region.edge[rr() < 0.6 ? 0 : 1]; addProp(ek, d, s * (9.85 + rrnd(-0.4, 0.4)), { drop: true, ry: rrnd(0, 3), solid: EDGE_SOLID[ek] }); }
        else if (rr() < 0.6) addProp('wreck', d, s * 9.85, { drop: true, ry: rrnd(-0.12, 0.12), solid: { hw: 1.0, hl: 2.3, kind: 'wreck' } });
        else addProp('junk', d, s * (9.85 + rrnd(-0.4, 0.4)), { drop: true, ry: rrnd(0, 3), solid: { hw: 0.8, hl: 0.9, kind: 'junk' } });
      }
    });
  }
  function genWork(d0) {
    var side = rr() < 0.5 ? -1 : 1, width = rr() < 0.45 ? 8.1 : 4.1, d1 = d0 + rrnd(150, 210), t, i = 0;
    sections.push({ type: 'work', d0: d0, d1: d1, side: side, width: width });
    for (t = 0; t <= 36; t += 3) addProp('cone', d0 + t, side * (8.1 - width * (t / 36)));
    for (t = 0; t <= 14; t += 3.5) addProp('cone', d1 - t, side * (8.1 - width * (t / 14)));
    addProp('arrow', d0 + 40, side * (8.1 - width / 2), { sx: -side });
    for (t = d0 + 40; t < d1 - 16; t += 7, i++) {
      addProp(i % 2 ? 'barrier' : 'barrierW', t, side * (8.1 - width));
      addProp(i % 2 ? 'barrierW' : 'barrier', t, side * 8.15);
    }
    for (t = d0 + 62, i = 0; t < d1 - 24; t += 34, i++) addProp(i % 2 ? 'digger' : 'pile', t, side * (8.1 - width / 2) + rrnd(-0.5, 0.5), { ry: rrnd(-0.4, 0.4) });
    genShoulder(d0, d1);
    return d1;
  }
  function genDeck(d0) {
    var d1 = d0 + rrnd(260, 340), t;
    sections.push({ type: 'deck', d0: d0, d1: d1 });
    [-1, 1].forEach(function (s) {
      for (t = -30; t <= 10; t += 4) addProp('cone', d0 + t, s * (11.2 - 2.9 * ((t + 30) / 40)));
      for (t = d0 + 12; t < d1 - 6; t += 12) addProp('parapet', t, s * 8.5);
      for (t = d0 + 40; t < d1 - 30; t += 40) addProp('pier', t, s * 6.4);
    });
    return d1;
  }
  function genUnder(d0) {
    var d1 = d0 + 175;
    sections.push({ type: 'under', d0: d0, d1: d1 });
    [30, 88, 146].forEach(function (off) {
      var d = d0 + off, lane = rpick([-6, -2, 2, 6]);
      addProp('bridge', d, 0);
      addProp('pillar', d, lane, { solid: { hw: 0.6, hl: 0.7, kind: 'pillar' } });
      addProp('pillar', d, -8.1, { solid: { hw: 0.6, hl: 0.7, kind: 'pillar' } });
      addProp('pillar', d, 8.1, { solid: { hw: 0.6, hl: 0.7, kind: 'pillar' } });
      if (rr() < 0.4) { var l2 = lane > 0 ? lane - 8 : lane + 8; addProp('pillar', d, l2, { solid: { hw: 0.6, hl: 0.7, kind: 'pillar' } }); }
    });
    genShoulder(d0, d1);
    return d1;
  }
  /* a hill section is a crest (up, then down) or a dip (down, then up) on an otherwise ordinary stretch of road */
  function genHill(d0) {
    var up = rr() < 0.6 ? 1 : -1, g = rpick(roadCfg.grade || region.grade || [0.08, 0.1, 0.12]), len = rrnd(150, 190), flat = rrnd(30, 60), d1 = d0 + len * 2 + flat + 40;
    addSlope(d0 + 20, len, up * g); addSlope(d0 + 20 + len + flat, len, -up * g);
    sections.push({ type: 'hill', d0: d0, d1: d1, up: up, g: g });
    genShoulder(d0, d1);
    return d1;
  }
  /* underground road: a ramp down, walls and a ceiling with no shoulders, stalled cars in the lanes, then a ramp back up. Nothing can attack from the air inside */
  function genTunnel(d0) {
    var len = Math.round((roadCfg.tunnel ? rrnd(roadCfg.tunnel[0], roadCfg.tunnel[1]) : rrnd(300, 400)) / 20) * 20, d1 = d0 + len, t, i;
    sections.push({ type: 'tunnel', d0: d0, d1: d1 });
    addSlope(d0 - 20, 110, -0.07); addSlope(d1 - 90, 110, 0.07);
    [-1, 1].forEach(function (s) { for (t = -30; t <= 6; t += 4) addProp('cone', d0 + t, s * (11.2 - 2.9 * ((t + 30) / 36))); });
    addProp('portal', d0, 0); addProp('portal', d1, 0, { ry: Math.PI });
    for (t = d0 + 10; t < d1; t += 20) addProp('tseg', t, 0);
    for (t = d0 + 50, i = 0; t < d1 - 30; t += 80, i++) addProp('tfan', t, i % 2 ? 3.4 : -3.4);
    for (t = d0 + rrnd(70, 110); t < d1 - 50; t += rrnd(90, 150) / (roadCfg.wrecks || 1)) addProp('wreck', t, rpick([-6, -2, 2, 6]), { ry: rrnd(-0.1, 0.1), solid: { hw: 1.0, hl: 2.3, kind: 'wreck' } });
    return d1;
  }
  /* split road: after a gore marked with cones the carriageway divides for 300 to 400 m; a parapet and the height difference keep the two halves apart */
  function genSplit(d0) {
    var deck = rr() < 0.5 ? -1 : 1, d1 = d0 + Math.round(rrnd(320, 400) / 20) * 20, t;
    sections.push({ type: 'split', d0: d0, d1: d1, deck: deck });
    for (t = 0; t <= 30; t += 3) addProp('cone', d0 + t, 0);
    for (t = -30; t <= 10; t += 4) addProp('cone', d0 + t, deck * (11.2 - 2.9 * ((t + 30) / 40)));
    for (t = d0 + 40; t < d1 - 25; t += 20) addProp('sdeck', t, 0, { sx: -deck });
    genShoulder(d0, d1);
    return d1;
  }
  var ROAD_ORDER = ['hill', 'work', 'tunnel', 'split', 'hill', 'under', 'deck'], roadOrder = ROAD_ORDER, roadCfg = {};
  function genSections() {
    while (genD < dist + 470) {
      var gap = roadCfg.gap ? rrnd(roadCfg.gap[0], roadCfg.gap[1]) : rrnd(80, 130);
      sections.push({ type: 'normal', d0: genD, d1: genD + gap });
      if (region.stops && gap > 84 && rr() < 0.6) {
        var sSide = rr() < 0.7 ? 1 : -1, sKind = rr() < 0.6 ? 'bus' : 'taxi', sD = genD + rrnd(34, gap - 34);
        stops.push({ d: sD, side: sSide, kind: sKind, plan: '' });
        addProp((sKind === 'bus' ? 'busstop' : 'taxistand') + (sSide < 0 ? 'L' : ''), sD, sSide * 12.7, { drop: true });
      }
      genShoulder(genD, genD + gap);
      genExtras(genD, genD + gap); genHoles(genD, genD + gap); if (region.gantry && gap > 80) addProp('gantry', genD + gap * 0.5, 0);
      genD += gap;
      var type = roadOrder[roadIdx++ % roadOrder.length];
      genD = (GEN[type] || genUnder)(genD);
    }
    while (sections.length && sections[0].d1 < dist - 120) sections.shift();
    while (stops.length && stops[0].d < dist - 60) stops.shift();
  }
  function resetRoad(first, cfg) {
    for (var i = props.length - 1; i >= 0; i--) releaseProp(i);
    roadCfg = cfg || {}; roadOrder = roadCfg.order || region.order || ROAD_ORDER; roadSeed = roadCfg.seed || 0; holeSeed = roadSeed ? (roadSeed ^ 0x5bd1e995) | 1 : 0; stops.length = 0;
    sections.length = 0; resetHills(); genD = dist + (roadCfg.lead || 130); roadIdx = first === undefined ? (roadSeed ? 0 : (Math.random() * roadOrder.length) | 0) : first;
    sections.push({ type: 'normal', d0: dist - 200, d1: genD });
    genSections();
  }

