  /* ---------- regions: every background has its own roadside, its own road surface and its own driving feel ---------- */
  /* grip scales steering, braking and launch; cap is the share of the car's speed range the surface allows; drag is extra rolling resistance in m/s²; bump shakes the car */
  var SURF = {
    asphalt: { name: '아스팔트', grip: 1, cap: 1, drag: 0, bump: 0 },
    wet: { name: '젖은 노면', grip: 0.8, cap: 0.94, drag: 0.05, bump: 0 },
    dirt: { name: '흙길', grip: 0.8, cap: 0.74, drag: 0.45, bump: 0.5 },
    wetdirt: { name: '젖은 흙길', grip: 0.66, cap: 0.66, drag: 0.9, bump: 0.45 },
    grass: { name: '풀밭', grip: 0.72, cap: 0.5, drag: 1.2, bump: 0.8 },
    mud: { name: '진흙', grip: 0.5, cap: 0.3, drag: 3.0, bump: 0.3 },
    water: { name: '물웅덩이', grip: 0.6, cap: 0.45, drag: 2.2, bump: 0.15 },
    snow: { name: '눈길', grip: 0.62, cap: 0.7, drag: 0.5, bump: 0.2 },
    ice: { name: '빙판', grip: 0.2, cap: 1, drag: 0, bump: 0 },
    gravel: { name: '자갈길', grip: 0.74, cap: 0.68, drag: 0.6, bump: 0.75 }
  };
  var ZONE = { mud: 1, water: 1, ice: 1 };
  var EDGE_SOLID = {
    rock: { hw: 0.85, hl: 0.85, kind: 'rock' }, bale: { hw: 0.7, hl: 0.7, kind: 'junk', light: true }, snowpile: { hw: 1.0, hl: 1.0, kind: 'junk', light: true, snow: true },
    junk: { hw: 0.8, hl: 0.9, kind: 'junk' }, log: { hw: 1.6, hl: 0.4, kind: 'junk' }
  };
  var REGIONS = {
    city: { key: 'city', name: '한울 도심 고속도로', short: '도심', marks: 'city', rail: true, lamps: true, kerb: true, stops: true, wind: 0, cover: 0,
      feel: '아스팔트 4차선. 접지력이 가장 좋아 차량의 최고속도를 그대로 낸다. 고가도로, 지하차도, 복합도로, 공사 구간이 나온다.' },
    country: { key: 'country', name: '들녘 시골길', short: '시골길', marks: 'country', rail: false, lamps: false, kerb: false, stops: false, wind: 0, cover: 0,
      ground: 0x7da85a, road: 0x70757d, roadOut: 0xa58a66, shoulder: 0x7aa552, walk: 0x7fae56, order: ['hill', 'village', 'work', 'hill', 'village'], edge: ['bale', 'junk'], civLanes: [-2, 2],
      feel: '가운데 두 차로만 포장되어 있고 바깥 두 차로는 흙길, 그 밖은 풀밭이다. 흙과 풀에서는 최고속도가 떨어지고 차가 미끄러진다. 마을에는 과속방지턱이 있고 경운기가 느리게 달린다.' },
    offroad: { key: 'offroad', name: '산속 임도', short: '오프로드', marks: 'none', rail: false, lamps: false, kerb: false, stops: false, wind: 0, cover: 0, base: 'dirt', verge: 'grass',
      ground: 0x5d7d46, road: 0x9c7d58, roadOut: 0x9c7d58, shoulder: 0x6d8a4c, walk: 0x62824a, order: ['hill', 'mud', 'rocks', 'ford', 'hill', 'rocks', 'mud'], edge: ['rock', 'rock'], grade: [0.1, 0.12, 0.14], tracks: { hex: 0x6a5238, a: 0.6 },
      feel: '전 구간 비포장. 차가 흔들리고 최고속도가 크게 떨어진다. 진흙에 빠지면 속도를 잃고, 바위와 통나무, 개울이 길을 막는다. 사륜구동과 SUV·픽업이 유리하다.' },
    snow: { key: 'snow', name: '눈 덮인 고갯길', short: '눈길', marks: 'city', rail: true, lamps: true, kerb: false, stops: false, wind: 0, cover: 0.75,
      ground: 0xe6edf2, road: 0x666c75, roadOut: 0x666c75, shoulder: 0xcdd6dd, walk: 0xe6edf2, order: ['hill', 'ice', 'tunnel', 'hill', 'ice', 'work'], edge: ['snowpile', 'snowpile'], tracks: { hex: 0x4a5058, a: 0.55 },
      feel: '눈이 쌓인 산간도로. 조향과 제동이 둔해지고 최고속도가 떨어진다. 빙판에서는 방향이 거의 바뀌지 않는다. 터널 안은 마른 노면이다. 사륜구동이 유리하고 후륜구동이 가장 불리하다.' },
    coast: { key: 'coast', name: '해안도로', short: '해안', marks: 'city', rail: true, lamps: true, kerb: true, stops: true, wind: 1, cover: 0,
      ground: 0x8fae6e, road: 0x6c7077, roadOut: 0x6c7077, shoulder: 0x565b66, walk: 0xd8d4c8, order: ['deck', 'work', 'under', 'deck', 'split', 'work'],
      feel: '바다를 낀 평탄한 아스팔트 도로. 빠르지만 옆바람이 차를 밀어내고, 키가 큰 차일수록 많이 밀린다. 해상교량과 복합도로가 나온다.' }
  };
  REGIONS.highway = { key: 'highway', name: '한울 고속도로', short: '고속도로', marks: 'city', rail: false, lamps: true, kerb: false, stops: false, wind: 0, cover: 0, noLeft: true, gantry: true, fast: 1.2, holes: 1,
    ground: 0x7fae6e, road: 0x64676d, roadOut: 0x64676d, shoulder: 0x4d525b, walk: 0x8f949b, order: ['toll', 'tunnel', 'deck', 'work', 'hill', 'under'],
    feel: '가장 넓고 곧은 아스팔트 길. 폭주 차량이 20% 더 빠르게 달리고, 왼쪽은 중앙분리대라 갓길이 없다. 톨게이트에서는 부스 사이 차로로 지나야 한다. 분리대 너머로 반대 차로의 차들이 지나간다.' };
  REGIONS.mountain = { key: 'mountain', name: '산악 험로', short: '산악', marks: 'none', rail: false, lamps: false, kerb: false, stops: false, wind: 0.3, cover: 0, base: 'gravel',
    ground: 0x6f7a5a, road: 0x8f8778, roadOut: 0x8f8778, shoulder: 0x7a7466, walk: 0x6f6a5c, order: ['hill', 'rocks', 'slide', 'hill', 'rocks', 'hill'], grade: [0.12, 0.15, 0.18], edge: ['rock', 'rock'], tracks: { hex: 0x6f675a, a: 0.5 },
    feel: '자갈이 깔린 가파른 산길. 경사가 12~18%로 가장 급하고, 낙석이 차로에 놓여 있으며 산사태가 차로를 막는다. 왼쪽은 암벽, 오른쪽은 돌 난간이다. 힘이 약하거나 무거운 차는 오르막에서 크게 처진다.' };
  REGIONS.creek = { key: 'creek', name: '개울길', short: '개울', marks: 'none', rail: false, lamps: false, kerb: false, stops: false, wind: 0, cover: 0, base: 'gravel', verge: 'grass',
    ground: 0x6f9a52, road: 0xa39a86, roadOut: 0xa39a86, shoulder: 0x7aa552, walk: 0x6f9a52, order: ['stream', 'ford', 'rocks', 'stream', 'ford', 'hill'], grade: [0.06, 0.08], edge: ['rock', 'log'], tracks: { hex: 0x8a826f, a: 0.45 },
    feel: '개울을 따라가는 자갈길. 물길이 한두 차로를 길게 덮고 여울이 길을 가로지른다. 물에서는 속도와 접지력을 잃는다. 레인 타이어와 올터레인 타이어가 도움이 된다.' };
  /* 동해안 도로 (1.4): the same coast road with the sea on the right. sea is the side the water lies on (-1 left, 1 right); the sea wind
     blows from it, so here it pushes the car to the left */
  REGIONS.coast.sea = -1;
  REGIONS.coastE = { key: 'coastE', name: '동해안 도로', short: '동해안', marks: 'city', rail: true, lamps: true, kerb: true, stops: true, wind: 1, cover: 0, sea: 1,
    ground: 0x8fae6e, road: 0x6c7077, roadOut: 0x6c7077, shoulder: 0x565b66, walk: 0xd8d4c8, order: ['deck', 'work', 'under', 'deck', 'split', 'work'],
    feel: '바다가 오른쪽에 펼쳐진 해안도로. 평탄한 아스팔트라 빠르지만 바다 쪽에서 부는 옆바람이 차를 왼쪽으로 밀어내고, 키가 큰 차일수록 많이 밀린다. 해상교량과 복합도로가 나온다.' };
  REGIONS.city.holes = 1; REGIONS.coast.holes = 0.7; REGIONS.coastE.holes = 0.7; REGIONS.country.holes = 1.2;
  var REGION_ORDER = ['city', 'highway', 'country', 'offroad', 'mountain', 'creek', 'snow', 'coast', 'coastE'];
  var region = REGIONS.city, regionScenery = { city: scenery, country: [], offroad: [], snow: [], coast: [], coastE: [], highway: [], mountain: [], creek: [] }, sceneryNow = scenery;
  (function () { for (var k in REGIONS) { var r = REGIONS[k]; if (r.ground) { r.groundC = C(r.ground); r.roadC = C(r.road); r.roadOutC = C(r.roadOut); r.shoulderC = C(r.shoulder); r.walkC = C(r.walk); } if (r.tracks) r.tracks.c = C(r.tracks.hex); } })();

  var RM = {
    wall: std(0xf1ead8, 0.9), wall2: std(0xd9d2c0, 0.9), roofB: std(0x2f6fb5, 0.6), roofO: std(0xd9662a, 0.6), roofG: std(0x3f8a5a, 0.6), roofR: std(0x9a4a3a, 0.7),
    vinyl: std(0xeef3f1, 0.35), paddyG: std(0x7fb24a, 1), paddyY: std(0xd6b54a, 1), paddyW: std(0x86a8a0, 0.3), ridge: std(0x7a6a4a, 1), yard: std(0xb39a78, 1),
    leaf: [std(0x5fa348, 0.9), std(0x7bb24e, 0.9), std(0x4c8f4a, 0.9)], pine: [std(0x2f6b45, 0.9), std(0x275a3c, 0.9), std(0x3a7a4c, 0.9)], snow: std(0xf4f7fa, 0.8),
    rock: std(0x8a8d90, 0.95), rockB: std(0x7d7468, 0.95), wood: std(0x8a5f3a, 0.9), woodD: std(0x5f4630, 0.9), bale: std(0xf3f3ee, 0.5), hay: std(0xd8bc6a, 1), line: std(0xf2c230, 0.8),
    mud: new T.MeshStandardMaterial({ color: C(0x4a3a28), roughness: 0.22, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    water: new T.MeshStandardMaterial({ color: C(0x5f8fa8), roughness: 0.12, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    ice: new T.MeshStandardMaterial({ color: C(0x86bfe0), roughness: 0.06, metalness: 0.45, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    cafe: [std(0xf6c9d0, 0.9), std(0xbfe3ea, 0.9), std(0xfbe6a8, 0.9), std(0xd5e8c4, 0.9)], hull: [std(0x2f6fb5, 0.6), std(0xc5221f, 0.6), std(0xf2f2ee, 0.6)]
  };
  [RM.stream, RM.bank, RM.foam, RM.water, RM.mud, RM.ice].forEach(function (m) { if (m) NOMERGE.add(m); });   /* their colours follow the sky and the weather every frame */
  function scn(key, obj, x, z, baseY, o) {
    obj.position.set(x, baseY || 0, z); obj.userData.baseY = baseY || 0;
    if (o) for (var k in o) obj.userData[k] = o[k];
    obj.visible = false; scene.add(obj); regionScenery[key].push(obj); return obj;
  }
  function zAt(i, n, jit) { return -250 + (i + 0.5) * 308 / n + rnd(-(jit || 0), jit || 0); }
  /* scenery that repeats (js_world3.js: flock) belongs to a region like any other roadside object */
  function stand(k, geo, list, o) { var im = flock(geo, (o && o.mat) || kitMat, list, o); im.visible = false; scene.add(im); regionScenery[k].push(im); return im; }
  /* trees of the region's own mix at [x, z, scale, kind?]: one draw call per kind and shape, coarser beyond the shadows */
  function woods(k, list, o) {
    var by = {}, id, e; list.forEach(function (q) { id = (q[3] || pickKind(k)) + '/' + ((Math.random() * TREE_VAR) | 0); (by[id] = by[id] || []).push([q[0], q[1], rnd(0, 6.28), q[2]]); });
    for (id in by) { e = id.split('/'); stand(k, treeGeo(e[0], +e[1]), by[id], { lod: treeGeo(e[0], +e[1], true), drop: o }); }
  }
  var rockGeos = {};
  function rockShape(pal, top, tall, v, small) {   /* small: a pebble in the water, one plain stone */
    var id = pal + top + tall + v + (small ? 's' : ''); return rockGeos[id] || (rockGeos[id] = replay(911 + v * 77 + pal.length, function () { return part(function (r) { if (small) { r.rock(0, 0.14 * tall, 0, 1.15, 0.95 * tall, 1.05, pal, top, 1, v); return; } r.rock(0, 0.14 * tall, 0, 1.15, 0.95 * tall, 1.05, pal, top, 3, v); r.rock(v % 2 ? 1.05 : -0.95, 0.05, 0.5, 0.5, 0.5 * tall, 0.55, pal, top, 2, v * 2); if (tall > 1) r.rock(-0.5, 0.1, -0.9, 0.8, 0.7 * tall, 0.7, pal, top, 2, v * 3); }); }));
  }
  /* rocks at [x, z, size]; tall: how much they rear up */
  function rocks(k, pal, top, tall, list, o) { [0, 1, 2].forEach(function (v) { var l = list.filter(function (q, i) { return i % 3 === v; }).map(function (q) { return [q[0], q[1], rnd(0, 6.28), q[2]]; }); if (l.length) stand(k, rockShape(pal, top, tall, v), l, { drop: o }); }); }
  function boulder(r, mat) { var m = shadowed(new T.Mesh(rockShape(mat === RM.rockB ? 'brown' : 'grey', '', 0.9, (Math.random() * 3) | 0, r < 0.6), kitMat)); m.scale.setScalar(r); m.rotation.y = rnd(0, 6.28); return m; }
  /* a country house, its front to +z: rendered walls with windows and a door, a ribbed metal or tiled roof with deep eaves, a plinth and a step.
     o: wall, roof (colours), snow (on the roof), wood (dark timber walls) */
  WKit.prototype.house = function (w, d, h, o) {
    var x0 = -w / 2, z1 = d / 2, n = Math.max(2, Math.round(w / 2.5)), bw = w / n, t = linC(o.wall), lo = litC(t, 0.82), rise = d * 0.3 + 0.3, ov = 0.6, i, m = 1 + ((n - 1) / 2 | 0), R = linC(o.roof), ns = Math.round((w + 1) / 0.42), sw = (w + 1) / ns, y0 = 0.28, self = this;
    this.box(w + 0.24, y0, d + 0.24, 0, 0, 0, [0x8d8a82, 0xb9b5aa]);
    for (i = 0; i < n; i++) {
      var a = x0 + i * bw, b = a + bw, door = i === m - 1;
      this.quad([a, y0, z1], [b, y0, z1], [b, h, z1], [a, h, z1], [lo, t], door ? W0[4] : W0[i % 2]); if (door) { this.quad([a + bw / 2 - 0.5, y0, z1 + 0.03], [a + bw / 2 + 0.5, y0, z1 + 0.03], [a + bw / 2 + 0.5, y0 + 2, z1 + 0.03], [a + bw / 2 - 0.5, y0 + 2, z1 + 0.03], 0xffffff, DOOR); this.box(1.5, 0.16, 0.8, a + bw / 2, 0, z1 + 0.5, 0xb5b0a4); }
      this.quad([b, y0, -z1], [a, y0, -z1], [a, h, -z1], [b, h, -z1], [lo, t], W0[i % 3 ? 4 : 1]);
    }
    [-1, 1].forEach(function (s) {
      self.quad([s * w / 2, y0, s * z1], [s * w / 2, y0, 0], [s * w / 2, h, 0], [s * w / 2, h, s * z1], [lo, t], W0[1]); self.quad([s * w / 2, y0, 0], [s * w / 2, y0, -s * z1], [s * w / 2, h, -s * z1], [s * w / 2, h, 0], [lo, t], W0[4]);
      self.quad([s * w / 2, h, s * z1], [s * w / 2, h, -s * z1], [s * w / 2, h + rise - 0.1, -0.01 * s], [s * w / 2, h + rise - 0.1, 0.01 * s], [t, litC(t, 1.05)]);
      var ez = s * (z1 + ov), ey = h - rise * ov / (z1) + 0.1;
      for (i = 0; i < ns; i++) { var p = -(w + 1) / 2 + i * sw, q = p + sw, c = litC(R, i % 2 ? 1.06 : 0.9), cl = o.snow ? 0xdfe8f0 : litC(c, 0.86), ch = o.snow ? 0xf8fbfd : litC(c, 1.14); if (s > 0) self.quad([p, ey, ez], [q, ey, ez], [q, h + rise + 0.1, 0], [p, h + rise + 0.1, 0], [cl, ch]); else self.quad([q, ey, ez], [p, ey, ez], [p, h + rise + 0.1, 0], [q, h + rise + 0.1, 0], [cl, ch]); }
      if (s > 0) self.quad([-(w + 1) / 2, ey - 0.02, ez], [-(w + 1) / 2, h + rise + 0.02, 0], [(w + 1) / 2, h + rise + 0.02, 0], [(w + 1) / 2, ey - 0.02, ez], 0x5a5148); else self.quad([(w + 1) / 2, ey - 0.02, ez], [(w + 1) / 2, h + rise + 0.02, 0], [-(w + 1) / 2, h + rise + 0.02, 0], [-(w + 1) / 2, ey - 0.02, ez], 0x5a5148);
      self.box(w + 1.04, 0.16, 0.08, 0, ey - 0.1, ez, o.snow ? 0xf4f8fb : litC(R, 0.7));
    });
    this.box(w + 1.1, 0.16, 0.3, 0, h + rise + 0.02, 0, o.snow ? 0xffffff : litC(R, 0.78)); return this;
  };
  function jars(k, x, z, n) { for (var i = 0; i < n; i++) { var s = 0.7 + 0.5 * hash3(i, n, 2); k.lathe([[0.2 * s, 0, 0x4a2c1c], [0.34 * s, 0.3 * s, 0x7a4a2e], [0.3 * s, 0.62 * s, 0x8f5a38], [0.22 * s, 0.7 * s, 0x5a3724], [0.24 * s, 0.76 * s, 0x6b432b], [0, 0.82 * s, 0x6b432b]], 10, x + (i % 3) * 0.72, 0, z + ((i / 3) | 0) * 0.72, 0x7a4a2e, { soft: true }); } }   /* 장독: soy-sauce jars in the yard */
  var ROOFS = [0x3f73a8, 0xc8643a, 0x4a5058, 0x4f8a68, 0x9a4a3c], WALLC = [0xf6eedc, 0xe8dcc6, 0xf2f0ea, 0xe4d2bc];
  /* mountains (graphics upgrade 6): ridged massifs with a few summits along a spine, gullies darker and crests lighter, trees giving way to
     rock (or snow). A handful of shapes is shared by all of them and one material draws them all: lit like everything else, then faded
     into the very sky behind them, more with distance and at the foot, so they stand in the air instead of on a line */
  var massifs = {}, massifU = { uFar: { value: 230 } }, massifMat = new T.MeshLambertMaterial({ vertexColors: true, fog: false });
  massifMat.onBeforeCompile = function (sh) {
    T.Material.prototype.onBeforeCompile.call(this, sh);
    sh.uniforms.uFar = massifU.uFar; sh.uniforms.tSoftM = { value: softTex }; ['uHor', 'uMid', 'uTop', 'uDark', 'uDim'].forEach(function (k) { sh.uniforms[k + 'M'] = skyU[k]; });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMtW, vMtO;').replace('#include <fog_vertex>', 'vMtO = position; vMtW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\n#include <fog_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFar;\nuniform vec3 uHorM, uMidM, uTopM, uDarkM;\nuniform float uDimM;\nuniform sampler2D tSoftM;\nvarying vec3 vMtW, vMtO;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n\t{ vec2 wn = texture2D( tSoftM, vMtO.xz * 2.6 + vMtO.y * 0.7 ).rg; diffuseColor.rgb *= 0.74 + 0.34 * wn.g + 0.2 * wn.r; }')
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n\t{\n\t\tvec3 mv = vMtW - cameraPosition; float ml = length( mv ), mh = max( mv.y / ml, 0.0 );\n\t\tvec3 ms = mix( mix( uHorM, uMidM, smoothstep( 0.0, 0.2, mh ) ), uTopM, smoothstep( 0.1, 0.7, mh ) );\n\t\tfloat mk = clamp( ml / ( uFar * 4.6 ), 0.08, 1.0 ); mk = max( mk, ( 1.0 - smoothstep( -4.0, 46.0, vMtW.y ) ) * clamp( ml / uFar, 0.0, 1.0 ) * 0.5 );\n\t\tgl_FragColor.rgb = mix( uDarkM, mix( gl_FragColor.rgb, ms, mk ), uDimM );\n\t}');
  };
  massifMat.customProgramCacheKey = function () { return 'massif'; };
  function massif(kind, hex, v) {
    var key = kind + hex + v; if (massifs[key]) return massifs[key];
    var R = 14, S = 44, N = 64, A = tileNoise(N, N, 5, 5, 1), D = tileNoise(N, N, 13, 13, 2, 0.5), th = rnd(0, 3.14), pk = [[0, 0, 1, 1]], pos = [], col = [], idx = [], H = [], i, j, top = 0;
    for (i = 0; i < 3; i++) { var pd = rnd(0.28, 0.5) * (i % 2 ? -1 : 1) * (i > 1 ? 0.6 : 1); pk.push([Math.cos(th) * pd + rnd(-0.1, 0.1), Math.sin(th) * pd + rnd(-0.1, 0.1), rnd(0.5, 0.86), rnd(0.48, 0.66)]); }
    function smp(F, x, z) { var u = (x * 0.5 + 0.5) * (N - 1), w = (z * 0.5 + 0.5) * (N - 1), a = clamp(u | 0, 0, N - 2), b = clamp(w | 0, 0, N - 2), p = u - a, q = w - b; return lerp(lerp(F[b * N + a], F[b * N + a + 1], p), lerp(F[b * N + N + a], F[b * N + N + a + 1], p), q); }
    function crest(x, z) { return 1 - Math.abs(2 * smp(A, x, z) - 1) * 1.35; }
    function ht(x, z) {
      var h = 0, k, p, q;
      for (k = 0; k < pk.length; k++) { p = pk[k]; q = Math.max(0, 1 - Math.sqrt(((x - p[0]) * (x - p[0]) + (z - p[1]) * (z - p[1])) / (p[3] * p[3]) + 0.018)); h = Math.max(h, p[2] * Math.pow(q, 1.2)); }
      return h * (0.56 + 0.52 * crest(x, z)) + (1 - Math.abs(2 * smp(D, x, z) - 1) - 0.5) * 0.12 * Math.min(1, h * 3);
    }
    var base = C(hex), rockC = kind === 'snow' ? C(0x8496aa) : C(0x8e8a80), hiC = kind === 'snow' ? C(0xf6fafd) : (kind === 'rock' ? C(0xa8a294) : base.clone().lerp(C(0xc2c68e), 0.42)), loC = kind === 'snow' ? C(0x7f9aa0) : base.clone().multiplyScalar(0.55), c = new T.Color();
    for (j = 0; j <= R; j++) for (i = 0; i < S; i++) {
      var rr = j / R, an = (i + (j % 2) * 0.5) / S * 6.28318, x = Math.cos(an) * rr, z = Math.sin(an) * rr, h = ht(x, z) * (1 - Math.pow(rr, 6)), e = 0.02;
      var sx = (ht(x + e, z) - ht(x - e, z)) / (2 * e) * 0.8, sz = (ht(x, z + e) - ht(x, z - e)) / (2 * e) * 0.8, st = 1 - 1 / Math.sqrt(1 + sx * sx + sz * sz), g = clamp(crest(x, z), 0, 1);
      top = Math.max(top, h); pos.push(x, h, z);
      if (kind === 'snow') { c.copy(loC).lerp(hiC, clamp(h * 4.5 - 0.35 + g * 0.3, 0, 1)).lerp(rockC, clamp((st - 0.3) * 2.6, 0, 0.75) * clamp(h * 3, 0, 1)); }
      else { c.copy(loC).lerp(base, clamp(g * 1.3, 0, 1)).lerp(hiC, clamp((h - 0.25) * 1.1, 0, 1) * (0.35 + 0.65 * g)).lerp(rockC, clamp((st - (kind === 'rock' ? 0.2 : 0.34)) * 3, 0, kind === 'rock' ? 0.8 : 0.5) * clamp(h * 2.4 - 0.5, 0, 1)); }
      col.push(c.r, c.g, c.b);
    }
    for (i = 1; i < pos.length; i += 3) pos[i] /= top;
    for (j = 0; j < R; j++) for (i = 0; i < S; i++) {
      var a = j * S + i, b = j * S + (i + 1) % S, d = a + S, f = b + S;
      if (j % 2) idx.push(a, b, f, a, f, d); else idx.push(a, b, d, b, f, d);
    }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    geo.boundingSphere = new T.Sphere(new T.Vector3(0, 0.3, 0), 1.9);
    return (massifs[key] = geo);
  }
  function mount(key, x, z, r, h, hex) {
    var m = new T.Mesh(massif(key === 'snow' ? 'snow' : key === 'mountain' ? 'rock' : 'wood', hex, (Math.random() * 3) | 0), massifMat);
    r *= 1.35; m.scale.set(r, h * 1.15, r * rnd(0.85, 1.1)); m.rotation.y = rnd(0, 6.28);
    var ax = Math.max(Math.abs(x), r * 1.02 + 26); x = x < 0 ? -ax : ax;   /* the foot of a ridge always stays clear of the road, so the road never runs through it */
    return scn(key, m, x, z, -3, { period: 900, wrapZ: 150 });
  }

  /* --- 한울 도심: an avenue of ginkgos in gold, each in its own pit in the pavement --- */
  (function () {
    var av = along(22, 308, [[-13.7, 3, 0], [13.7, 3, 0]]); woods('city', av.map(function (q) { return [q[0] + rnd(-0.15, 0.15), q[1] + rnd(-0.5, 0.5), rnd(0.86, 1.06)]; }), true);
    stand('city', part(function (b) { b.box(1.4, 0.07, 1.4, 0, 0.02, 0, 0x9a958a); b.box(1.12, 0.02, 1.12, 0, 0.085, 0, 0x6a5844); }), av, { flat: true, drop: true });
    /* paving from the pavement to the shop fronts and round the backs of the buildings */
    stand('city', part(function (b) { b.quad([0, 0, 2.75], [6, 0, 2.75], [6, 0, -2.75], [0, 0, -2.75], 0xc6c2b8); b.quad([6, 0, 2.75], [32, 0, 2.75], [32, 0, -2.75], [6, 0, -2.75], 0xaeaca4); b.quad([0.9, 0.004, 2.75], [1.02, 0.004, 2.75], [1.02, 0.004, -2.75], [0.9, 0.004, -2.75], 0xa9a59b); b.quad([0.9, 0.004, -2.69], [6, 0.004, -2.69], [6, 0.004, -2.75], [0.9, 0.004, -2.75], 0xb4b0a6); }), along(5.5, 308, [[15.2, 0, 0, 1, 0.01], [-15.2, 0, Math.PI, 1, 0.01]]), { flat: true, drop: true, shear: true });
  })();

  /* --- 들녘 시골길: rice paddies, farmhouses with coloured metal roofs, vinyl greenhouses, utility poles, silage bales --- */
  (function () {
    var i, j, s, g, k = 'country';
    for (i = 0; i < 14; i++) [-1, 1].forEach(function (sd) {
      [[34.5, 38], [73.5, 38]].forEach(function (row, ri) {
        g = new T.Group();
        var r = Math.random(), pl = new T.Mesh(new T.PlaneGeometry(row[1], 20.6), r < 0.6 ? RM.paddyG : (r < 0.85 ? RM.paddyY : RM.paddyW)); pl.rotation.x = -Math.PI / 2; pl.receiveShadow = true; g.add(pl);
        var rd = new T.Mesh(new T.BoxGeometry(row[1], 0.22, 0.5), RM.ridge); rd.position.set(0, 0.05, 10.6); g.add(rd);
        if (!ri) { var r2 = new T.Mesh(new T.BoxGeometry(0.5, 0.22, 20.6), RM.ridge); r2.position.set(sd * 19.2, 0.05, 0); g.add(r2); }
        scn(k, g, sd * row[0], -250 + i * 22 + 11, 0.03);
      });
    });
    for (i = 0; i < 6; i++) {
      s = i % 2 ? 1 : -1; g = new T.Group();
      var yard = new T.Mesh(new T.PlaneGeometry(15, 13), RM.yard); yard.rotation.x = -Math.PI / 2; yard.position.y = 0.04; yard.receiveShadow = true; g.add(yard);
      var hk = new WKit(true), rf = pick(ROOFS); hk.at(s * 1.5, 0, 0, -s * Math.PI / 2).house(rnd(7.5, 9), rnd(5, 6), rnd(2.8, 3.1), { wall: pick(WALLC), roof: rf }); hk.at(-s * 3.6, 0, -4.4, -s * Math.PI / 2).house(3.4, 3, 2.2, { wall: 0xd8cbb4, roof: pick(ROOFS) });
      hk.at(-s * 4.6, 0, 4.2, rnd(0, 6), 0.9).add(treeGeo('persimmon', i % 2), 0, 0, 0, null); hk.at(); jars(hk, -s * 3 - 0.7, 0.2, 5); for (j = 0; j < 7; j++) if (j !== 3) { hk.box(0.24, 0.95, 1.7, -s * 7.2, 0, -5.4 + j * 1.8, [0xa39a88, 0xd9cfba]); hk.box(0.4, 0.1, 1.8, -s * 7.2, 0.95, -5.4 + j * 1.8, 0x5c6066); }
      g.add(hk.mesh()); scn(k, g, s * rnd(24, 30), zAt(i, 6, 8), 0.02);
    }
    /* vinyl greenhouses: ribbed, milky tunnels with a door at each end */
    stand(k, part(function (b) {
      for (var j = 0; j < 3; j++) { for (var q = 0; q < 13; q++) for (var a = 0; a < 9; a++) { var a0 = a / 9 * Math.PI, a1 = (a + 1) / 9 * Math.PI, z0 = 13 - q * 2, x = j * 6.6 - 6.6, c0 = mixC(0xb9cfc8, 0xf4f8f5, Math.sin(a0)), c1 = mixC(0xb9cfc8, 0xf4f8f5, Math.sin(a1)); b.quad([x + Math.cos(a0) * 3, Math.sin(a0) * 2.7, z0], [x + Math.cos(a0) * 3, Math.sin(a0) * 2.7, z0 - 1.86], [x + Math.cos(a1) * 3, Math.sin(a1) * 2.7, z0 - 1.86], [x + Math.cos(a1) * 3, Math.sin(a1) * 2.7, z0], [c0, c1]); b.quad([x + Math.cos(a0) * 3.05, Math.sin(a0) * 2.75, z0 - 1.86], [x + Math.cos(a0) * 3.05, Math.sin(a0) * 2.75, z0 - 2], [x + Math.cos(a1) * 3.05, Math.sin(a1) * 2.75, z0 - 2], [x + Math.cos(a1) * 3.05, Math.sin(a1) * 2.75, z0 - 1.86], 0x9fb4b2); }
        [1, -1].forEach(function (s) { for (var a = 0; a < 9; a++) { var a0 = a / 9 * Math.PI, a1 = (a + 1) / 9 * Math.PI, A = [j * 6.6 - 6.6 + Math.cos(a0) * 3, Math.sin(a0) * 2.7, s * 13], B = [j * 6.6 - 6.6 + Math.cos(a1) * 3, Math.sin(a1) * 2.7, s * 13], O = [j * 6.6 - 6.6, 0, s * 13], M2 = [j * 6.6 - 6.6, 0.01, s * 13]; if (s > 0) b.quad(O, A, B, M2, 0xdfeae5); else b.quad(O, B, A, M2, 0xdfeae5); } b.box(1.3, 2, 0.1, j * 6.6 - 6.6, 0, s * 13.02, [0x9ab4ae, 0xc4d6d0]); }); }
    }), [0, 1, 2, 3].map(function (i) { return [(i % 2 ? -1 : 1) * 42, zAt(i, 4, 14) + 30, 0, 1, 0.02]; }), { flat: true });
    /* concrete utility poles: cross-arms, insulators, a transformer on every other one, wires sagging to the next */
    stand(k, part(function (b) {
      b.tube([[0, -0.1, 0, 0.19], [0, 4, 0, 0.16], [0, 9, 0, 0.12]], 8, 0x9a9b96, 0xc9cac4); [[8.4, 1.1], [7.6, 0.8]].forEach(function (q) { b.box(q[1] * 2, 0.1, 0.1, 0, q[0], 0, 0x7d868c); [-1, 1].forEach(function (s) { b.cyl(0.06, 0.05, 0.2, 6, s * (q[1] - 0.08), q[0] + 0.1, 0, 0xe6e2d8); for (var z = 0; z < 4; z++) { var y0 = q[0] + 0.3 - 0.9 * (1 - Math.pow(z / 2 - 1, 2)), y1 = q[0] + 0.3 - 0.9 * (1 - Math.pow((z + 1) / 2 - 1, 2)); b.rod(s * (q[1] - 0.08), y0, -z * 11, s * (q[1] - 0.08), y1, -(z + 1) * 11, 0.022, 0x3a3f44, 3); } }); });
      b.cyl(0.27, 0.27, 0.8, 10, 0.42, 6.3, 0, [0x7d888f, 0xb4bdc2]); b.box(0.4, 0.08, 0.1, 0.25, 6.5, 0, 0x6d777e);
    }), along(44, 308, [[12.9, 0, 0]]), { flat: true });
    woods(k, along(38.5, 308, [[-14.2, 0, 1], [14.6, 19, 1]]).map(function (q) { return [q[0] + rnd(-0.6, 0.6), q[1] + rnd(-5, 5), rnd(0.85, 1.15)]; }));
    /* silage bales in white wrap, in loose groups on the stubble */
    var bl = []; for (i = 0; i < 6; i++) { var bx0 = (i % 2 ? -1 : 1) * rnd(20, 30), bz = zAt(i, 6, 16) + 15; for (j = 0; j < 4; j++) bl.push([bx0 + (j % 2) * 2.4 + rnd(-0.4, 0.4), bz + ((j / 2) | 0) * 2.2 + rnd(-0.4, 0.4), rnd(-0.4, 0.4), 1, 0.03]); }
    stand(k, baleGeo(), bl);
    stand(k, part(function (b) {   /* 허수아비 */
      b.rod(0, 0, 0, 0, 2.2, 0, 0.05, 0x8a5f3a, 5); b.rod(-0.85, 1.62, 0, 0.85, 1.62, 0, 0.04, 0x8a5f3a, 5); b.cbox(0.62, 0.8, 0.24, 0.08, 0, 1.05, 0, [0xa8402e, 0xd9604a]); [-1, 1].forEach(function (s) { b.cbox(0.5, 0.24, 0.2, 0.06, s * 0.5, 1.5, 0, [0xb84a36, 0xd9604a]); }); b.lathe([[0, 1.86], [0.16, 1.92], [0.2, 2.08], [0.14, 2.24], [0, 2.3]], 10, 0, 0, 0, 0xe9d3a4, { soft: true }); b.lathe([[0.42, 2.2, 0xc9a24c], [0.18, 2.3, 0xdcb860], [0.1, 2.52, 0xe6c673], [0, 2.55, 0xe6c673]], 12, 0, 0, 0, 0xdcb860, { soft: true });
    }), [[-18, zAt(0, 2, 30), 0.3], [18, zAt(1, 2, 30), -0.3]]);
    for (i = 0; i < 8; i++) mount(k, (i % 2 ? 1 : -1) * rnd(150, 270), -700 + i * 112 + rnd(-30, 30), rnd(70, 115), rnd(38, 72), i % 3 ? 0x4f8a5c : 0x3f7a6c);
  })();

  /* --- 산속 임도: a forest track; trees crowd the road, boulders and log piles line it --- */
  (function () {
    var i, k = 'offroad';
    woods(k, Array.from({ length: 92 }, function (q, i) { var sd = i % 2 ? 1 : -1; return [sd * (i % 3 === 0 ? rnd(12.6, 15) : rnd(16, 40)), zAt(i, 92, 3), rnd(0.95, 1.45)]; }));
    rocks(k, 'grey', 'moss', 0.8, Array.from({ length: 18 }, function (q, i) { return [(i % 2 ? 1 : -1) * rnd(12.2, 20), zAt(i, 18, 7), rnd(0.8, 2.1)]; }));
    stand(k, part(function (b) { [[-0.4, 0.3], [0.32, 0.3], [-0.04, 0.9]].forEach(function (p, i) { logShape(b, p[0], p[1], 0, 4.2, 0.33, Math.PI / 2, i); }); [-1.4, 1.4].forEach(function (z) { b.rod(0.75, 0, z, 0.75, 0.9, z, 0.06, 0x6b4a30, 5); b.rod(-0.82, 0, z, -0.82, 0.9, z, 0.06, 0x6b4a30, 5); }); }), [0, 1, 2, 3].map(function (i) { return [(i % 2 ? 1 : -1) * 12.9, zAt(i, 4, 20) + 20, 0]; }));
    stand(k, part(function (b) { b.rod(0, 0, 0, 0, 2.1, 0, 0.09, 0x7a5638, 6); b.prism([[-0.75, 0], [0.6, 0], [0.88, 0.2], [0.6, 0.4], [-0.75, 0.4]], 0.1, 0.05, 1.45, 0.1, [0x9a6b42, 0xc4935e]); b.box(0.9, 0.06, 0.02, -0.05, 1.62, 0.16, 0xf4ecd8); }), [0, 1, 2].map(function (i) { return [(i % 2 ? -1 : 1) * 12, zAt(i, 3, 30), 0]; }));
    for (i = 0; i < 9; i++) mount(k, (i % 2 ? 1 : -1) * rnd(95, 210), -700 + i * 100 + rnd(-30, 30), rnd(60, 105), rnd(46, 88), i % 3 ? 0x356a44 : 0x42765a);
  })();

  /* --- 눈 덮인 고갯길: snow-capped pines, snowbanks beyond the guardrail, cabins with lit windows, white ridges --- */
  var snowStakes = new T.Group(); scene.add(snowStakes);
  (function () {
    var i, k = 'snow';
    woods(k, Array.from({ length: 48 }, function (q, i) { return [(i % 2 ? 1 : -1) * (i % 3 === 0 ? rnd(16.4, 18) : rnd(18.5, 38)), zAt(i, 48, 3), rnd(0.8, 1.2)]; }));
    /* ploughed snow: one unbroken ridge along each side, the same 22 m shape end to end */
    stand(k, part(function (b) {
      var N = 14, R = [[1.75, -0.1], [1.35, 0.34], [0.75, 0.78], [0.1, 0.95], [-0.6, 0.72], [-1.2, 0.3], [-1.6, -0.1]], id = b.p.length / 3, i, j;
      for (i = 0; i <= N; i++) R.forEach(function (q, j) { var a = i / N * TAU, w = vnoise(Math.cos(a) * 2 + 5, j * 0.5, Math.sin(a) * 2 + 5), h = q[1] > 0 ? q[1] * (0.72 + 0.6 * w) : q[1]; b.v(q[0] * (0.88 + 0.26 * w), h, 11 - i / N * 22, q[0] * 0.6 + (w - 0.5), 1.0, (vnoise(Math.cos(a) * 2 + 9, j, Math.sin(a) * 2) - 0.5) * 0.9, mixC(0xc3d3e3, 0xfdfeff, sat(h * 1.3 + 0.1))); });
      for (i = 0; i < N; i++) for (j = 0; j < 6; j++) { var a = id + i * 7 + j; b.i.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
    }), along(22, 308, [[-14, 0, Math.PI], [14, 7, 0]]), { flat: true });
    rocks(k, 'grey', 'snow', 1, Array.from({ length: 12 }, function (q, i) { return [(i % 2 ? 1 : -1) * rnd(17, 26), zAt(i, 12, 9), rnd(0.9, 2)]; }));
    stand(k, part(function (b) { b.house(7.4, 5.4, 2.9, { wall: 0xb98a5e, roof: 0xf4f8fb, snow: true }); b.box(0.7, 1.7, 0.7, 2.2, 3.7, -0.9, [0x7a5a4a, 0xa07a64]); b.box(0.84, 0.16, 0.84, 2.2, 5.4, -0.9, 0xf6fafc); }, true), [0, 1, 2].map(function (i) { var s = i % 2 ? 1 : -1; return [s * rnd(23, 28), zAt(i, 3, 30), -s * Math.PI / 2]; }), { mat: wallMat });
    snowStakes.add(flock(part(function (b) { b.lathe([[0.055, 0, WH], [0.055, 0.8, WH], [0.06, 0.8, 0xe2482f], [0.06, 1.15, 0xe2482f], [0.055, 1.15, WH], [0.055, 1.5, WH], [0.06, 1.5, 0xe2482f], [0.05, 1.9, 0xe2482f], [0, 1.92, 0xe2482f]], 7, 0, 0, 0, WH); }), kitMat, along(22, 308, [[-11.95, 0, 0], [11.95, 0, 0]]), { drop: true })); snowStakes.visible = false;
    for (i = 0; i < 9; i++) mount(k, (i % 2 ? 1 : -1) * rnd(120, 250), -700 + i * 100 + rnd(-30, 30), rnd(70, 120), rnd(62, 115), i % 3 ? 0xdfe8f0 : 0xc3d2e0);
  })();

  /* --- 해안도로 and 동해안 도로: the sea on one side behind a line of tetrapods, boats and lighthouses; rocks, pines and cafés on the
     land side. One builder for both: sd is the sea's side (-1 left, 1 right), the land is on the other --- */
  var seaTex = noiseTex(0.9); seaTex.repeat.set(44, 30);
  var seaMat = new T.MeshStandardMaterial({ map: seaTex, color: C(0x2f86b0), roughness: 0.22, metalness: 0.35 }), seaC = C(0x2f86b0);
  var seaStrip = strip(-316, 600, -0.03, seaMat, true); seaStrip.visible = false;
  /* after dark: one halo picture for every light that is not a street lamp (lighthouses, cafés) */
  var haloMat = nightOnly(new T.MeshBasicMaterial({ map: texGlow, color: C(0xffe2a0), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false, side: T.DoubleSide })); nightGlows.push({ material: haloMat });
  function tetraShape(v) {   /* 테트라포드: four tapering legs from one centre, each with a rounded foot; three of them tumbled together */
    return replay(40 + v, function () { return part(function (b) { [[-0.9, 0.55, -0.5], [0.9, 0.6, 0.4], [0, 1.35, 0]].forEach(function (p) {
      var e = new T.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)); [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].forEach(function (d) { kW.set(d[0], d[1], d[2]).normalize().applyEuler(e); var x = kW.x, y = kW.y, z = kW.z; b.tube([[p[0], p[1], p[2], 0.42], [p[0] + x * 0.95, p[1] + y * 0.95, p[2] + z * 0.95, 0.27], [p[0] + x * 1.02, p[1] + y * 1.02, p[2] + z * 1.02, 0.18], [p[0] + x * 1.03, p[1] + y * 1.03, p[2] + z * 1.03, 0.01]], 7, y < 0 ? 0x9a9d9c : 0xb4b6b2, y < -0.3 ? 0x7f8485 : 0xdcdcd5); });
    }); }); });
  }
  function boat(b, c) {   /* a small fishing boat: a hull with a rising bow, a white wheelhouse, a mast with its lamp */
    var S = [[-3.2, 0.95, 0.85, 0.2], [-1.5, 1.12, 0.82, 0.05], [0.5, 1.15, 0.86, 0], [2.2, 0.9, 1.05, 0.05], [3.4, 0.45, 1.3, 0.3], [4.1, 0.03, 1.5, 0.8]], i, W = 0xf6f5ef, lo = litC(c, 0.72);
    for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { var p = S[i], q = S[i + 1], A = [s * p[1] * 0.62, p[3], -p[0]], B = [s * q[1] * 0.62, q[3], -q[0]], D = [s * p[1], p[2], -p[0]], E = [s * q[1], q[2], -q[0]], D2 = [s * p[1] * 1.03, p[2] + 0.16, -p[0]], E2 = [s * q[1] * 1.03, q[2] + 0.16, -q[0]], F = [s * p[1] * 0.85, p[2] - 0.05, -p[0]], G = [s * q[1] * 0.85, q[2] - 0.05, -q[0]]; if (s > 0) { b.quad(A, B, E, D, [lo, c]); b.quad(D, E, E2, D2, W); b.quad(D2, E2, G, F, 0xc9b48e); b.quad(F, G, [0, q[2] - 0.05, -q[0]], [0, p[2] - 0.05, -p[0]], 0xb89a6c); } else { b.quad(B, A, D, E, [lo, c]); b.quad(E, D, D2, E2, W); b.quad(E2, D2, F, G, 0xc9b48e); b.quad(G, F, [0, p[2] - 0.05, -p[0]], [0, q[2] - 0.05, -q[0]], 0xb89a6c); } });
    b.quad([-0.59, 0.2, 3.2], [0.59, 0.2, 3.2], [0.95, 0.99, 3.2], [-0.95, 0.99, 3.2], [lo, c]);
    b.cbox(1.35, 1.25, 1.7, 0.08, 0, 0.78, 1.3, [0xd9d8d0, W]); b.box(1.38, 0.42, 1.2, 0, 1.4, 1.22, [0x3f5a6c, 0x7f9fb2]); b.cbox(1.6, 0.12, 2.1, 0.05, 0, 2.02, 1.25, c); b.rod(0, 2, 1.4, 0, 3.9, 1.4, 0.05, 0xc9ced1, 5); b.rod(0, 3.6, 1.4, 0, 1.5, -2.9, 0.015, 0x5a6167, 3); b.box(0.5, 0.05, 0.05, 0, 3.4, 1.4, 0xc9ced1); b.lathe([[0.12, 0], [0.16, 0.12], [0, 0.25]], 7, 0, 3.86, 1.4, 0xff8a2a, { soft: true }); [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) b.lathe([[0.1, 0], [0.16, 0.12], [0.1, 0.26], [0, 0.28]], 7, s * 1.14, 0.45, -1.4 + i * 1.3, 0xf08a3a, { soft: true }); });
  }
  [['coast', -1], ['coastE', 1]].forEach(function (cs) {
    var i, g, k = cs[0], sd = cs[1], land = -sd;
    [0, 1].forEach(function (v) { stand(k, tetraShape(v), Array.from({ length: 11 }, function (q, i) { return [sd * rnd(16.6, 19.2), zAt(i, 11, 3) + v * 14, rnd(0, 6), rnd(0.9, 1.15), -0.15]; }), { drop: true }); });
    for (i = 0; i < 5; i++) { var bk = new WKit(); boat(bk, [0x2f74b0, 0xc9402f, 0xf0eee6, 0x2f8f88, 0xe09a2e][i]); g = bk.mesh(null, true); g.rotation.y = rnd(-0.6, 0.6) + (sd > 0 ? Math.PI : 0); g.scale.setScalar(rnd(1, 1.35)); scn(k, g, sd * rnd(32, 110), zAt(i, 5, 20), -0.3, { bob: rnd(0, 6) }); }
    /* a breakwater with a lighthouse at its end */
    var lz2 = [0, 1].map(function (i) { return zAt(i, 2, 30); });
    stand(k, part(function (b) {
      b.prism([[-2.2, -0.4], [2.2, -0.4], [1.6, 0.85], [-1.6, 0.85]], 27, sd * 13.5, 0, 0, [0x7f8483, 0xcfd0c9], { ry: Math.PI / 2 }); b.box(27, 0.5, 0.35, sd * 13.5, 0.85, -1.3, 0xdcdcd4); b.lathe([[2.4, 0.85, 0xb4b5af], [2.2, 1.3, 0xdcdcd4], [0, 1.3, 0xdcdcd4]], 16, sd * 25, 0, 0, 0xcfd0c9);
      b.lathe([[1.35, 1.3, 0xd9d6cc], [1.18, 3.6, WH], [1.18, 3.6, 0xd8402e], [1.04, 5.6, 0xe0503a], [1.04, 5.6, WH], [0.88, 8.2, WH], [1.35, 8.5, 0xe4e1d8], [1.35, 8.75, 0xe4e1d8], [0.62, 8.75, 0x4a5a64], [0.62, 9.9, 0xffe9b0], [0.95, 9.95, 0xd8402e], [0.5, 10.5, 0xe0503a], [0.08, 10.8, 0xe0503a], [0, 11.3, 0xe0503a]], 16, sd * 25, 0, 0, WH);
      for (var q = 0; q < 10; q++) { var a = q / 10 * 6.283; b.box(0.05, 0.5, 0.05, sd * 25 + Math.cos(a) * 1.28, 8.75, Math.sin(a) * 1.28, 0xe8e6de); } b.box(0.62, 1.5, 0.2, sd * 25, 1.3, 1.24, [0x2f5f86, 0x4a86b4]);
    }), lz2.map(function (z) { return [sd * 16.4, z, 0]; }), { drop: true });
    for (i = 0; i < 5; i++) mount(k, sd * rnd(190, 360), -700 + i * 180 + rnd(-40, 40), rnd(28, 60), rnd(14, 30), 0x3f7a56);
    rocks(k, 'warm', 'moss', 1.15, Array.from({ length: 12 }, function (q, i) { return [land * rnd(19, 32), zAt(i, 12, 8), rnd(1.1, 2.3)]; }), true);
    woods(k, Array.from({ length: 22 }, function (q, i) { return [land * rnd(16.6, 36), zAt(i, 22, 6), rnd(0.9, 1.3)]; }), true);   /* 해송: black pines by the sea */
    /* cafés: a lit glass front with a terrace, parasols and a sign that face the road */
    var CV = [[], [], []]; for (i = 0; i < 5; i++) CV[i % 3].push([land * (17.6 + rnd(0, 3)), zAt(i, 5, 10), land > 0 ? 0 : Math.PI]);
    CV.forEach(function (l, v) {
      stand(k, part(function (b) {
        var w = 8 + v, h = 3.9, d = 9, t = [0xf4ecdc, 0xdfe9ec, 0xf3dcd2][v], u = linC(t), ac = [0x2f7a5a, 0x33659c, 0xc8503c][v], n = v === 1 ? 2 : 1, y = 0;
        for (; y < n; y++) { var y0 = y * h, o = y * 1.6; if (y) for (var q = 0; q < 3; q++) b.quad([o, y0, (q - 1.5) * 3], [o, y0, (q - 0.5) * 3], [o, y0 + 3.05, (q - 0.5) * 3], [o, y0 + 3.05, (q - 1.5) * 3], 0xffffff, W1[q % 2]); else b.quad([o, y0, -d / 2], [o, y0, d / 2], [o, y0 + 3.05, d / 2], [o, y0 + 3.05, -d / 2], 0xffffff, SHOPS[1]); b.quad([o, y0 + 3.05, -d / 2], [o, y0 + 3.05, d / 2], [o, y0 + h, d / 2], [o, y0 + h, -d / 2], t); [1, -1].forEach(function (s) { var a = s > 0 ? o : w, c = s > 0 ? w : o; b.quad([a, y0, s * d / 2], [c, y0, s * d / 2], [c, y0 + h, s * d / 2], [a, y0 + h, s * d / 2], [litC(u, 0.8), u], W0[4]); }); b.box(w - o + 0.7, 0.24, d + 0.7, (w + o) / 2 - 0.1, y0 + h, 0, [0xe2ded4, 0xfbfaf4]); }
        signBox(b, FASCIA[10], 4, 0, 3.02, 0); b.box(3.4, 0.16, d + 1, -1.6, 0.02, 0, [0x8a5f3a, 0xc39a68]); for (y = -2; y < 3; y++) b.box(0.06, 0.8, 0.06, -3.2, 0.18, y * 2.3, 0xf4f2ea); b.box(0.08, 0.08, d + 0.4, -3.2, 0.98, 0, 0xf4f2ea);
        [-2.7, 2.7].forEach(function (z) { b.rod(-1.9, 0.18, z, -1.9, 2.5, z, 0.04, 0xf0eee6, 5); b.lathe([[1.25, 2.15, ac], [0.6, 2.5, litC(ac, 1.3)], [0, 2.72, 0xf6f4ee]], 8, -1.9, 0, z, ac); b.lathe([[0.42, 0.86], [0.42, 0.92], [0, 0.92]], 10, -1.9, 0, z, 0xf6f4ee); [-0.7, 0.7].forEach(function (x) { b.box(0.36, 0.42, 0.36, -1.9 + x, 0.18, z, 0xb98a5a); }); });
      }, true), l, { mat: wallMat, drop: true });
    });
    /* only lit after dark */
    var hq = new T.PlaneGeometry(1, 1); stand(k, hq, lz2.map(function (z) { return [sd * 41.4, z + 1, 0, 9, 9.4]; }), { mat: haloMat, flat: true, glow: true, drop: true });
    for (i = 0; i < 4; i++) mount(k, land * rnd(150, 260), -700 + i * 225 + rnd(-40, 40), rnd(70, 110), rnd(36, 64), 0x4f8a5c);
  });

  /* --- 한울 고속도로: median barrier with the opposite carriageway beyond it, a sound wall on the right, gantry signs, toll gates --- */
  var hwParts = [];
  (function () {
    var i, k = 'highway';
    /* the median: a concrete barrier with a joint every 11 m and green anti-glare slats; the sound wall: posts, a concrete foot, tinted panels */
    hwParts.push(flock(part(function (b) { b.prism([[-0.3, 0], [0.3, 0], [0.3, 0.12], [0.14, 0.42], [0.1, 0.95], [-0.1, 0.95], [-0.14, 0.42], [-0.3, 0.12]], 10.94, 0, 0, 0, [0x8f918e, 0xd8d9d2]); for (var z = -5; z < 6; z += 1.1) b.box(0.24, 0.42, 0.05, 0, 0.95, z, [0x3f7a62, 0x6fae90], { ry: 0.5 }); b.box(0.23, 0.12, 0.1, 0, 0.62, 0, 0xffa030); }), kitMat, along(11, 308, [[-8.8, 0, 0]])));
    hwParts.push(flock(part(function (b) {
      b.box(0.36, 1.25, 11, 0, 0, 0, [0x8b8e8c, 0xc9cac4]); for (var j = 0; j < 3; j++) { var z = -5.5 + j * 3.667; b.box(0.2, 4.3, 0.2, 0, 0, z, [0x6f7c84, 0xa9b6bd]); b.box(0.08, 1.35, 3.5, 0, 1.25, z + 1.83, [0x5c988c, 0x86bdb0]); b.box(0.06, 1.35, 3.5, 0, 2.62, z + 1.83, [0x9ac8cd, 0xbfe0e4]); b.box(0.12, 0.08, 3.6, 0, 2.58, z + 1.83, 0xdfe6e8); } b.box(0.24, 0.12, 11, 0, 4.0, 0, 0xdfe6e8);
    }), kitMat, along(11, 308, [[15.9, 0, 0]]), { drop: true, shear: true, flat: true }));
    hwParts.forEach(function (m) { m.visible = false; if (!m.parent) scene.add(m); });
    var opp = strip(-23.6, 16.2, -0.02, roadMat, true); opp.visible = false; hwParts.push(opp);   /* the opposite carriageway */
    (function (uv) { for (var q = 0; q < uv.count; q++) uv.setX(q, uv.getX(q) * 4); })(opp.geometry.attributes.uv);   /* four lanes: one asphalt tile each */
    woods(k, Array.from({ length: 16 }, function (q, i) { return [rnd(19, 36), zAt(i, 16, 6), rnd(0.95, 1.3)]; }).concat(Array.from({ length: 12 }, function (q, i) { return [-rnd(35, 50), zAt(i, 12, 8), rnd(1, 1.35)]; })), true);
    stand(k, part(function (b) { b.cbox(0.12, 1.0, 0.1, 0.02, 0, 0, 0, [0xcfcec8, 0xf8f7f2]); b.box(0.13, 0.14, 0.11, 0, 0.78, 0, 0xff8a2a); b.box(0.14, 0.05, 0.12, 0, 0.97, 0, 0x3a4046); }), along(22, 308, [[11.9, 0, 0]]), { drop: true });   /* marker posts with reflectors */
    for (i = 0; i < 8; i++) mount(k, (i % 2 ? 1 : -1) * rnd(140, 260), -700 + i * 112 + rnd(-30, 30), rnd(70, 115), rnd(30, 60), i % 3 ? 0x4f8a5c : 0x3f7a6c);
  })();
  /* traffic on the other side of the median; built the first time the expressway is shown, because the vehicle models are defined later in the file */
  var hwCarsMade = false;
  function hwCars() {
    if (hwCarsMade) return; hwCarsMade = true;
    for (var i = 0; i < 7; i++) {
      /* they never turn or stop, so each is melted into one shape; only its lamps stay apart, for the night */
      var e = buildEnemy(i % 3 === 2 ? 'cbus' : 'civ'), src = e.g, body = shadowed(new T.Mesh(carShape(e), e.body)), oc = new T.Group(), glow = []; src.updateMatrixWorld(true); oc.add(body); src.traverse(function (c) { if (c.isSprite) glow.push(c); }); glow.forEach(function (c) { oc.attach(c); }); oc.rotation.y = Math.PI;
      scn('highway', oc, -19.6 - (i % 3) * 4, -250 + i * 44 + rnd(-10, 10), 0, { onc: 27 + (i % 3) * 3 });
    }
  }
  /* --- 산악 험로: a rock wall on the left, guard stones and a drop on the right, big ridges close by --- */
  var guardStones = new T.Group(); scene.add(guardStones);
  (function () {
    var i, k = 'mountain';
    /* the rock wall: one 77 m length whose two ends match. Buttresses and clefts, ledge above ledge, grass on the shelves and along the top;
       each block keeps some of its own flat face, so it reads as split stone, but no edge is hard */
    stand(k, part(function (b) {
      var N = 42, M = 13, i, j, P = [], a, w, G = ROCKC.grey;
      function at(i, j) { return P[((i % N) + N) % N][clamp(j, 0, M)]; }
      for (i = 0; i < N; i++) {
        a = i / N * TAU; var cx = Math.cos(a), cz = Math.sin(a), h = 9 + 10 * vnoise(cx * 2.2 + 4, 0, cz * 2.2 + 4), cleft = Math.abs(vnoise(cx * 4.2 + 7, 0, cz * 4.2) - 0.5) * 2; P.push([]);
        for (j = 0; j <= M; j++) { w = j / M; var l5 = w * 4.6 + 0.5 * vnoise(cx * 3, 2, cz * 3), st = Math.floor(l5) + smooth((l5 % 1) * 3.2 - 2.1); P[i].push([Math.min(-12.9, -12.6 - 1.5 * st - 3.2 * (1 - Math.min(1, cleft * 1.7)) * (0.4 + w) + 1.7 * (vnoise(cx * 7, j * 0.9, cz * 7) - 0.5) - (j > 11 ? (j - 11) * 7 : 0)), j ? Math.min(h, w * 1.12 * h) + 0.8 * (vnoise(cx * 8, j, cz * 8 + 3) - 0.5) : -0.4]); }
      }
      function nrm(i, j) { var A = at(i + 1, j), B = at(i - 1, j), u = at(i, j + 1), d = at(i, j - 1), tx = A[0] - B[0], ty = A[1] - B[1], tz = -3.67, vx = u[0] - d[0], vy = u[1] - d[1]; wV.set(-tz * vy, tz * vx, tx * vy - ty * vx).normalize(); if (wV.x < 0) wV.negate(); return [wV.x, wV.y, wV.z]; }
      for (i = 0; i < N; i++) for (j = 0; j < M; j++) {
        var c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(function (q) { var p = at(q[0], q[1]); return [p[0], p[1], 38.5 - q[0] * 77 / N]; }), f, id = b.p.length / 3, bed = vnoise(i * 0.21, j * 0.8, 5); kW.set(c[1][0] - c[0][0], c[1][1] - c[0][1], c[1][2] - c[0][2]); kP.set(c[3][0] - c[0][0], c[3][1] - c[0][1], c[3][2] - c[0][2]); kW.cross(kP).normalize(); if (kW.x < 0) kW.negate(); f = [kW.x, kW.y, kW.z];
        c.forEach(function (p, q) {
          var n = nrm(i + (q === 1 || q === 2 ? 1 : 0), j + (q > 1 ? 1 : 0)), ny = lerp(n[1], f[1], 0.22), up = (j + (q > 1 ? 1 : 0)) / M, col = mixC(G[0], G[1], sat(0.2 + up * 1.3 + 0.3 * bed)); col = mixC(col, G[2], sat(ny * 0.9 + 0.2 * Math.sin(p[1] * 2.1))); col = mixC(col, 0x94806a, 0.3 * bed); if (ny > 0.5 || j > 11) col = mixC(col, 0x809a5a, j > 11 ? 0.95 : sat((ny - 0.5) * 4)); if (j === 11) col = mixC(col, 0x809a5a, q > 1 ? 0.95 : 0.2);
          b.v(p[0], p[1], p[2], lerp(n[0], f[0], 0.22), ny, lerp(n[2], f[2], 0.22), col);
        });
        b.i.push(id, id + 1, id + 2, id, id + 2, id + 3);
      }
      for (i = 0; i < 4; i++) { a = at(i * 10 + 4, 12); b.at(a[0] - 1.5, a[1] - 0.3, 38.5 - (i * 10 + 4) * 77 / N, i, 0.65 + 0.3 * hash3(i, 1, 1)).add(treeGeo(i % 3 === 1 ? 'maple' : 'pine', i % 2, true), 0, 0, 0, null); }
      b.at();
    }), along(77, 308, [[0, 0, 0]]), { flat: true });
    rocks(k, 'grey', 'moss', 0.9, Array.from({ length: 12 }, function (q, i) { return [rnd(14, 24), zAt(i, 12, 8), rnd(0.9, 2)]; }));
    woods(k, Array.from({ length: 24 }, function (q, i) { return [rnd(14.5, 36), zAt(i, 24, 7), rnd(0.8, 1.25)]; }));
    guardStones.add(flock(part(function (b) { b.cbox(0.52, 0.72, 1.5, 0.12, 0, -0.04, 0, [0x5f5d57, 0x99968c]); b.quad([-0.27, 0.36, -0.2], [-0.27, 0.36, 0.2], [-0.27, 0.52, 0.2], [-0.27, 0.52, -0.2], 0xffb040); }), kitMat, along(5.5, 308, [[11.8, 0, 0]]))); guardStones.visible = false;
    for (i = 0; i < 10; i++) mount(k, i % 3 === 0 ? -rnd(70, 120) : rnd(80, 190), -700 + i * 90 + rnd(-30, 30), rnd(70, 120), rnd(70, 130), i % 2 ? 0x5d6f5a : 0x6f7f76);
  })();
  /* --- 개울길: a stream runs along the right of the track; willows, reeds and stepping stones --- */
  var streamStrip = loopGroup(120, false); streamStrip.visible = false;   /* filled the first time the creek region is shown: winding tiles of running water */
  (function () {
    var i, k = 'creek';
    woods(k, Array.from({ length: 28 }, function (q, i) { var r = i % 3 === 0; return [(r ? 1 : -1) * (r ? rnd(27, 40) : rnd(13.2, 34)), zAt(i, 28, 5), rnd(0.85, 1.2)]; }));
    [0, 1].forEach(function (v) {   /* reeds: a clump of leaning blades with brown heads */
      stand(k, replay(60 + v, function () { return part(function (b) { for (var j = 0; j < 13; j++) { var x = rnd(-0.7, 0.7), z = rnd(-0.7, 0.7), h = rnd(1.0, 1.9), lx = rnd(-0.35, 0.35), lz = rnd(-0.35, 0.35); b.tube([[x, -0.05, z, 0.05], [x + lx * 0.4, h * 0.6, z + lz * 0.4, 0.035], [x + lx, h, z + lz, 0.008]], 3, 0x5a7a34, 0xb4c864); if (j % 4 === 0) b.tube([[x + lx * 0.7, h * 0.86, z + lz * 0.7, 0.05], [x + lx, h * 1.1, z + lz, 0.045]], 5, 0x7a4e2c, 0x9a6a3e); } }); }), Array.from({ length: 11 }, function (q, i) { return [rnd(13.6, 14.6) + (i % 2) * 10.5, zAt(i, 11, 6) + v * 14, rnd(0, 6), rnd(0.85, 1.2)]; }), { flat: true });
    });
    rocks(k, 'brown', 'moss', 0.75, Array.from({ length: 16 }, function (q, i) { return [rnd(15, 24.5), zAt(i, 16, 8), rnd(0.4, 1.0)]; }));
    stand(k, part(function (b) {   /* a plank footbridge over the stream */
      for (var j = 0; j < 22; j++) b.box(0.46, 0.09, 1.7, -5.25 + j * 0.5, 0.5 + 0.35 * Math.sin((j + 0.5) / 22 * Math.PI), 0, j % 3 ? 0xb48858 : 0x9a7044); [-1, 1].forEach(function (s) { b.tube([[-5.6, 0.3, s * 0.7, 0.12], [-2.8, 0.62, s * 0.7, 0.12], [0, 0.74, s * 0.7, 0.12], [2.8, 0.62, s * 0.7, 0.12], [5.6, 0.3, s * 0.7, 0.12]], 6, 0x7a5638, 0x7a5638); b.tube([[-5.2, 1.35, s * 0.82, 0.05], [0, 1.72, s * 0.82, 0.05], [5.2, 1.35, s * 0.82, 0.05]], 5, 0x8a6242, 0x8a6242); [-5.1, -2.6, 0, 2.6, 5.1].forEach(function (x) { b.box(0.1, 1.05, 0.1, x, 0.42 + 0.35 * Math.cos(x / 5.6 * 1.57), s * 0.82, 0x8a6242); }); });
    }), [[19.5, zAt(0, 2, 40), 0], [19.5, zAt(1, 2, 40), 0]]);
    for (i = 0; i < 8; i++) mount(k, (i % 2 ? 1 : -1) * rnd(130, 240), -700 + i * 112 + rnd(-30, 30), rnd(70, 110), rnd(40, 70), i % 3 ? 0x4f8a5c : 0x5a8468);
  })();

  /* --- lane lines and wheel tracks are drawn by the road's own shader (js_fx3.js): what this region has is set here --- */
  var roadU = { uMark: { value: 1 }, uPaint: { value: 1 }, uRoll: { value: 0 }, uTrack: { value: 0 }, uTrackC: { value: new T.Color() } };
  var streamC = C(0x4f93b5), foamC = C(0xeef6f8);
  var skyLin = new T.Color(), ZLOSS = { mud: 0.22, water: 0.14 }, snowTrackC = C(0x3f444c), mudC = C(0x4a3a28), iceC = C(0x86bfe0);

  /* --- what the road itself looks like up close: cracks, patches and skid marks on asphalt; humps, loose stones and damp patches on dirt and gravel; lumps of packed snow. One merged mesh per material, looping with the road --- */
  var detMat = {
    crack: new T.MeshStandardMaterial({ color: 0x000000, roughness: 1, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    patch: new T.MeshStandardMaterial({ color: 0x000000, roughness: 1, transparent: true, opacity: 0.14, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    light: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    solid: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true }),
    solidOut: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true })
  }, roadDetail = {}, DET_P = 120;
  function buildDetail(key) {
    var R = REGIONS[key], A = { crack: [], patch: [], light: [], solid: [], solidOut: [] }, CL = { solid: [], solidOut: [] }, lg = loopGroup(DET_P, false), k, i, copies = [-480, -360, -240, -120, 0];
    function flat(name, cx, cz, w, l, ang) {
      var c = Math.cos(ang), s = Math.sin(ang), hx = w / 2, hz = l / 2, q = [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].map(function (p) { return [cx + p[0] * c - p[1] * s, cz + p[0] * s + p[1] * c]; });
      A[name].push(q[0][0], 0.012, q[0][1], q[2][0], 0.012, q[2][1], q[1][0], 0.012, q[1][1], q[1][0], 0.012, q[1][1], q[2][0], 0.012, q[2][1], q[3][0], 0.012, q[3][1]);
    }
    function tri(name, ax, ay, az, bx0, by, bz, cx, cy, cz, sh) { A[name].push(ax, ay, az, bx0, by, bz, cx, cy, cz); for (var q = 0; q < 3; q++) CL[name].push(sh, sh, sh); }
    function dome(name, cx, cz, rx, rz, h, sh) {
      var n = 7, j, a0, a1, m = 0.55;
      for (j = 0; j < n; j++) {
        a0 = j / n * 6.283; a1 = (j + 1) / n * 6.283;
        var x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1), lit = sh * (0.84 + 0.2 * Math.cos((a0 + a1) / 2 - 0.9));   /* one side in light, the other in shade: that is what makes it read as a hump */
        tri(name, cx, h, cz, cx + x1 * rx * m, h * 0.72, cz + z1 * rz * m, cx + x0 * rx * m, h * 0.72, cz + z0 * rz * m, sh * 0.99);
        tri(name, cx + x0 * rx * m, h * 0.72, cz + z0 * rz * m, cx + x1 * rx * m, h * 0.72, cz + z1 * rz * m, cx + x1 * rx, 0, cz + z1 * rz, lit);
        tri(name, cx + x0 * rx * m, h * 0.72, cz + z0 * rz * m, cx + x1 * rx, 0, cz + z1 * rz, cx + x0 * rx, 0, cz + z0 * rz, lit);
      }
    }
    function pebble(name, cx, cz, s, sh) {
      var a = rnd(0, 6.28), j, p = [];
      for (j = 0; j < 4; j++) p.push([cx + Math.cos(a + j * 1.571) * s * rnd(0.7, 1.2), cz + Math.sin(a + j * 1.571) * s * rnd(0.7, 1.2)]);
      for (j = 0; j < 4; j++) tri(name, cx, s * 0.75, cz, p[(j + 1) % 4][0], 0, p[(j + 1) % 4][1], p[j][0], 0, p[j][1], sh * (0.85 + 0.1 * j));
    }
    /* which lanes are what: [x from, x to, surface] */
    var bands = R.base ? [[-7.9, 7.9, R.base]] : (key === 'country' ? [[-3.9, 3.9, 'asphalt'], [-7.9, -4.4, 'dirt'], [4.4, 7.9, 'dirt']] : [[-7.9, 7.9, key === 'snow' ? 'snow' : 'asphalt']]);
    copies.forEach(function (z0) {
      /* the same chunk five times: the random numbers are replayed, so every copy is alike and the loop has no seam */
      var seed = 9173 + key.length * 131, rn = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, R2 = function (a, b) { return a + (b - a) * rn(); };
      bands.forEach(function (bd) {
        var x0 = bd[0], x1 = bd[1], wd = (x1 - x0) / 15.8, kind = bd[2], out = key === 'country' && kind === 'dirt' ? 'solidOut' : 'solid', n, j, cx, cz, a, l, s;
        /* asphalt is left clean: the answers are read against it. Elsewhere stones and lumps lie where no wheel runs: on the crowns between the tracks and lanes */
        if (kind === 'asphalt') return;
        var spot = function () { cx = [-8, -6, -4, -2, 0, 2, 4, 6, 8][(rn() * 9) | 0] + R2(-0.38, 0.38); cz = z0 + R2(0, DET_P); return cx > x0 && cx < x1; };
        if (kind === 'snow') { for (n = 0; n < 22; n++) if (spot()) dome(out, cx, cz, R2(0.2, 0.55), R2(0.3, 0.9), R2(0.04, 0.09), R2(1.02, 1.1)); }
        else for (n = 0; n < Math.round((kind === 'gravel' ? 130 : 60) * wd); n++) { s = rn() < 0.12 ? R2(0.12, 0.2) : R2(0.05, 0.11); if (spot()) pebble(out, cx, cz, s, kind === 'gravel' ? R2(0.85, 1.25) : R2(0.75, 1.05)); }
      });
    });
    for (k in A) {
      if (!A[k].length) continue;
      var g = new T.BufferGeometry(), pos = new Float32Array(A[k]), nor = new Float32Array(pos.length), v = 0, ax, ay, az, bx1, by1, bz1, nx, ny, nz, ln;
      for (i = 0; i < pos.length; i += 9) {   /* flat-shaded normals: the facets are what make a hump read as a hump */
        ax = pos[i + 3] - pos[i]; ay = pos[i + 4] - pos[i + 1]; az = pos[i + 5] - pos[i + 2]; bx1 = pos[i + 6] - pos[i]; by1 = pos[i + 7] - pos[i + 1]; bz1 = pos[i + 8] - pos[i + 2];
        nx = ay * bz1 - az * by1; ny = az * bx1 - ax * bz1; nz = ax * by1 - ay * bx1; ln = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
        for (v = 0; v < 3; v++) { nor[i + v * 3] = nx / ln; nor[i + v * 3 + 1] = ny / ln; nor[i + v * 3 + 2] = nz / ln; }
      }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
      if (CL[k]) g.setAttribute('color', new T.BufferAttribute(new Float32Array(CL[k]), 3));
      var mesh = new T.Mesh(g, detMat[k]); mesh.receiveShadow = true; mesh.frustumCulled = false; if (CL[k]) mesh.material.side = T.DoubleSide; lg.add(mesh);
    }
    lg.visible = false; return lg;
  }
  function setRegion(key) {
    var k, i, list, on;
    region = REGIONS[key] || REGIONS.city;
    if (!roadDetail[region.key]) roadDetail[region.key] = buildDetail(region.key);
    if (region.key === 'creek' && !streamStrip.children.length) {
      var tile = bake(ribbon(120, 3.9, 0, 4.5, 60, 21));
      [-420, -300, -180, -60, 60].forEach(function (z, ti) { var cp = ti ? tile.clone() : tile; cp.position.set(19.6, 0, z); streamStrip.add(cp); });
    }
    for (k in roadDetail) roadDetail[k].visible = k === region.key;
    if (region.key === 'highway') hwCars();
    for (k in regionScenery) { list = regionScenery[k]; on = k === region.key; for (i = 0; i < list.length; i++) list[i].visible = on; }
    sceneryNow = regionScenery[region.key];
    roadU.uMark.value = region.marks === 'city' ? 1 : region.marks === 'country' ? 2 : 0;
    roadMat.map = region.base || region.key === 'snow' ? earthMap : roadTex; roadOutMat.map = region.marks === 'country' ? earthMap : roadMat.map;
    for (i = 0; i < sideRails.length; i++) sideRails[i].visible = region.rail;
    for (i = 0; i < sideKerbs.length; i++) sideKerbs[i].visible = region.kerb;
    posts.visible = region.rail; lamps.visible = region.lamps; snowStakes.visible = region.key === 'snow';
    seaStrip.visible = !!region.sea; if (region.sea) { seaStrip.position.x = region.sea * 196; seaU.uSeaSide.value = region.sea; }
    for (i = 0; i < hwParts.length; i++) hwParts[i].visible = region.key === 'highway';
    guardStones.visible = region.key === 'mountain'; streamStrip.visible = region.key === 'creek';
  }
  /* material colours for the region at the current time of day, then darkened by rain or whitened by snow */
  var dayRoad = PRESETS.day.road, tintC = new T.Color(), tmpC = new T.Color(), snowC = C(0xf2f6fa), wetK = 0, roadRefl = 0;
  function regionColors(dt, wet, cover) {
    var R = region, i, o, tk, list = sceneryNow;
    tintC.setRGB(cur.road.r / dayRoad.r, cur.road.g / dayRoad.g, cur.road.b / dayRoad.b);
    skyLin.copy(scene.background).convertSRGBToLinear();   /* the background is drawn as it is; a material has to aim at its linear value to match it */
    if (!R.groundC) { groundMat.color.copy(cur.ground); roadMat.color.copy(cur.road); roadOutMat.color.copy(cur.road); walkMat.color.copy(cur.walk); shoulderMat.color.copy(cur.road).multiplyScalar(0.78); }
    else {
      groundMat.color.copy(R.groundC).multiply(tintC).multiplyScalar(1 - 0.3 * cur.night);
      roadMat.color.copy(R.roadC).multiply(tintC); roadOutMat.color.copy(R.roadOutC).multiply(tintC);
      shoulderMat.color.copy(R.shoulderC).multiply(tintC); walkMat.color.copy(R.walkC).multiply(tintC);
    }
    wetK = lerp(wetK, wet, 1 - Math.exp(-dt * 1.5));
    if (wetK > 0.01) {
      roadMat.color.multiplyScalar(1 - 0.36 * wetK * (1 - 0.5 * cur.night)); roadOutMat.color.multiplyScalar(1 - 0.3 * wetK * (1 - 0.5 * cur.night)); shoulderMat.color.multiplyScalar(1 - 0.28 * wetK);
      groundMat.color.multiplyScalar(1 - 0.14 * wetK); walkMat.color.multiplyScalar(1 - 0.2 * wetK);
    }
    /* how much the road reflects the sky (graphics upgrade): a wet road strongly, a dry one a little after dark */
    roadRefl = clamp(wetK * 1.05 + cur.night * 0.16, 0, 1) * (1 - cover);
    if (typeof roadWetU !== 'undefined') roadWetU.value = wetK * (1 - cover) * (1 - tunK);   /* puddles (js_fx3.js) */
    roadMat.roughness = roadOutMat.roughness = 0.85 - 0.6 * roadRefl;
    roadMat.envMapIntensity = roadOutMat.envMapIntensity = roadRefl * 0.85;
    if (cover > 0.01) {
      tmpC.copy(snowC).multiply(tintC);
      groundMat.color.lerp(tmpC, cover); walkMat.color.lerp(tmpC, cover); shoulderMat.color.lerp(tmpC, cover * 0.85); roadMat.color.lerp(tmpC, cover * 0.62); roadOutMat.color.lerp(tmpC, cover * 0.72);
    }
    /* wheel tracks: ruts in a dirt road, dark lines of bare asphalt through snow */
    tk = cover > 0.3 ? 1 : (R.tracks ? 2 : 0);
    roadU.uTrack.value = tk === 1 ? 0.38 * cover * (1 - tunK) : tk === 2 ? R.tracks.a * 0.62 : 0;
    if (tk) roadU.uTrackC.value.copy(tk === 1 ? snowTrackC : R.tracks.c).multiply(tintC);
    roadU.uPaint.value = 1 - 0.5 * cover; roadU.uRoll.value = dist % 720; massifU.uFar.value = envFogF;
    /* road detail takes the colour of the road it lies on, so it follows the hour, the rain and the snow; in a tunnel and at the lowest graphics setting it is left out */
    detMat.solid.color.copy(roadMat.color); detMat.solidOut.color.copy(roadOutMat.color);
    if (roadDetail[R.key]) roadDetail[R.key].visible = gfxNow !== 'low' && tunK < 0.5;
    detMat.crack.opacity = 0.34 * (1 - cover); detMat.patch.opacity = 0.14 * (1 - 0.5 * cover); detMat.light.opacity = 0.1 * (1 - cover) * (1 - 0.7 * wetK);
    flowTex.offset.y = (time * 0.55) % 1; RM.stream.color.copy(skyLin).lerp(streamC, 0.55).multiply(tintC); RM.bank.color.copy(roadMat.color).multiplyScalar(0.6); RM.foam.color.copy(foamC).multiply(tintC);
    /* standing water mirrors the sky, mud and ice take the light of the hour */
    RM.water.color.copy(skyLin).lerp(roadMat.color, 0.45); RM.mud.color.copy(mudC).multiply(tintC); RM.ice.color.copy(iceC).multiply(tintC);
    if (R.sea) { seaMat.color.copy(seaC).multiply(tintC); seaTex.offset.y = (dist / 14.667 + time * 0.03) % 1; seaTex.offset.x = (time * 0.012) % 1; }
    for (i = 0; i < list.length; i++) {
      o = list[i];
      if (o.userData.bob !== undefined) { o.rotation.z = Math.sin(time * 1.1 + o.userData.bob) * 0.06; o.rotation.x = Math.sin(time * 0.8 + o.userData.bob * 1.7) * 0.035; }   /* boats roll and pitch on the swell */
    }
  }

  /* --- what the wheels are on: region and lane first, then weather; a patch on the road (mud, water, ice) overrides both --- */
  var sfc = { key: 'asphalt', grip: 1, cap: 1, drag: 0, bump: 0 }, zoneNow = '', zoneSeen = '';
  function surfKey(x, d) {
    if (inTunnel(d)) return 'asphalt';
    var ax = Math.abs(x), k = 'asphalt';
    if (region.base) k = ax > 8.1 ? (region.verge || region.base) : region.base;
    else if (region.key === 'country') k = ax > 8.1 ? 'grass' : (ax > 4.15 ? 'dirt' : 'asphalt');
    if (snowCover > 0.35) return 'snow';
    if (weather.wet > 0.3) return k === 'asphalt' ? 'wet' : (k === 'dirt' ? 'wetdirt' : k);
    return k;
  }
  /* tyres: bought once, fitted per car. Each is better on one kind of surface and pays for it on another. grp: p = dry asphalt, w = wet, s = snow and ice, l = loose (dirt, gravel, grass, mud) */
  var SURF_GRP = { asphalt: 'p', wet: 'w', water: 'w', snow: 's', ice: 's', dirt: 'l', wetdirt: 'l', grass: 'l', mud: 'l', gravel: 'l' };
  var TIRES = {
    allseason: { name: '사계절 타이어', price: 0, color: 0x5a6068, desc: '기본 타이어. 어느 길에서나 무난하다', stat: '보정 없음',
      more: '모든 차량에 처음부터 달려 있는 타이어. 어느 노면에서도 손해도 이득도 없다.' },
    sport: { name: '스포츠 타이어', price: 500, color: 0xe53935, desc: '마른 아스팔트에서 잘 돌고 잘 선다. 젖은 길과 눈길, 흙길에서는 불리하다', stat: '마른 아스팔트 접지력 +12% · 젖은 길과 눈길 접지력 손실 1.3배 · 비포장 속도 상한 −8%',
      more: '마른 아스팔트에서 접지력이 12% 높아져 좌우 이동과 제동, 출발이 빨라진다. 대신 젖은 노면과 눈길에서는 접지력을 1.3배 더 잃고, 비포장에서는 속도 상한이 8% 낮아진다.',
      add: { p: 0.12 }, loss: { w: 1.3, s: 1.3 }, capMul: { l: 0.92 } },
    rain: { name: '레인 타이어', price: 400, color: 0x2f8fe0, desc: '젖은 길에서 접지력을 덜 잃고 물웅덩이를 잘 가른다', stat: '젖은 노면 접지력 손실 0.4배 · 물웅덩이 진입 속도 손실 절반',
      more: '깊은 배수 홈으로 젖은 노면과 물웅덩이에서 접지력 손실이 0.4배로 줄고, 물에 들어설 때 잃는 속도가 절반이 된다. 마른 길에서는 사계절 타이어와 같다.',
      loss: { w: 0.4 }, zone: { water: 0.5 } },
    winter: { name: '윈터 타이어', price: 500, color: 0x9ccbe6, desc: '눈길과 빙판에서 접지력을 덜 잃는다. 마른 길에서는 최고속도가 조금 줄어든다', stat: '눈길·빙판 접지력 손실 0.45배 · 눈길 속도 상한 +40% 회복 · 마른 아스팔트 속도 상한 −3%',
      more: '부드러운 고무와 잔 홈으로 눈길과 빙판에서 접지력 손실이 0.45배로 줄고, 눈길에서 깎인 속도 상한을 40% 되찾는다. 마른 아스팔트에서는 속도 상한이 3% 낮아진다.',
      loss: { s: 0.45 }, capGain: { s: 0.4 }, capMul: { p: 0.97 } },
    allterrain: { name: '올터레인 타이어', price: 600, color: 0x8a6a4a, desc: '흙길, 자갈, 풀밭, 진흙에서 빠르고 덜 흔들린다. 아스팔트에서는 조금 둔하다', stat: '비포장 속도 상한 +50% 회복 · 저항 0.6배 · 흔들림 0.7배 · 진흙 진입 손실 절반 · 아스팔트 접지력 −5%, 속도 상한 −4%',
      more: '굵은 블록 무늬로 비포장에서 깎인 속도 상한을 50% 되찾고, 추가 저항이 0.6배, 흔들림이 0.7배가 된다. 진흙에 들어설 때 잃는 속도도 절반이다. 아스팔트에서는 접지력이 5%, 속도 상한이 4% 낮아진다.',
      capGain: { l: 0.5 }, dragMul: { l: 0.6 }, bumpMul: { l: 0.7 }, zone: { mud: 0.5 }, add: { p: -0.05, w: -0.03 }, capMul: { p: 0.96, w: 0.96 } },
    runflat: { name: '런플랫 타이어', price: 450, color: 0xf2b01e, desc: '잔해와 포트홀을 밟아도 피해와 속도 손실이 적다', stat: '잔해·바위·포트홀 피해 0.4배 · 잔해로 잃는 속도 절반',
      more: '옆벽이 단단해 잔해, 자갈, 바위, 포트홀을 밟을 때 받는 피해가 0.4배가 되고 잃는 속도가 절반이 된다. 접지력은 사계절 타이어와 같다.',
      debris: 0.4 }
  };
  var TIRE_ORDER = ['allseason', 'sport', 'rain', 'winter', 'allterrain', 'runflat'], playerTire = 'allseason';
  function surfaceFor(car, x, d, zone, out, tire) {
    var k = zone || surfKey(x, d), s = SURF[k], rough = car.rough || 0, drv = car.spec.drive, loss = (drv === '사륜' ? 0.6 : (drv === '후륜' ? 1.15 : 1)) * (1 - 0.2 * rough), t = tire ? TIRES[tire] : null, g = SURF_GRP[k];
    if (t && t.loss && t.loss[g]) loss *= t.loss[g];
    out.key = k; out.grip = clamp(1 - (1 - s.grip) * loss, 0.12, 1); out.cap = s.cap + (1 - s.cap) * 0.5 * rough; out.drag = s.drag * (1 - 0.6 * rough); out.bump = s.bump * (1 - 0.5 * rough);
    if (t) {
      if (t.add && t.add[g]) out.grip = clamp(out.grip + t.add[g], 0.12, 1.12);
      if (t.capGain && t.capGain[g]) out.cap += (1 - out.cap) * t.capGain[g];
      if (t.capMul && t.capMul[g]) out.cap *= t.capMul[g];
      if (t.dragMul && t.dragMul[g]) out.drag *= t.dragMul[g];
      if (t.bumpMul && t.bumpMul[g]) out.bump *= t.bumpMul[g];
    }
    return out;
  }

  /* --- road objects of the new regions --- */
  /* a patch lying on the road; round ones are pinched into an ellipse row by row so they still bend with the hills */
  function flatPatch(w, l, mat, rows, round) {
    var geo = new T.PlaneGeometry(w, l, 2, rows), pos = geo.attributes.position, i, t;
    if (round) {
      var ph = Math.random() * 6, lean = (Math.random() - 0.5) * 0.5;
      for (i = 0; i < pos.count; i++) { t = pos.getY(i) / (l / 2); var wob = 0.78 + 0.22 * Math.sin(t * 5.3 + ph) + 0.1 * Math.sin(t * 11.7 + ph * 2); pos.setX(i, pos.getX(i) * Math.sqrt(Math.max(0.03, 1 - t * t)) * wob + lean * w * 0.25 * Math.sin(t * 3.1 + ph)); }
    }
    var m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.receiveShadow = true; return m;
  }
  function logShape(b, x, y, z, len, r, ry, seed) {   /* a felled trunk: dark bark, pale rings on the sawn ends */
    b.lathe([[0.001, -len / 2, 0xc9a26c], [r * 0.45, -len / 2, 0xe0bd88], [r * 0.45, -len / 2, 0xb98f5c], [r * 0.9, -len / 2, 0xdcb884], [r, -len / 2, 0x5a4030], [r * 1.04, -len * 0.2, 0x7a5840], [r * 0.96, len * 0.2, 0x6b4c36], [r, len / 2, 0x5a4030], [r * 0.9, len / 2, 0xdcb884], [r * 0.45, len / 2, 0xb98f5c], [0.001, len / 2, 0xe0bd88]], 11, x, y, z, 0x6b4c36, { rz: Math.PI / 2, ry: ry, turn: seed || 0 });
  }
  function baleGeo() { return part(function (b) { b.lathe([[0.001, -0.62, 0xd3dad6], [0.3, -0.62, 0xe4e9e5], [0.58, -0.6, 0xd9dfdb], [0.68, -0.5, 0xe6eae6], [0.68, 0.5, 0xf4f6f2], [0.58, 0.6, 0xd9dfdb], [0.3, 0.62, 0xe4e9e5], [0.001, 0.62, 0xd3dad6]], 16, 0, 0.67, 0, 0xf0f3ef, { rz: Math.PI / 2, soft: true }); [-0.3, 0, 0.3].forEach(function (x) { b.lathe([[0.688, -0.02], [0.688, 0.02]], 16, x, 0.67, 0, 0xcfd6d1, { rz: Math.PI / 2 }); }); }); }
  propSet('rock', 40, 3, function (v) { return [[rockShape('grey', 'moss', 0.8, v)]]; }, RM.rock);
  propSet('log', 24, 1, function () { return [[part(function (b) { logShape(b, 0, 0.35, 0, 3.3, 0.35, 0, 1); b.tube([[0.6, 0.5, 0, 0.09], [0.75, 0.95, 0.12, 0.05]], 6, 0x6b4c36, 0xc9a26c); b.crown(-0.7, 0.68, 0.06, [0.4, 0.1, 0.24], puffs(5, 0.55, 0.4, 0.5), 1, LEAF.green); })]]; }, RM.wood);
  propSet('bale', 30, 1, function () { return [[baleGeo()]]; }, RM.bale);
  propSet('snowpile', 30, 2, function (v) { return [[replay(15 + v, function () { return part(function (b) { heap(b, 1.35, 0.85, [0xb4c6d8, 0xe2ebf3, 0xffffff]); heap(b.at(0.7, 0, 0.5), 0.75, 0.5, [0xb4c6d8, 0xe2ebf3, 0xffffff]); }); })]]; }, RM.snow);
  propSet('rockpile', 14, 2, function (v) { return [[replay(21 + v, function () { return part(function (b) { heap(b, 1.7, 0.7, [0x5f5342, 0x86765e, 0xa39274]); for (var i = 0; i < 7; i++) { var a = i * 0.9, q = i < 5 ? 1.15 : 0.35, r = rnd(0.5, 0.95); b.rock(Math.cos(a) * q, i < 5 ? 0.3 : 0.95, Math.sin(a) * q, r, r * 0.8, r, i % 2 ? 'grey' : 'brown', '', 2, a); } }); })]]; });
  BUILD.mud = function () { var g = new T.Group(); g.add(flatPatch(3.6, 14.5, RM.mud, 22, true)); g.userData.baseY = 0; return g; };
  BUILD.puddle = function () { var g = new T.Group(); g.add(flatPatch(3.2, 9.5, RM.water, 18, true)); g.userData.baseY = 0; return g; };
  BUILD.ice = function () { var g = new T.Group(); g.add(flatPatch(3.7, 16.5, RM.ice, 24, true)); g.userData.baseY = 0; return g; };
  BUILD.ford = function () {
    var g = new T.Group(), rb = ribbon(23.6, 4.3, 0, 1.6); rb.rotation.y = Math.PI / 2; g.add(rb);   /* the same winding water, laid across the road */
    for (var i = 0; i < 10; i++) { var st = boulder(rnd(0.25, 0.5), RM.rockB); st.position.set(-10.5 + i * 2.3 + rnd(-0.5, 0.5), 0.1, (i % 2 ? 1 : -1) * rnd(4.4, 5)); g.add(st); }
    g.userData.baseY = 0; return g;
  };
  /* a speed hump: a low rounded ramp, yellow and white */
  propSet('hump', 8, 1, function () {
    return [[part(function (b) { var N = 14, w = 8.3 / N, P = [[0.65, 0.005], [0.42, 0.085], [0.16, 0.135], [-0.16, 0.135], [-0.42, 0.085], [-0.65, 0.005]], i, j; for (i = 0; i < N; i++) for (j = 0; j < 5; j++) { var x = -4.15 + i * w, lean = 0.22, p = P[j], q = P[j + 1], sh = [1, 1.04, 1.05, 0.98, 0.9][j], c = litC(i % 2 ? 0xf6f4ec : 0xffc21e, sh); b.quad([x - p[0] * lean, p[1], p[0]], [x + w - p[0] * lean, p[1], p[0]], [x + w - q[0] * lean, q[1], q[0]], [x - q[0] * lean, q[1], q[0]], c); } }), 0, { flat: true }]];
  });
  /* pothole: a broken bowl in the asphalt with a crumbling pale rim, and the ring of orange paint the road crew has sprayed round it */
  var holeMat = kitMat.clone(); holeMat.userData = {}; holeMat.polygonOffset = true; holeMat.polygonOffsetFactor = holeMat.polygonOffsetUnits = -2;
  propSet('pothole', 30, 3, function (v) {
    return [[replay(50 + v * 7, function () { return part(function (b) {
      var n = 18, i, j, sd = v * 3.7 + 1, R = [[0.001, 0x101114], [0.5, 0x191a1e], [0.72, 0x2a2b2f], [0.8, 0x54565a], [0.93, 0x8b8a84]], id = 0;
      R.forEach(function (q, j) { for (i = 0; i <= n; i++) { var a = (i % n) / n * TAU, w = 0.82 + 0.34 * vnoise(Math.cos(a) * 2 + sd, 0, Math.sin(a) * 2 + sd) + (j > 3 ? 0.1 * hash3(i % n, v, 5) : 0); b.v(Math.cos(a) * 1.0 * q[0] * w, 0.022, Math.sin(a) * 1.25 * q[0] * w, 0, 1, 0, linC(q[1])); } });
      for (j = 0; j < 4; j++) for (i = 0; i < n; i++) { var a = id + j * (n + 1) + i; b.i.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
      for (i = 0; i < n; i++) if (i % 3 !== 2) { var a0 = i / n * TAU, a1 = (i + 1) / n * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1); b.quad([c0 * 1.12, 0.02, s0 * 1.4], [c1 * 1.12, 0.02, s1 * 1.4], [c1 * 1.25, 0.02, s1 * 1.53], [c0 * 1.25, 0.02, s0 * 1.53], OR); }
      for (i = 0; i < 7; i++) { var a2 = rnd(0, 6.28); b.rock(Math.cos(a2) * rnd(0.7, 1.05), 0.05, Math.sin(a2) * rnd(0.9, 1.25), 0.1, 0.07, 0.1, 'grey', '', 1, a2); }
    }); }), holeMat, { flat: true }]];
  });
  /* a crate of parts to collect: bright yellow with a white star, under a soft beam that can be seen from far off */
  function star(b, r, z, col, o) { var p = [], i; for (i = 0; i < 10; i++) { var a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; p.push([Math.cos(a) * q, Math.sin(a) * q]); } b.prism(p, 0.05, o.x || 0, o.y, o.z || 0, col, { ry: o.ry || 0 }); }
  BUILD.cargo = function () {
    var b = new WKit(), beam = new T.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.28, depthWrite: false, fog: false }), gl = glowSprite(0xffd23d, 4, 0.5), Y = [0xe89a12, 0xffcb2e], i;
    b.cbox(1.2, 0.98, 1.2, 0.1, 0, 0.14, 0, Y); b.cbox(1.28, 0.16, 1.28, 0.05, 0, 0.98, 0, 0xffdc62); b.cbox(1.28, 0.14, 1.28, 0.05, 0, 0.1, 0, 0xd98a0c); for (i = 0; i < 4; i++) star(b, 0.34, 0, 0xffffff, { x: Math.sin(i * Math.PI / 2) * 0.61, z: Math.cos(i * Math.PI / 2) * 0.61, y: 0.6, ry: i * Math.PI / 2 });
    var col = new T.Mesh(new T.CylinderGeometry(0.1, 0.2, 9, 8, 1, true), beam); col.position.y = 5.6; gl.position.y = 0.8; return single([b.mesh(), col, gl]);
  };
  propSet('cottage', 12, 4, function (v) {
    return [[replay(80 + v * 13, function () { return part(function (b) {
      b.house(7 + v * 0.4, 5, 2.8, { wall: WALLC[v], roof: ROOFS[v] }); jars(b, 2.3, 3.0, 4);
      [[-4.4, -1.35], [0.45, 4.4]].forEach(function (q) { var w = q[1] - q[0], x = (q[0] + q[1]) / 2; b.box(w, 0.9, 0.24, x, 0, 4.3, [0xa39a88, 0xddd3be]); b.box(w + 0.12, 0.1, 0.42, x, 0.9, 4.3, 0x5c6066); b.box(w + 0.12, 0.08, 0.2, x, 1.0, 4.3, 0x4a4e54); }); [-1.45, 0.55].forEach(function (x) { b.box(0.26, 1.25, 0.32, x, 0, 4.3, [0xa39a88, 0xe4dac6]); });
      b.at(3.7, 0, 3.2, v, 0.5).add(treeGeo('persimmon', v % 2, true), 0, 0, 0, null); b.at();
    }, true); }), wallMat]];
  });
  /* a green direction sign: rounded white frame, the place and an arrow */
  var ROAD_SIGNS = {};
  function roadSign(text) {
    if (ROAD_SIGNS[text]) return ROAD_SIGNS[text];
    var c = document.createElement('canvas'), g = c.getContext('2d'), tx = new T.CanvasTexture(c); c.width = 512; c.height = 164; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    canvasFont('400 72px "Black Han Sans"', text, function () {
      g.fillStyle = '#1c7348'; g.fillRect(0, 0, 512, 164); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.roundRect(9, 9, 494, 146, 18); g.stroke(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fs = 74; do g.font = '400 ' + fs + 'px "Black Han Sans", "Noto Sans KR", system-ui, sans-serif'; while (g.measureText(text).width > 380 && --fs > 40); g.fillText(text, 226, 86);
      g.beginPath(); g.moveTo(458, 40); g.lineTo(484, 78); g.lineTo(467, 78); g.lineTo(467, 124); g.lineTo(449, 124); g.lineTo(449, 78); g.lineTo(432, 78); g.fill();
    }, tx);
    return (ROAD_SIGNS[text] = new T.MeshBasicMaterial({ map: tx }));
  }
  BUILD.gantry = function () {   /* a sign gantry over the expressway: tapered masts, a braced beam, green direction signs */
    var mat = fadeMat(), k = new WKit(), names = ['한울 12 km', '휴게소 2 km', '톨게이트 1 km', '출구 500 m'], i, P = [0x7f8b93, 0xc9d1d5];
    [-8.8, 12.0].forEach(function (x) { k.box(0.9, 0.5, 0.9, x, 0, 0, [0x8f918d, 0xc9cac3]); k.lathe([[0.26, 0.5], [0.17, 7.9], [0, 7.95]], 10, x, 0, 0, P); }); [7.75, 7.05].forEach(function (y) { [-0.28, 0.28].forEach(function (z) { k.box(20.8, 0.12, 0.12, 1.6, y, z, 0xaab4ba); }); });
    for (i = 0; i < 14; i++) k.rod(-8.6 + i * 1.47, i % 2 ? 7.1 : 7.8, 0.28, -7.13 + i * 1.47, i % 2 ? 7.8 : 7.1, 0.28, 0.035, 0x98a3aa, 4);
    var l = [k.mesh(mat)]; [-4, 4].forEach(function (x) { k = 0; l.push(signPlane(5.6, 1.8, x, 6.45, 0.42, roadSign(names[(Math.random() * names.length) | 0]))); }); return single(l, mat);
  };
  /* a toll gate: a white canopy with a blue edge on round columns, booths with lit windows on kerbed islands, striped noses */
  BUILD.tollgate = function () {
    var mat = fadeMat(), k = new WKit(), b = new WKit(), i; k.cbox(23, 0.7, 11, 0.12, 0, 6.35, 0, [0xc4c7c6, 0xf6f6f1]); k.box(23.1, 0.16, 11.1, 0, 6.32, 0, 0x2f6fae); k.box(20, 0.06, 8, 0, 6.29, 0, 0xdfe3e2); for (i = -2; i < 3; i++) k.box(0.5, 0.05, 7.4, i * 4.05 + (i < 0 ? 2 : i > 0 ? -2 : 2), 6.24, 0, 0xfff4d8); k.box(9.8, 1.7, 0.3, 0, 5.75, 5.4, 0xf2f2ec);
    [-8.1, -4, 0, 4, 8.1].forEach(function (x) {
      b.cbox(1.05, 0.3, 9, 0.06, x, 0, 0, [0x9a9b96, 0xd6d7d0]); b.cbox(0.94, 1.15, 2.3, 0.05, x, 0.28, 0, [0xc9ccca, 0xf4f4ee]); b.box(0.86, 0.85, 2.1, x, 1.4, 0, [0x5f7f92, 0xb4d2de]); [-1.05, 0, 1.05].forEach(function (z) { b.box(0.9, 0.86, 0.09, x, 1.4, z, 0xf4f4ee); }); b.cbox(1.1, 0.2, 2.6, 0.05, x, 2.24, 0, [0x24588f, 0x3f82c2]); b.lathe([[0.2, 0.3], [0.2, 6.35]], 10, x, 0, -2.1, [0xb4b9ba, 0xe8e9e4][1]);
      for (i = 0; i < 4; i++) b.lathe([[0.3, 0.3 + i * 0.22], [0.3, 0.52 + i * 0.22]], 10, x, 0, 4.0, i % 2 ? WH : OR); b.lathe([[0.3, 1.18], [0.18, 1.32], [0, 1.36]], 10, x, 0, 4.0, OR);
    });
    [-2, 2].forEach(function (x) { b.quad([x - 1.3, 0.02, 17], [x + 1.3, 0.02, 17], [x + 1.3, 0.02, -9], [x - 1.3, 0.02, -9], 0x2f6fae); });
    return single([k.mesh(mat), b.mesh(), signPlane(9, 1.3, 0, 6.6, 5.57, textMat('한울 톨게이트', '#ffffff', '#1a5fb4', 512, 74))], mat);
  };
  /* running water: a ribbon with wandering banks. Its ends are pinned (same width, same place, no slope), so any two pieces join without a seam; `dx` is how far it moves sideways over its length */
  /* long soft streaks along the current, a few of them catching the light */
  var flowTex = (function () {
    var W = 128, H = 256, A = tileNoise(W, H, 7, 2, 2, 0.5), D = tileNoise(W, H, 18, 4, 2, 0.5);
    return greyTex(W, H, function (x, y, i) { var s = Math.max(0, D[i] - 0.6) * 1.6; return 0.74 + (A[i] - 0.5) * 0.34 + s * s * 3; });
  })();
  RM.stream = new T.MeshStandardMaterial({ color: C(0x6fa8c4), map: flowTex, roughness: 0.14, metalness: 0.2, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  RM.bank = new T.MeshStandardMaterial({ color: C(0x5a5346), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  RM.foam = new T.MeshStandardMaterial({ color: C(0xeef6f8), roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  function ribbon(len, half, dx, wob, rowsN, stones) {
    var N = rowsN || 24, P = [], Nn = [], U = [], BP = [], BN = [], FP = [], FN = [], i, t, w, cx, hw, z, rows = [], ph = rnd(0, 6.28), ph2 = rnd(0, 6.28), a1 = rnd(0.25, 0.6) * wob, bw1 = rnd(0, 6.28), bw2 = rnd(0, 6.28);
    for (i = 0; i <= N; i++) {
      t = i / N; w = Math.sin(Math.PI * t); w *= w; z = len / 2 - t * len;
      cx = -dx / 2 + dx * t * t * (3 - 2 * t) + a1 * Math.sin(6.283 * t * 1.5 + ph) * w;
      hw = half * (1 + 0.24 * Math.sin(6.283 * t * 2 + ph2) * w);
      rows.push([z, cx - hw, cx + hw, cx - hw - 0.5 - 0.3 * (0.5 + 0.5 * Math.sin(t * 19 + bw1)) * w - 0.12, cx + hw + 0.5 + 0.3 * (0.5 + 0.5 * Math.sin(t * 23 + bw2)) * w + 0.12, t]);
    }
    function quad(A, Nm, x0, z0, x1, z1, x2, z2, x3, z3, y) { A.push(x0, y, z0, x1, y, z1, x2, y, z2, x1, y, z1, x3, y, z3, x2, y, z2); for (var q = 0; q < 6; q++) Nm.push(0, 1, 0); }
    for (i = 0; i < N; i++) {
      var a = rows[i], b = rows[i + 1];
      quad(BP, BN, a[3], a[0], a[4], a[0], b[3], b[0], b[4], b[0], 0.012);
      quad(P, Nn, a[1], a[0], a[2], a[0], b[1], b[0], b[2], b[0], 0.03);
      U.push(0, a[5] * len / 5, 1, a[5] * len / 5, 0, b[5] * len / 5, 1, a[5] * len / 5, 1, b[5] * len / 5, 0, b[5] * len / 5);
      quad(FP, FN, a[1] - 0.07, a[0], a[1] + 0.1, a[0], b[1] - 0.07, b[0], b[1] + 0.1, b[0], 0.04);
      quad(FP, FN, a[2] - 0.1, a[0], a[2] + 0.07, a[0], b[2] - 0.1, b[0], b[2] + 0.07, b[0], 0.04);
    }
    function mk(A, Nm, mat, uv) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(A), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(Nm), 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); var m = new T.Mesh(g, mat); m.receiveShadow = true; return m; }
    var grp = new T.Group(); grp.add(mk(BP, BN, RM.bank)); grp.add(mk(P, Nn, RM.stream, U)); grp.add(mk(FP, FN, RM.foam));
    /* stones on the banks and a couple standing in the water */
    for (i = 0; i < (stones || 7); i++) { var rw = rows[2 + ((Math.random() * (N - 3)) | 0)], inW = i % 7 > 4, sd = Math.random() < 0.5 ? 3 : 4, st = boulder(inW ? rnd(0.16, 0.26) : rnd(0.14, 0.34), i % 2 ? RM.rock : RM.rockB); st.position.set(inW ? lerp(rw[1], rw[2], rnd(0.25, 0.75)) : rw[sd] + (sd === 3 ? 0.15 : -0.15), inW ? 0.05 : 0.08, rw[0]); st.castShadow = false; grp.add(st); }
    grp.userData.baseY = 0; return grp;
  }
  function streamKey(dx) { var k = 'sb_' + dx; if (!BUILD[k]) BUILD[k] = function () { return ribbon(20, 1.25, dx, 1); }; return k; }
  BUILD.streamseg = function () { return ribbon(20, 1.25, 0, 1); };
  BUILD.zone = function () { var g = new T.Group(); g.userData.baseY = 0; return g; };   /* a patch of surface with nothing to draw: part of a larger shape drawn elsewhere */
  /* --- sections that belong to one region --- */
  var L4 = [-6, -2, 2, 6];
  /* village: houses close to the road, speed humps across the paved lanes, silage bales left on the dirt lanes */
  function genVillage(d0) {
    var d1 = d0 + rrnd(210, 270), t;
    sections.push({ type: 'village', d0: d0, d1: d1 });
    for (t = d0 + 40; t < d1 - 25; t += 85) addProp('hump', t, 0, { solid: { hw: 3.4, hl: 0.2, kind: 'hump', soft: 1 } });
    [-1, 1].forEach(function (s) { for (t = d0 + rrnd(8, 28); t < d1 - 8; t += rrnd(26, 40)) addProp('cottage', t, s * rrnd(16.4, 18.4), { ry: -s * Math.PI / 2 }); });
    for (t = d0 + rrnd(30, 60); t < d1 - 20; t += rrnd(45, 80)) addProp('bale', t, rpick([-6, 6]) + rrnd(-0.6, 0.6), { solid: EDGE_SOLID.bale });
    genShoulder(d0, d1);
    return d1;
  }
  function genMud(d0) {
    var d1 = d0 + rrnd(170, 220), t, i = 0, a, b;
    sections.push({ type: 'mud', d0: d0, d1: d1 });
    for (t = d0 + 20; t < d1 - 20; t += rrnd(24, 34), i++) {
      a = rpick(L4); b = rr() < 0.45 ? rpick(L4) : a;
      addProp('mud', t, a, { solid: { hw: 0.9, hl: 6, kind: 'mud', soft: 160 } });
      if (b !== a) addProp('mud', t + 6, b, { solid: { hw: 0.9, hl: 6, kind: 'mud', soft: 160 } });
      if (i % 3 === 2) addProp('log', t + 14, rpick(L4), { ry: rrnd(-0.2, 0.2), solid: EDGE_SOLID.log });
    }
    genShoulder(d0, d1);
    return d1;
  }
  function genRocks(d0) {
    var d1 = d0 + rrnd(160, 200), t, a, b;
    sections.push({ type: 'rocks', d0: d0, d1: d1 });
    for (t = d0 + 24; t < d1 - 20; t += rrnd(20, 30)) {
      a = rpick(L4); b = rr() < 0.4 ? rpick(L4) : a;
      addProp('rock', t, a + rrnd(-0.8, 0.8), { ry: rrnd(0, 3), solid: EDGE_SOLID.rock });
      if (b !== a) addProp('rock', t + rrnd(4, 9), b + rrnd(-0.8, 0.8), { ry: rrnd(0, 3), solid: EDGE_SOLID.rock });
    }
    genShoulder(d0, d1);
    return d1;
  }
  /* ford: a shallow stream runs across the whole track; everything slows down in it */
  function genFord(d0) {
    var d1 = d0 + 90;
    sections.push({ type: 'ford', d0: d0, d1: d1 });
    addProp('ford', d0 + 45, 0, { solid: { hw: 10.5, hl: 3.4, kind: 'water', soft: 1 } });
    return d1;
  }
  function genIce(d0) {
    var d1 = d0 + rrnd(190, 240), t, a, b;
    sections.push({ type: 'ice', d0: d0, d1: d1 });
    for (t = d0 + 24; t < d1 - 24; t += rrnd(26, 38)) {
      a = rpick(L4); b = rr() < 0.5 ? rpick(L4) : a;
      addProp('ice', t, a, { solid: { hw: 0.95, hl: 7, kind: 'ice', soft: 170 } });
      if (b !== a) addProp('ice', t + 5, b, { solid: { hw: 0.95, hl: 7, kind: 'ice', soft: 170 } });
    }
    genShoulder(d0, d1);
    return d1;
  }
  /* rain leaves puddles in the lanes of any road */
  function genExtras(dA, dB) {
    if (weather.wet > 0.5 && region.key !== 'offroad') for (var d = dA + rrnd(20, 50); d < dB - 12; d += rrnd(45, 85)) addProp('puddle', d, rpick(L4) + rrnd(-0.5, 0.5), { solid: { hw: 0.8, hl: 3.6, kind: 'water', soft: 90 } });
  }
  /* toll plaza: booths stand on islands between the lanes; the lanes themselves are open and the shoulders end */
  function genToll(d0) {
    var d1 = d0 + 150, t;
    sections.push({ type: 'toll', d0: d0, d1: d1 });
    addProp('tollgate', d0 + 75, 0);
    [-8.1, -4, 0, 4, 8.1].forEach(function (x) { addProp('barrierW', d0 + 75, x, { solid: { hw: 0.55, hl: 4.6, kind: 'pillar' } }); for (t = 30; t >= 9; t -= 7) addProp('cone', d0 + 75 - t, x); });
    for (t = -24; t <= 10; t += 4) addProp('cone', d0 + t, 11.2 - 2.9 * ((t + 24) / 34));
    return d1;
  }
  /* landslide: rock has come down over one or two lanes; it is a wall, like a closed work-zone lane */
  function genSlide(d0) {
    var side = -1, width = rr() < 0.5 ? 8.1 : 4.1, d1 = d0 + rrnd(120, 170), t;
    sections.push({ type: 'work', d0: d0, d1: d1, side: side, width: width, slide: true });
    for (t = 0; t <= 36; t += 6) addProp('rock', d0 + t, side * (8.1 - width * (t / 36)), { ry: rrnd(0, 3) });
    for (t = d0 + 40; t < d1 - 14; t += 6) addProp('rockpile', t, side * (8.1 - width / 2) + rrnd(-width / 4, width / 4), { ry: rrnd(0, 3) });
    for (t = d0 + 40; t < d1 - 14; t += 5) addProp('rock', t, side * (8.1 - width) - side * 0.2, { ry: rrnd(0, 3) });
    genShoulder(d0, d1);
    return d1;
  }
  /* stream: the water runs down one lane, then crosses to the next; whoever stays in it keeps losing speed */
  function genStream(d0) {
    /* the water comes in from the stream beside the road, runs down one of the right-hand lanes, crosses to the next lane half way, then leaves to the right again */
    var n = Math.round(rrnd(180, 240) / 20), d1 = d0 + n * 20, a = rr() < 0.5 ? 6 : 2, b = a === 6 ? 2 : (rr() < 0.5 ? 6 : -2), m = Math.floor(n / 2), i, t, x0, x1, k, u, sx;
    sections.push({ type: 'stream', d0: d0, d1: d1 });
    for (i = 0; i < n; i++) {
      t = d0 + 10 + i * 20;
      x0 = i === 0 ? 14.5 : (i <= m ? a : b); x1 = i === n - 1 ? 14.5 : (i < m ? a : b);
      addProp(streamKey(x1 - x0), t, (x0 + x1) / 2, x0 === x1 ? { solid: { hw: 1.3, hl: 10.2, kind: 'water', soft: 140 } } : null);
      if (x0 !== x1) for (k = 0; k < 3; k++) { u = (k + 0.5) / 3; sx = x0 + (x1 - x0) * u * u * (3 - 2 * u); if (Math.abs(sx) < 9.6) addProp('zone', t - 10 + u * 20, sx, { solid: { hw: 1.4, hl: 3.6, kind: 'water', soft: 140 } }); }
    }
    genShoulder(d0, d1);
    return d1;
  }
  function genHoles(dA, dB) {
    if (!region.holes || snowCover > 0.35) return;
    var lanes = region.civLanes || L4;
    for (var d = dA + 20 + hr() * 60; d < dB - 10; d += (70 + hr() * 90) / region.holes) {
      var x = lanes[(hr() * lanes.length) | 0] + (hr() < 0.5 ? -0.85 : 0.85);
      if (laneOpen(x, d) && !inTunnel(d)) addProp('pothole', d, x, { ry: hr() * 3, solid: { hw: 0.5, hl: 0.65, kind: 'hole', soft: 70 } });
    }
  }
  var GEN = {
    work: genWork, deck: genDeck, tunnel: genTunnel, split: genSplit, under: genUnder, village: genVillage, mud: genMud, rocks: genRocks, ford: genFord, ice: genIce, toll: genToll, slide: genSlide, stream: genStream,
    hill: function (d0) { var d1 = genHill(d0); genExtras(d0 + 10, d1 - 10); genHoles(d0 + 10, d1 - 10); return d1; }
  };

