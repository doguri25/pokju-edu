  /* ---------- learning edition: one switch for the original combat (weapons, skills, supply crates, damage). On: the quiz runs on roads with the original's enemies ---------- */
  var EDU = { arms: true };
  if (!EDU.arms) document.body.classList.add('edu');

  /* ---------- textures ---------- */
  function radialTex(stops) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    var r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function (s) { r.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); });
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  var texGlow = radialTex([[0, 1], [0.2, 0.6], [0.55, 0.14], [1, 0]]);
  /* the dark under a car where the road gets no light: keeps cars sitting on the road at night and in a tunnel, where shadows are faint */
  var aoMat = new T.MeshBasicMaterial({ map: radialTex([[0, 0.85], [0.45, 0.6], [0.8, 0.18], [1, 0]]), color: 0x000000, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  var aoGeo = new T.PlaneGeometry(1, 1); aoGeo.rotateX(-Math.PI / 2);
  function groundShadow(g) {
    /* the footprint of the solid parts only (glow sprites stick out), measured in the car's own space */
    var b = new T.Box3(), bb = new T.Box3(), inv = new T.Matrix4(), mm = new T.Matrix4(), sz = new T.Vector3(), m;
    g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    g.traverse(function (o) { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld)); b.union(bb); });
    if (b.isEmpty()) return null;
    b.getSize(sz); m = new T.Mesh(aoGeo, aoMat);
    m.scale.set(sz.x * 1.3, 1, sz.z * 1.16); m.position.set((b.min.x + b.max.x) / 2, 0.03, (b.min.z + b.max.z) / 2); m.renderOrder = -1;
    g.add(m); return m;
  }
  /* a smoke puff: a cluster of soft lumps rather than a plain disc, lighter at the top where it catches the light (graphics upgrade 3) */
  /* a puff: a few overlapping soft lobes, dense in the middle and gone well before the edge, so it never shows as a disc */
  var texSmoke = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), i, a, x, y, r, m;
    for (i = 0; i < 15; i++) {
      a = i * 2.4; m = Math.sqrt(i / 15) * 30; x = 64 + Math.cos(a) * m; y = 64 + Math.sin(a) * m; r = 34 - m * 0.42;
      var rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.3)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.13)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    }
    return new T.CanvasTexture(c);
  })();
  /* tileable value noise in plain numbers (graphics upgrade 6): n×n heights, `per` cells across the first octave. Every ground texture below is
     made from it, so they are soft, even and seamless, and nothing on the road looks like a drawing */
  function tileNoise(w, h, perX, perY, oct, gain) {
    var out = new Float32Array(w * h), amp = 1, sum = 0, o, x, y;
    for (o = 0; o < oct; o++) {
      var g = new Float32Array(perX * perY), i; for (i = 0; i < g.length; i++) g[i] = Math.random();
      var ix = new Int32Array(w), jx = new Int32Array(w), fx = new Float32Array(w);
      for (x = 0; x < w; x++) { var u = x / w * perX, k = u | 0, f = u - k; ix[x] = k % perX; jx[x] = (k + 1) % perX; fx[x] = f * f * (3 - 2 * f); }
      for (y = 0; y < h; y++) {
        var v = y / h * perY, r = v | 0, q = v - r, a = (r % perY) * perX, b = ((r + 1) % perY) * perX; q = q * q * (3 - 2 * q);
        for (x = 0; x < w; x++) { var t = g[a + ix[x]] + (g[a + jx[x]] - g[a + ix[x]]) * fx[x], m = g[b + ix[x]] + (g[b + jx[x]] - g[b + ix[x]]) * fx[x]; out[y * w + x] += (t + (m - t) * q) * amp; }
      }
      sum += amp; amp *= gain === undefined ? 0.5 : gain; perX *= 2; perY *= 2;
    }
    for (x = 0; x < out.length; x++) out[x] /= sum;
    return out;
  }
  /* a texture from a function that returns brightness (0..1) for each pixel; `al`, if given, fills the alpha channel (free to the shader: these surfaces are opaque) */
  function greyTex(w, h, fn, al) {
    var d = new Uint8Array(w * h * 4), x, y, k = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var v = clamp(fn(x, y, y * w + x), 0, 1) * 255; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = al ? clamp(al(x, y, y * w + x), 0, 1) * 255 : 255; k += 4; }
    var t = new T.DataTexture(d, w, h); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  }
  /* soft noise as data (not colour), shared by the sky, the ground, the road and the sea: r = broad, g = finer, b and a = the slope of r (waves) */
  var softTex = (function () {
    var N = 128, A = tileNoise(N, N, 4, 4, 4, 0.5), B = tileNoise(N, N, 9, 9, 3, 0.55), d = new Uint8Array(N * N * 4), x, y, k = 0;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var i = y * N + x, dx = A[y * N + (x + 1) % N] - A[y * N + (x + N - 1) % N], dy = A[((y + 1) % N) * N + x] - A[((y + N - 1) % N) * N + x];
      d[k++] = clamp((A[i] - 0.5) * 1.7 + 0.5, 0, 1) * 255; d[k++] = clamp((B[i] - 0.5) * 1.7 + 0.5, 0, 1) * 255; d[k++] = clamp(dx * 5 + 0.5, 0, 1) * 255; d[k++] = clamp(dy * 5 + 0.5, 0, 1) * 255;
    }
    var t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  /* the clouds, painted once: heaps of soft balls on a flat base, back to front, each lighter toward the top. Half the horizon wide and 40° tall;
     r = how much light falls there, g = cover (sky.frag colours them for the hour) */
  function cloudTex() {
    var W = 1024, H = 256, mk = function () { var c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); }, a = mk(), b = mk(), list = [], i, k;
    a.fillStyle = '#000'; a.fillRect(0, 0, W, H); b.fillStyle = '#9a9a9a'; b.fillRect(0, 0, W, H);
    for (i = 0; i < 9; i++) list.push([(i + rnd(0.1, 0.9)) * W / 9, H - rnd(14, 34), rnd(60, 130), rnd(12, 24)]);        /* far and low */
    for (i = 0; i < 5; i++) list.push([(i + rnd(0.15, 0.85)) * W / 5, H - rnd(66, 128), rnd(110, 230), rnd(34, 58)]);   /* nearer, higher, bigger */
    list.forEach(function (c) {
      var n = Math.round(c[2] / c[3] * 15), balls = [], m1 = rnd(-0.22, 0.1), m2 = rnd(0.12, 0.32);
      for (k = 0; k < n; k++) {
        var t = (k + 0.5) / n * 2 - 1, dome = Math.max(0.16, Math.max(Math.exp(-Math.pow((t - m1) / 0.4, 2)), 0.62 * Math.exp(-Math.pow((t - m2 - 0.3) / 0.3, 2))) * (1 - Math.pow(Math.abs(t), 4)));
        var up = Math.pow(Math.random(), 0.7) * dome, r = c[3] * (0.24 + 0.3 * dome) * rnd(0.6, 1.15) * (1 - 0.35 * up / Math.max(dome, 0.2));
        balls.push([c[0] + t * c[2] / 2, c[1] - up * c[3] * 1.05 - r * 0.35, r, clamp(up * 1.1, 0, 1)]);
      }
      balls.sort(function (p, q) { return q[3] - p[3]; });
      balls.forEach(function (q) {
        for (var s = -W; s <= W; s += W) {
          var x = q[0] + s, y = q[1], r = q[2]; if (x < -r * 1.2 || x > W + r * 1.2) continue;
          var flat = clamp((c[1] + 3 - y) / r, 0.15, 1);   /* the base is cut flat */
          var g = a.createRadialGradient(x, y, r * 0.62, x, y, r * 1.08); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          a.save(); a.beginPath(); a.rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 1.2 + r * flat); a.clip(); a.fillStyle = g; a.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); a.restore();
          var top = Math.round(165 + 90 * clamp(0.2 + q[3], 0, 1)), low = Math.round(128 + 92 * q[3]);
          g = b.createRadialGradient(x - r * 0.25, y - r * 0.5, 0, x, y, r * 1.12); g.addColorStop(0, 'rgba(' + top + ',0,0,1)'); g.addColorStop(0.55, 'rgba(' + ((top * 0.55 + low * 0.45) | 0) + ',0,0,1)'); g.addColorStop(0.86, 'rgba(' + low + ',0,0,0.85)'); g.addColorStop(1, 'rgba(' + low + ',0,0,0)');
          b.fillStyle = g; b.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
        }
      });
    });
    /* softened: the balls melt into each other */
    for (k = 0; k < 2; k++) [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (o, n) { b.globalAlpha = 1 / (n + 2); b.drawImage(b.canvas, o[0], o[1]); }); b.globalAlpha = 1;
    var da = a.getImageData(0, 0, W, H).data, db = b.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H * 2);
    for (i = 0; i < W * H; i++) { k = (H - 1 - (i / W | 0)) * W + i % W; d[i * 2] = db[k * 4]; d[i * 2 + 1] = da[k * 4]; }
    var t = new T.DataTexture(d, W, H, T.RGFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  function noiseTex(strength) {
    var n = tileNoise(256, 256, 24, 24, 3, 0.6);
    return greyTex(256, 256, function (x, y, i) { return 0.9 + (n[i] - 0.5) * 0.22 * strength + (Math.random() - 0.5) * 0.05 * strength; });
  }
  /* fields: broad soft drifts, a finer mottling and short upright blades, all in low contrast; grey, so each region's ground colour tints it */
  function grassTex() {
    var N = 512, A = tileNoise(N, N, 5, 5, 3, 0.55), B = tileNoise(N, N, 96, 40, 2, 0.6), Cn = tileNoise(N, N, 22, 22, 2, 0.6);
    return greyTex(N, N, function (x, y, i) { var b = B[i] - 0.5; return 0.9 + (A[i] - 0.5) * 0.17 + (Cn[i] - 0.5) * 0.1 + b * Math.abs(b) * 0.55; });
  }
  /* building walls (graphics upgrade 3): four bays by four storeys per tile. Storey bands, framed windows with a mullion, a sill and
     a sky reflection in the glass; the emissive version lights some windows, a few half hidden by curtains */
  function facadeTex(emissive) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), x, y, i;
    g.fillStyle = emissive ? '#000' : '#ece6dc'; g.fillRect(0, 0, 256, 256);
    if (!emissive) {
      for (i = 0; i < 900; i++) { var v = Math.random() < 0.5 ? 255 : 120; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rnd(0.04, 0.1) + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, rnd(1, 3), rnd(1, 3)); }
      for (y = 0; y < 4; y++) { g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(0, y * 64 + 58, 256, 6); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y * 64 + 57, 256, 1.5); }
    }
    for (y = 0; y < 4; y++) for (x = 0; x < 4; x++) {
      var wx = x * 64 + 13, wy = y * 64 + 10, ww = 38, wh = 40;
      if (emissive) {
        if (Math.random() > 0.55) continue;
        g.fillStyle = pick(['#ffd98a', '#ffe9b8', '#ffc76a', '#a8d4ff', '#ffd0a0']); g.fillRect(wx, wy, ww, wh);
        if (Math.random() < 0.45) { g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(wx + (Math.random() < 0.5 ? 0 : ww * 0.55), wy, ww * 0.45, wh); }   /* a curtain */
        g.fillStyle = 'rgba(0,0,0,0.85)'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh); g.fillRect(wx, wy + wh * 0.38, ww, 2);
        continue;
      }
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);                 /* the reveal around the frame */
      g.fillStyle = '#d9dde2'; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);                          /* frame */
      var gl = g.createLinearGradient(wx, wy, wx + ww * 0.6, wy + wh);                              /* glass: sky above, darker below */
      gl.addColorStop(0, '#9fb6cc'); gl.addColorStop(0.45, '#5f7690'); gl.addColorStop(1, '#3c4d62');
      g.fillStyle = gl; g.fillRect(wx, wy, ww, wh);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(wx, wy + wh * 0.55); g.lineTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.75, wy); g.lineTo(wx, wy + wh * 0.95); g.fill();   /* a streak of reflection */
      g.fillStyle = '#d9dde2'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh); g.fillRect(wx, wy + wh * 0.38, ww, 2);   /* mullion and transom */
      g.fillStyle = '#f4f2ee'; g.fillRect(wx - 4, wy + wh + 2, ww + 8, 3); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(wx - 4, wy + wh + 5, ww + 8, 3);   /* sill and its shadow */
    }
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  /* ---------- light shaders, trimmed (graphics upgrade 6): most of what the screen shows is lit by the sun and the sky alone ----------
     - the headlamp beam and the two blast lights cost their full share of every pixel even while they were off (all day long): skipped now
     - soft shadow edges from four fixed samples instead of five turned by a noise pattern: no grain, and no sine and cosine per sample;
       toward the edge of the shadow map they fade out, so the map can be cut close to the road and still never shows where it ends */
  (function () {
    var C1 = T.ShaderChunk, lf = C1.lights_fragment_begin, re = '\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
    var ip = lf.indexOf('getPointLightInfo('), is = lf.indexOf('getSpotLightInfo('), p1 = lf.indexOf(re, ip), p2 = lf.indexOf(re, is);
    if (ip > 0 && is > p1 && p1 > 0 && p2 > is) C1.lights_fragment_begin = lf.slice(0, p1) + '\t\tif ( directLight.visible ) ' + re.trim() + lf.slice(p1 + re.length, p2) + '\t\tif ( directLight.visible ) ' + re.trim() + lf.slice(p2 + re.length);
    else console.warn('light loop: shader chunk not found');
    var sp = C1.shadowmap_pars_fragment, a = sp.indexOf('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'), e = sp.indexOf(') * 0.2;', a);
    if (a > 0 && e > a) C1.shadowmap_pars_fragment = sp.slice(0, a) + ['shadow = (',
      'texture( shadowMap, vec3( shadowCoord.xy + vec2( -0.35, -0.85 ) * radius, shadowCoord.z ) ) +', 'texture( shadowMap, vec3( shadowCoord.xy + vec2( 0.85, -0.35 ) * radius, shadowCoord.z ) ) +',
      'texture( shadowMap, vec3( shadowCoord.xy + vec2( 0.35, 0.85 ) * radius, shadowCoord.z ) ) +', 'texture( shadowMap, vec3( shadowCoord.xy + vec2( -0.85, 0.35 ) * radius, shadowCoord.z ) )', ') * 0.25;',
      'vec2 rim = abs( shadowCoord.xy - 0.5 );', 'shadow = mix( shadow, 1.0, smoothstep( 0.42, 0.495, max( rim.x, rim.y ) ) );'].join('\n\t\t\t\t') + sp.slice(e + ') * 0.2;'.length);
    else console.warn('soft shadows: shader chunk not found');
  })();

  /* ---------- lights and time-of-day presets ---------- */
  /* the tone curve: colours keep their hue and only the brightest part rolls off. The film curve used before greyed every pale colour
     and turned lit reds and oranges salmon */
  renderer.toneMapping = T.NeutralToneMapping;
  var hemi = legacy(new T.HemisphereLight(0xffffff, 0x888888, 1));
  scene.add(hemi);
  var sun = legacy(new T.DirectionalLight(0xffffff, 1));
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  /* the shadow map's long side lies along the road and it is only as wide as what the eye sees near the car: the same map gives edges
     nearly twice as sharp as when it was laid out by the compass. fitShadow() sizes it for the hour's sun */
  var sc = sun.shadow.camera;
  sc.up.set(0, 0, -1); sc.near = 1; sc.far = 260;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 1.3;
  sun.target.position.set(0, 0, -28);
  scene.add(sun); scene.add(sun.target);
  var fitV = new T.Vector3(), fitR = new T.Vector3(), fitU = new T.Vector3(), fitKey = '';
  function fitShadow(p) {
    var k = p.x.toFixed(0) + ',' + p.y.toFixed(0) + ',' + p.z.toFixed(0), mx = 0, my = 0, i;
    if (k === fitKey) return; fitKey = k;
    fitV.copy(p).normalize(); fitR.crossVectors(sc.up, fitV).normalize(); fitU.crossVectors(fitV, fitR);
    for (i = 0; i < 4; i++) { var x = i & 1 ? 23 : -23, z = i & 2 ? 42 : -42; mx = Math.max(mx, Math.abs(x * fitR.x + z * fitR.z)); my = Math.max(my, Math.abs(x * fitU.x + z * fitU.z)); }
    sc.left = -mx; sc.right = mx; sc.top = my; sc.bottom = -my; sc.updateProjectionMatrix();
  }

  function preset(o) {
    return {
      sky: new T.Color(o.sky), mid: new T.Color(o.mid), hemiSky: C(o.hemiSky), hemiGround: C(o.hemiGround), hemiI: o.hemiI,
      sun: C(o.sun), sunI: o.sunI, sunPos: new T.Vector3(o.sunPos[0], o.sunPos[1], o.sunPos[2]),
      ground: C(o.ground), road: C(o.road), walk: C(o.walk), exposure: o.exposure, night: o.night,
      fogNear: o.fogNear, fogFar: o.fogFar,
      top: new T.Color(o.top), sunDir: new T.Vector3(o.sunDir[0], o.sunDir[1], o.sunDir[2]).normalize(), sunCol: new T.Color(o.sunCol)   /* what the sky dome shows: horizon (sky), middle and zenith colours, where the sun or moon hangs, and its colour */
    };
  }
  var PRESETS = {
    /* a clear day: warm key light, soft blue fill */
    day: preset({ sky: 0xc9e6f5, mid: 0x7fbdea, hemiSky: 0xd6e8ff, hemiGround: 0x9c987e, hemiI: 0.86, sun: 0xffefd2, sunI: 1.42,
      sunPos: [-45, 80, 18], ground: 0x6fa552, road: 0x6b7078, walk: 0xc4c0b6, exposure: 0.95, night: 0, fogNear: 90, fogFar: 235, top: 0x3a86d6, sunDir: [-0.35, 0.8, -0.45], sunCol: 0xfff6dc }),
    /* golden, not blown out: the light is warm, the shade cool, the road stays a road */
    sunset: preset({ sky: 0xf7d0a6, mid: 0xe9a893, hemiSky: 0xd6cfdb, hemiGround: 0xa08c80, hemiI: 0.86, sun: 0xffcf96, sunI: 1.42,
      sunPos: [-80, 46, -30], ground: 0x7d9c50, road: 0x72737a, walk: 0xb8aca0, exposure: 1.0, night: 0.35, fogNear: 75, fogFar: 225, top: 0x6a7dbb, sunDir: [-0.42, 0.15, -0.89], sunCol: 0xffdca4 }),
    /* moonlit blue-grey: dark enough for the lamps to matter, light enough to read */
    night: preset({ sky: 0x3a4a66, mid: 0x26344f, hemiSky: 0xc3cad6, hemiGround: 0x70727a, hemiI: 0.62, sun: 0xd2dcf0, sunI: 0.42,
      sunPos: [40, 80, 24], ground: 0x4a6a4c, road: 0x595f6a, walk: 0x80868f, exposure: 1.05, night: 1, fogNear: 60, fogFar: 205, top: 0x131d33, sunDir: [0.35, 0.36, -0.86], sunCol: 0xe6edff })
  };
  var cur = preset({ sky: 0, mid: 0, hemiSky: 0, hemiGround: 0, hemiI: 0, sun: 0, sunI: 0, sunPos: [0, 1, 0], ground: 0, road: 0, walk: 0, exposure: 1, night: 0, fogNear: 60, fogFar: 200, top: 0, sunDir: [0, 1, 0], sunCol: 0 });
  var target = PRESETS.day;
  function mixEnv(a) {
    for (var k in cur) {
      var v = cur[k], t = target[k];
      if (v && v.isColor) v.lerp(t, a);
      else if (v && v.isVector3) v.lerp(t, a);
      else cur[k] = lerp(v, t, a);
    }
  }
  mixEnv(1); fitShadow(cur.sunPos);

  /* ---------- materials ---------- */
  function std(hex, rough, metal) {
    return new T.MeshStandardMaterial({ color: C(hex), roughness: rough === undefined ? 0.6 : rough, metalness: metal || 0, flatShading: true });
  }
  var M = {
    blue: std(0x1f6fe0, 0.4, 0.1), blueDark: std(0x154a9c, 0.5, 0.1), glass: std(0x1b2a3a, 0.12, 0.3),
    yellow: std(0xffc21a, 0.4, 0.1), steel: std(0xc3c8cf, 0.28, 0.7), teal: std(0x12a8a0, 0.35, 0.15),
    tire: std(0x17181c, 0.9), hub: std(0xb9bec6, 0.4, 0.5), dark: std(0x2a2d34, 0.7, 0.2), gun: std(0x4a4f58, 0.5, 0.5),
    metal: std(0xc6cad1, 0.3, 0.7), redTip: std(0xe53935, 0.5), rail: std(0xaab0b8, 0.4, 0.6), pole: std(0x5c626c, 0.6, 0.3),
    trunk: std(0x6b4a32, 0.9), gravel: std(0x9a9a94, 0.95), white: std(0xf2f2ee, 0.8), gold: std(0xf2b01e, 0.35, 0.6),
    plane: std(0x3c4250, 0.5, 0.4), bossRed: std(0xb3261e, 0.45, 0.2),
    head: new T.MeshBasicMaterial({ color: 0xfff4c8 }), tail: new T.MeshBasicMaterial({ color: 0xff2a1a }),
    lamp: new T.MeshBasicMaterial({ color: 0xfff0c0 }), eye: new T.MeshBasicMaterial({ color: 0xff3b1f }),
    coil: new T.MeshBasicMaterial({ color: 0x7fe9ff }),
    rotor: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })
  };
  M.gold.emissive = C(0x6a4200);

  /* ---------- geometry helpers (f = forward distance; forward is -Z) ---------- */
  function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
  /* draw-call saver: every static mesh under `root` is merged into one mesh per material and shadow setting. Left alone: objects listed in `keep`, objects that root.userData points at, sprites and lines, hidden parts. A kept group can be baked on its own, so a wheel still turns as one piece */
  var bakeM = new T.Matrix4(), bakeN = new T.Matrix3(), bakeV = new T.Vector3(), bakeStat = { before: 0, after: 0 };
  /* 1.5: plain matte parts that differ only in colour (a car's trim, tyres and lamps' housings, a building's ledges) are merged into one
     mesh too, their colours kept per vertex, with one shared material for each roughness and metalness. That roughly halves the draw
     calls of cars and repeated roadside pieces. Left out: anything that changes at run time (a hit flash, snow on the ground, water,
     lights at night: NOMERGE), anything with a texture, a glow, see-through or reflections of the sky */
  var NOMERGE = new WeakSet(), VC_MATS = {};
  function vcKey(c) {
    var m = c.material;
    if (m.userData.vcKey) return m.userData.vcKey;
    if (!m.isMeshStandardMaterial || NOMERGE.has(m) || c.geometry.attributes.color) return null;
    if (m.map || m.emissiveMap || m.normalMap || m.roughnessMap || m.metalnessMap || m.alphaMap || m.aoMap || m.lightMap || m.bumpMap) return null;
    if (m.transparent || m.opacity !== 1 || m.vertexColors || m.side !== T.FrontSide || m.wireframe || m.polygonOffset || !m.depthWrite || !m.depthTest || m.shadowSide !== null) return null;
    if (m.emissive.r + m.emissive.g + m.emissive.b !== 0 || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return null;
    /* a car finish's roughness and metalness to a tenth: finishes that close look alike, and far fewer of them remain */
    var env = ENV_MATS.indexOf(m) >= 0, d = m.isMeshPhysicalMaterial ? 1 : 2, k = (m.roughness).toFixed(d) + '/' + (m.metalness).toFixed(d) + '/' + (m.flatShading ? 1 : 0) + '/' + (m.fog ? 1 : 0) + '/' + (env ? m.envMapIntensity.toFixed(2) : '-');
    if (!m.isMeshPhysicalMaterial) return (env ? 'E' : 'S') + '/' + k;
    /* car finishes (clearcoat, chrome): merged with others of the very same finish only */
    if (!env || m.transmission || m.sheen || m.iridescence || m.anisotropy || m.dispersion || m.specularIntensity !== 1 || m.ior !== 1.5 || m.specularColor.getHex() !== 0xffffff || m.clearcoatMap || m.clearcoatNormalMap) return null;
    return 'P/' + k + '/' + m.clearcoat.toFixed(2) + '/' + m.clearcoatRoughness.toFixed(2);
  }
  function vcMat(key) {
    if (VC_MATS[key]) return VC_MATS[key];
    var p = key.split('/'), o = { vertexColors: true, roughness: +p[1], metalness: +p[2], flatShading: p[3] === '1', fog: p[4] === '1' }, m;
    if (p[0] === 'P') { o.clearcoat = +p[6]; o.clearcoatRoughness = +p[7]; m = new T.MeshPhysicalMaterial(o); } else m = new T.MeshStandardMaterial(o);
    if (p[5] !== '-') {   /* reflects the sky like the parts it replaces */
      m.envMapIntensity = +p[5]; ENV_MATS.push(m);
      if (typeof envRT !== 'undefined' && envRT) m.envMap = envRT.texture;
    }
    m.userData.vcKey = key;
    return (VC_MATS[key] = m);
  }
  /* the two wheels of an axle turn together about the same line: they become one piece (one draw per material instead of two) */
  function pairWheels(root, list) {
    var by = {}, out = [], k;
    root.updateMatrixWorld(true);
    list.forEach(function (w) {
      if (w.parent !== root || !w.userData.r) { out.push(w); return; }
      k = w.userData.r.toFixed(3) + '/' + w.position.y.toFixed(3) + '/' + w.position.z.toFixed(3) + '/' + w.rotation.x.toFixed(3) + '/' + w.rotation.y.toFixed(3) + '/' + w.rotation.z.toFixed(3);
      (by[k] || (by[k] = [])).push(w);
    });
    for (k in by) {
      var ws = by[k];
      if (ws.length < 2 || ws[0].rotation.x || ws[0].rotation.y || ws[0].rotation.z) { ws.forEach(function (w) { out.push(w); }); continue; }
      var pv = new T.Group(); pv.position.set(0, ws[0].position.y, ws[0].position.z); pv.userData.r = ws[0].userData.r; root.add(pv); pv.updateMatrixWorld(true);
      ws.forEach(function (w) { pv.attach(w); });
      out.push(pv);
    }
    list.length = 0; out.forEach(function (o) { list.push(o); });
    return list;
  }
  function bake(root, keep, deep) {
    var ks = (keep || []).slice(), k, v, buckets = {}, order = [], inv;
    for (k in root.userData) { v = root.userData[k]; if (v && v.isObject3D) ks.push(v); else if (Array.isArray(v)) v.forEach(function (q) { if (q && q.isObject3D) ks.push(q); }); }
    root.updateMatrixWorld(true); inv = new T.Matrix4().copy(root.matrixWorld).invert();
    (function walk(o) {
      for (var i = 0; i < o.children.length; i++) {
        var c = o.children[i];
        if (ks.indexOf(c) >= 0 || !c.visible || (c.userData.baked && !deep)) continue;   /* deep: pieces baked before are merged again (a wreck: a whole car that no longer moves) */
        if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material) && c.geometry && c.geometry.isBufferGeometry && c.geometry.attributes.position && c.geometry.attributes.normal) {
          var vk = vcKey(c), flags = (c.castShadow ? 'c' : '-') + (c.receiveShadow ? 'r' : '-') + c.renderOrder + (c.frustumCulled ? '' : 'n');
          var key = vk ? 'vc' + vk + flags.slice(2) : c.material.uuid + flags;   /* colour merges also join parts that differ only in their shadows: the piece casts and takes them if any part did */
          if (!buckets[key]) { buckets[key] = { parts: [], vc: vk }; order.push(key); }
          buckets[key].parts.push(c);
        }
        walk(c);
      }
    })(root);
    order.forEach(function (key) {
      var parts = buckets[key].parts, vc = buckets[key].vc, total = 0, geos, pos, nor, uv, col = null, off = 0, hasUv = true, first = parts[0];
      if (parts.length < 2) return;
      if (!vc && parts.some(function (c) { return !!c.geometry.attributes.color; })) return;   /* colours this merge would not carry */
      geos = parts.map(function (c) { var g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry; total += g.attributes.position.count; if (!g.attributes.uv) hasUv = false; return g; });
      pos = new Float32Array(total * 3); nor = new Float32Array(total * 3); uv = hasUv && !vc ? new Float32Array(total * 2) : null; if (vc) col = new Float32Array(total * 3);
      parts.forEach(function (c, pi) {
        var g = geos[pi], gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv, n = gp.count, i, j, flip;
        bakeM.multiplyMatrices(inv, c.matrixWorld); bakeN.getNormalMatrix(bakeM); flip = bakeM.determinant() < 0;
        for (i = 0; i < n; i++) {
          j = flip && i % 3 ? (i % 3 === 1 ? i + 1 : i - 1) : i;   /* a mirrored part has its triangles turned back the right way */
          bakeV.fromBufferAttribute(gp, j).applyMatrix4(bakeM); pos[(off + i) * 3] = bakeV.x; pos[(off + i) * 3 + 1] = bakeV.y; pos[(off + i) * 3 + 2] = bakeV.z;
          bakeV.fromBufferAttribute(gn, j).applyMatrix3(bakeN).normalize(); nor[(off + i) * 3] = bakeV.x; nor[(off + i) * 3 + 1] = bakeV.y; nor[(off + i) * 3 + 2] = bakeV.z;
          if (uv) { uv[(off + i) * 2] = gu.getX(j); uv[(off + i) * 2 + 1] = gu.getY(j); }
          if (col) { var gc = g.attributes.color, mc = c.material.color; col[(off + i) * 3] = gc ? gc.getX(j) : mc.r; col[(off + i) * 3 + 1] = gc ? gc.getY(j) : mc.g; col[(off + i) * 3 + 2] = gc ? gc.getZ(j) : mc.b; }
        }
        off += n;
        if (g !== c.geometry) g.dispose();
      });
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (col) geo.setAttribute('color', new T.BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      var m = new T.Mesh(geo, vc ? vcMat(vc) : first.material); m.castShadow = parts.some(function (c) { return c.castShadow; }); m.receiveShadow = parts.some(function (c) { return c.receiveShadow; }); m.renderOrder = first.renderOrder; m.frustumCulled = first.frustumCulled; m.userData.baked = true; m.matrixAutoUpdate = false;
      parts.forEach(function (c) { while (c.children.length) c.parent.attach(c.children[0]); c.parent.remove(c); });
      root.add(m); bakeStat.before += parts.length; bakeStat.after++;
    });
    return root;
  }
  /* a looping group whose rows sink on their own (split-level road): each row becomes one group, baked by itself */
  function rowBake(lg) {
    var rows = {}, keys = [], i, c, k;
    for (i = lg.children.length - 1; i >= 0; i--) { c = lg.children[i]; k = Math.round(c.position.z * 10); if (!rows[k]) { rows[k] = []; keys.push(k); } rows[k].push(c); }
    keys.forEach(function (key) {
      var list = rows[key], z = list[0].position.z, g = new T.Group(); g.position.z = z; g.userData.baseY = 0;
      list.forEach(function (ch) { lg.remove(ch); ch.position.z -= z; g.add(ch); });
      lg.add(g); bake(g);
    });
  }
  function bx(w, h, l, mat, x, y, f) {
    var m = shadowed(new T.Mesh(new T.BoxGeometry(w, h, l), mat));
    m.position.set(x, y, -f); return m;
  }
  /* thick: how far across the width the edge rounds off (default: as far as the outline grows). A large value with a small bevel gives the
     soft, rolled shoulders of a modern car body without making the car any longer or taller */
  function prof(pts, width, mat, bevel, thick) {
    var s = new T.Shape();
    pts.forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); });
    var b = bevel || 0, smooth = b > 0 && mat && mat.flatShading === false, t = smooth && thick ? Math.min(thick, width * 0.3) : b;
    var g = new T.ExtrudeGeometry(s, { depth: width - 2 * t, bevelEnabled: b > 0, bevelThickness: t, bevelSize: b, bevelSegments: smooth ? (thick ? 6 : 3) : 1, steps: 1 });
    g.translate(0, 0, -(width - 2 * t) / 2);
    g.rotateY(Math.PI / 2);
    /* smooth-shaded materials (car paint): round the bevels but keep the hard corners of the silhouette */
    if (smooth) { var cg = toCreasedNormals(g, 0.7); g.dispose(); g = cg; }
    return shadowed(new T.Mesh(g, mat));
  }
  /* a car body lofted from its side outline (learning edition 1.3): 40 stations along the car, each a rounded section, the corners of the
     plan rounded off at nose and tail. The outline's top edge (bonnet, screen base, boot) and bottom edge (sills, bumper undercuts) come
     from the same points the old flat extrusion used, so every lamp, grille and badge still sits where it did; only the surface between is
     now curved like a real panel. Returns null when the outline does not run front to back in one piece (then the extrusion is used) */
  function loftBody(pts, W, mat) {
    var n = pts.length, iMin = 0, iMax = 0, i, k;
    for (i = 1; i < n; i++) { if (pts[i][0] < pts[iMin][0]) iMin = i; if (pts[i][0] > pts[iMax][0]) iMax = i; }
    function chain(a, b) { var c = [], j = a; for (;;) { c.push(pts[j]); if (j === b) break; j = (j + 1) % n; } return c; }
    var lo = chain(iMin, iMax), up = chain(iMax, iMin).reverse();
    function mono(c) { for (var j = 1; j < c.length; j++) if (c[j][0] < c[j - 1][0] - 1e-6) return false; return true; }
    if (!mono(lo) || !mono(up)) return null;
    function at(c, f) {
      for (var j = 1; j < c.length; j++) if (f <= c[j][0] + 1e-9) { var a = c[j - 1], b = c[j], d = b[0] - a[0]; return d < 1e-6 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (f - a[0]) / d; }
      return c[c.length - 1][1];
    }
    var f0 = pts[iMin][0], f1 = pts[iMax][0], N = 40, half = W / 2, pos = [], idx = [], ring = [];
    /* one quarter of the section as unit corner arcs: bottom (small radius) and top (large radius, the rolled shoulder) */
    var CB = 3, CT = 5;
    for (i = 0; i <= N; i++) {
      var u = i / N, f = f0 + (f1 - f0) * (0.5 - 0.5 * Math.cos(Math.PI * u));   /* stations closer together at the ends */
      var yb = at(lo, f), yt = Math.max(yb, at(up, f)), h = yt - yb;
      var e = Math.min(f - f0, f1 - f), kk = clamp(e / 0.3, 0, 1), hw = half * (0.97 + 0.03 * (1 - (1 - kk) * (1 - kk)));   /* plan corners, slight: lamps and grilles stay on the face */
      var rt = Math.min(0.2, h * 0.5, hw * 0.45, 0.03 + 0.5 * e), rb = Math.min(0.06, h * 0.25), sec = [];
      sec.push([0, yb]);
      for (k = 0; k <= CB; k++) { var a1 = -Math.PI / 2 + k / CB * Math.PI / 2; sec.push([hw - rb + Math.cos(a1) * rb, yb + rb + Math.sin(a1) * rb]); }
      for (k = 0; k <= CT; k++) { var a2 = k / CT * Math.PI / 2; sec.push([hw - rt + Math.cos(a2) * rt - 0.025 * Math.sin(a2), yt - rt + Math.sin(a2) * rt]); }
      sec.push([0, yt]);
      var full = sec.slice(); for (k = sec.length - 2; k >= 1; k--) full.push([-sec[k][0], sec[k][1]]);   /* mirror to the left side */
      ring.push(full.length);
      for (k = 0; k < full.length; k++) pos.push(full[k][0], full[k][1], -f);
    }
    var M2 = ring[0];
    for (i = 0; i < N; i++) for (k = 0; k < M2; k++) {
      var a = i * M2 + k, b = i * M2 + (k + 1) % M2, c = (i + 1) * M2 + k, d = (i + 1) * M2 + (k + 1) % M2;
      idx.push(a, c, b, b, c, d);
    }
    /* close both ends with a fan (they are usually pinched flat already) */
    [0, N].forEach(function (s, si) {
      var base = s * M2, cx = 0, cy = 0;
      for (k = 0; k < M2; k++) { cx += pos[(base + k) * 3]; cy += pos[(base + k) * 3 + 1]; }
      var ci = pos.length / 3; pos.push(cx / M2, cy / M2, pos[base * 3 + 2]);
      for (k = 0; k < M2; k++) { var p0 = base + k, p1 = base + (k + 1) % M2; if (si) idx.push(ci, p1, p0); else idx.push(ci, p0, p1); }   /* facing outward */
    });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.computeVertexNormals();
    return shadowed(new T.Mesh(g, mat));
  }
  function cyl(r1, r2, len, seg, mat, x, y, f, axis) {
    var g = new T.CylinderGeometry(r1, r2, len, seg);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    var m = shadowed(new T.Mesh(g, mat));
    m.position.set(x, y, -f); return m;
  }
  function wheel(r, w, x, f, list) {
    var m = cyl(r, r, w, 14, M.tire, x, r, f, 'x');
    var hg = new T.CylinderGeometry(r * 0.56, r * 0.56, w + 0.05, 6); hg.rotateZ(Math.PI / 2);
    m.add(new T.Mesh(hg, M.hub));
    m.userData.r = r; list.push(m); return m;
  }
  function glowSprite(hex, scale, opacity) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: texGlow, color: C(hex), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: opacity === undefined ? 1 : opacity, fog: false }));
    s.scale.set(scale, scale, 1); return s;
  }

