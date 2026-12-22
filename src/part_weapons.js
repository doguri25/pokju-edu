  var WEAPONS = {
    mg: { name: '기관총', slots: ['roof'], desc: '직선 연사. 같은 줄의 드론도 맞힌다', stat: '피해 1 · 초당 약 12발 · 사거리 48 m', more: '지붕에서 앞으로 곧게 쏜다. 같은 줄에 드론이 있으면 탄이 떠올라 드론도 맞힌다. 가장 다루기 쉬운 기본 무기다.' },
    bolt: { name: '전기 볼트', slots: ['roof'], desc: '자동 조준, 3대까지 연쇄', stat: '피해 2(연쇄 1) · 초당 약 4번 · 사거리 46 m', more: '조준하지 않아도 가장 가까운 적을 찾아가고 3대까지 번진다. 보급 상자도 맞힌다. 떼로 오는 오토바이에 강하다.' },
    laser: { name: '픽셀 레이저', slots: ['roof'], desc: '적을 관통하는 빠른 광선', stat: '피해 1.6 · 초당 약 6발 · 사거리 72 m · 관통', more: '빠르고 멀리 가는 광선이 한 줄의 적을 모두 뚫는다. 차선을 맞춰야 한다.' },
    shotgun: { name: '산탄포', slots: ['front'], desc: '부채꼴 5발, 짧은 사거리', stat: '피해 1 × 5발 · 초당 약 3번 · 사거리 34 m', more: '앞 범퍼에서 부채꼴로 다섯 발을 쏜다. 가까울수록 여러 발이 맞는다.' },
    flame: { name: '화염방사기', slots: ['front'], desc: '바로 앞의 적을 계속 태운다', stat: '피해 0.7 · 초당 약 16번 · 사거리 15 m', more: '바로 앞의 적을 계속 태운다. 사거리가 짧아 붙어야 하지만 덤프트럭 같은 큰 적을 빨리 녹인다.' },
    saw: { name: '톱날 범퍼', slots: ['front'], desc: '충돌로 받는 피해가 절반', stat: '충돌로 받는 피해 50% 감소', more: '쏘는 무기가 아니다. 달아 두면 적이나 잔해와 부딪혔을 때 받는 피해가 줄어든다.' },
    water: { name: '물대포', slots: ['front'], desc: '관통하는 물줄기로 적을 밀어낸다', stat: '피해 1 · 초당 약 8발 · 사거리 30 m · 관통', more: '굵은 물줄기가 적을 뚫고 지나가며 뒤로 밀어낸다. 앞을 막는 적과 거리를 벌릴 때 쓴다.' },
    cannon: { name: '캐논', slots: ['side'], desc: '느리지만 강한 관통 포탄', stat: '피해 5 × 2발 · 초당 약 2번 · 사거리 48 m · 관통', more: '좌우에서 한 발씩, 느리지만 묵직한 포탄을 쏜다. 내구가 높은 적에게 좋다.' },
    missile: { name: '유도 미사일', slots: ['side', 'rear'], desc: '적을 추적해 폭발한다', stat: '피해 8 × 2발 · 2.2초마다 · 유도', more: '적을 스스로 쫓아가 터진다. 드론을 먼저 노린다. 적이 있을 때만 나간다.' },
    mine: { name: '지뢰', slots: ['rear'], desc: '앞쪽 도로에 던져 깔아 두면 밟은 적과 주변이 터진다', stat: '피해 10 · 3초마다 · 폭발 범위 4 m', more: '앞쪽 도로에 던져 깔아 둔다. 밟은 적과 주변이 함께 터진다. 적이 있을 때만 던진다.' }
  };
  var SLOT_LABEL = { front: '전면', roof: '지붕', side: '좌우', rear: '후면', rear2: '후면 2' };
  function slotKind(s) { return s === 'rear2' ? 'rear' : s; }
  /* gadgets, not guns (1.7): white rounded housings with one accent colour each, all in one draw. GEAR is the finish they share with the missiles and mines */
  var GEAR = null, GF = null;
  function gearMat() {
    if (!GEAR) { GEAR = skinMat(0xffffff); GF = { w: vfin(0xe6eaee, 0.34, 0.05, 0.75), g: vfin(0x434b57, 0.4, 0.35, 0.6), y: vfin(0xf2b52a, 0.34, 0.05, 0.7), o: vfin(0xee7f2b, 0.34, 0.05, 0.7), r: vfin(0xdb4338, 0.34, 0.05, 0.7), b: vfin(0x3a8fd0, 0.3, 0.05, 0.8), t: vfin(0x2aa79a, 0.34, 0.05, 0.7), v: vfin(0x8a6fd0, 0.34, 0.05, 0.7), c: vfin(0x7fe0ff, 0.2, 0, 0.4, 2) }; }
    return GEAR;
  }
  /* a barrel from f0 to f1 with a coloured ring at the mouth */
  function tube(k, r, x, y, f0, f1, mat, ring) { k.lathe([[0, f0], [r, f0], [r, f1 - r * 1.7], [r * 1.35, f1 - r * 1.4, ring], [r * 1.35, f1 - r * 0.2, ring], [r * 1.1, f1, ring], [r * 0.72, f1, VF.under], [r * 0.66, f1 - r * 1.6, VF.under], [0, f1 - r * 1.7, VF.under]], 14, mat, x, y, 0, 'z'); }
  function swivel(k, acc) { k.rod(0.3, 0.26, 0.09, 18, GF.g, 0, 0.045, 0, 'y'); k.lathe([[0.2, 0.08], [0.215, 0.1], [0.2, 0.15]], 18, acc, 0, 0, 0, 'y'); }
  function weaponMesh(type, kind, width) {
    var m = gearMat(), g = new T.Group(), k = new Kit(), i, W = GF.w, D = GF.g;
    if (type === 'mg') {
      swivel(k, GF.y); k.ball(0.25, 0.17, 0.34, function (i, j) { return j === 4 ? GF.y : W; }, 0, 0.26, 0, { pow: 0.75, nu: 18, nv: 10 }); [-0.11, 0.11].forEach(function (x) { tube(k, 0.055, x, 0.26, 0.2, 1.18, D, GF.y); k.rod(0.09, 0.09, 0.26, 14, GF.y, x * 2.5, 0.26, -0.06, 'z'); });
    } else if (type === 'bolt') {
      swivel(k, GF.b); k.lathe([[0.17, 0.1], [0.12, 0.2], [0.09, 0.42], [0, 0.44]], 16, W, 0, 0, 0, 'y'); for (i = 0; i < 3; i++) k.lathe([[0.1, -0.02], [0.15 - i * 0.015, 0], [0.1, 0.02]], 16, GF.b, 0, 0.2 + i * 0.075, 0, 'y');
      k.lathe([[0.25, -0.05], [0.3, -0.06], [0.35, 0], [0.3, 0.06], [0.25, 0.05], [0.23, 0], [0.25, -0.05]], 22, GF.c, 0, 0.5, 0, 'y'); k.ball(0.15, 0.15, 0.15, W, 0, 0.53, 0, { nu: 16 });
      var cg = glowSprite(0x4fdcff, 2.2, 0.7); cg.position.y = 0.5; g.add(cg);
    } else if (type === 'laser') {
      swivel(k, GF.t); k.box(0.46, 0.24, 0.98, W, 0, 0.26, 0.02, { b: 0.1, tl: 0.86 }); k.box(0.48, 0.07, 0.72, GF.t, 0, 0.26, -0.02, { b: 0.03 }); k.lathe([[0.1, 0], [0.13, 0.02], [0.13, 0.12, GF.t], [0.105, 0.14, GF.t], [0.095, 0.1, GF.c], [0, 0.12, GF.c]], 18, D, 0, 0.26, 0.46, 'z'); [-0.12, 0, 0.12].forEach(function (f) { k.box(0.3, 0.04, 0.06, D, 0, 0.385, f * 1.4 - 0.1, { b: 0.015 }); });
    } else if (type === 'shotgun') {
      k.box(0.78, 0.2, 0.5, W, 0, 0.1, 0.02, { b: 0.08 }); k.box(0.8, 0.06, 0.34, GF.o, 0, 0.1, 0.02, { b: 0.025 }); [-0.24, 0, 0.24].forEach(function (x) { tube(k, 0.075, x, 0.1, 0.2, 0.74, D, GF.o); });
    } else if (type === 'flame') {
      k.lathe([[0, -0.38], [0.12, -0.36], [0.17, -0.28], [0.17, -0.1, W], [0.17, 0.1, W], [0.17, 0.28], [0.12, 0.36], [0, 0.38]], 18, GF.r, 0, 0.17, -0.12, 'x'); k.lathe([[0.06, 0], [0.075, 0.1], [0.06, 0.5], [0.09, 0.56, GF.r], [0.13, 0.78, GF.r], [0.1, 0.79, VF.under], [0.07, 0.6, GF.o], [0, 0.6, GF.o]], 16, W, 0, 0.17, 0.02, 'z'); k.box(0.14, 0.12, 0.2, D, 0, 0.17, 0.08, { b: 0.04 });
    } else if (type === 'saw') {   /* a bumper with rounded teeth */
      var sw = (width || 1.9) * 0.98; for (i = 0; i < 8; i++) k.box(0.19, 0.1, 0.19, VF.silver, -sw / 2 + 0.16 + i * (sw - 0.32) / 7, 0.02, 0.13, { ry: 0.785, b: 0.035 });
      k.box(sw, 0.24, 0.2, GF.y, 0, 0.02, 0.02, { b: 0.08 }); k.box(sw * 0.96, 0.07, 0.05, D, 0, 0.02, 0.11, { b: 0.02 }); both(function (s) { k.ball(0.05, 0.05, 0.03, W, s * sw * 0.42, 0.09, 0.115, { nu: 10, nv: 5 }); });
    } else if (type === 'water') {
      swivel(k, GF.b); k.ball(0.21, 0.2, 0.26, function (i, j) { return j < 5 ? W : GF.b; }, 0, 0.32, -0.04, { nu: 18, nv: 10 }); k.lathe([[0.13, 0], [0.12, 0.3], [0.09, 0.62], [0.15, 0.68, GF.b], [0.15, 0.84, GF.b], [0.12, 0.86, VF.under], [0.075, 0.7, VF.under], [0, 0.7, VF.under]], 16, W, 0, 0.32, 0.12, 'z');
    } else if (type === 'cannon') {
      k.box(0.26, 0.32, 1.1, W, 0, 0, 0, { b: 0.1, tl: 0.88 }); k.box(0.28, 0.08, 0.86, GF.v, 0, 0, 0, { b: 0.03 }); tube(k, 0.1, 0, 0.02, 0.4, 1.78, D, GF.v); k.lathe([[0.1, 0], [0.135, 0.03], [0.135, 0.12], [0.1, 0.15]], 14, W, 0, 0.02, 0.9, 'z');
    } else if (type === 'missile') {
      var big = kind === 'rear', a = k.mark(), w = big ? 0.66 : 0.4, h = big ? 0.48 : 0.42; k.box(w, h, 1.16, W, 0, 0, 0, { b: 0.1 }); k.box(w + 0.02, h * 0.28, 0.8, GF.r, 0, 0, -0.02, { b: 0.03 });
      (big ? [[-0.15, 0.11], [0.15, 0.11], [-0.15, -0.11], [0.15, -0.11]] : [[0, 0.095], [0, -0.095]]).forEach(function (p) { k.rod(0.105, 0.105, 0.04, 16, D, p[0], p[1], 0.58, 'z'); k.ball(0.082, 0.082, 0.2, GF.r, p[0], p[1], 0.58, { nu: 14 }); });
      k.turn(a, 0.2, 0, 0, 0, big ? 0.34 : 0.1, 0);
    } else if (type === 'mine') {
      k.box(0.94, 0.12, 0.62, W, 0, 0.08, 0, { b: 0.05 }); k.box(0.96, 0.04, 0.5, GF.o, 0, 0.08, 0, { b: 0.015 }); [-0.29, 0, 0.29].forEach(function (x) { mineShape(k, 0.14, x, 0.14, 0); });
    }
    g.add(k.mesh(m)); return g;
  }
  function mineShape(k, r, x, y, f) { k.lathe([[0, 0], [r, 0], [r * 1.06, r * 0.12], [r, r * 0.34], [r * 0.72, r * 0.5, GF.o], [r * 0.4, r * 0.56], [r * 0.34, r * 0.72, M.tail], [0, r * 0.8, M.tail]], 18, GF.w, x, y, f, 'y'); }

