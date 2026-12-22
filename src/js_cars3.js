  /* ---------- paints and trim ---------- */
  var M_BEFORE = Object.keys(M).map(function (k) { return M[k]; });   /* the material objects themselves: a paint redefined below under an old name still counts as new */
  M.mint = std(0x74c6b0, 0.4, 0.1); M.carWhite = std(0xdde2e6, 0.35, 0.1); M.sea = std(0x3f6591, 0.3, 0.35);
  M.sage = std(0x7d9c74, 0.5, 0.15); M.ivory = std(0xcabd9f, 0.35, 0.2); M.nocturne = std(0x465364, 0.35, 0.3); M.arctic = std(0x4b9fcb, 0.35, 0.2);
  M.coral = std(0xe67a8f, 0.4, 0.1); M.deepBlue = std(0x264a9e, 0.3, 0.3); M.obsidian = std(0x23272f, 0.28, 0.4); M.busGreen = std(0x3aa655, 0.5, 0.1);
  M.fireRed = std(0xe01f1f, 0.4, 0.15); M.towYellow = std(0xf4b400, 0.45, 0.1); M.waterBlue = std(0x2f8fe0, 0.4, 0.3);
  M.forest = std(0x2f4a3a, 0.45, 0.2); M.latte = std(0xa89880, 0.4, 0.2); M.pearl = std(0xe0e1dc, 0.3, 0.15); M.marble = std(0x66727f, 0.4, 0.25);
  M.blaze = std(0xc96f22, 0.4, 0.25); M.dandy = std(0x3a72bd, 0.4, 0.2); M.gloss = std(0x0c0d10, 0.18, 0.5);
  M.rim = std(0xc9ccd1, 0.3, 0.8); M.rimDark = std(0x2a2c30, 0.4, 0.6); M.chrome = std(0xdfe3e8, 0.15, 0.9);
  M.drl = new T.MeshBasicMaterial({ color: 0xffffff }); M.amber = new T.MeshBasicMaterial({ color: 0xffa21a }); M.tailHot = new T.MeshBasicMaterial({ color: 0xff9a8a });
  M.avRed = std(0xb3242c, 0.35, 0.25); M.g80Green = std(0x1f3a33, 0.25, 0.45); M.nBlue = std(0x5e98d8, 0.55, 0.05); M.terra = std(0xb0573a, 0.45, 0.15);
  M.iceberg = std(0x8bb0a5, 0.4, 0.2); M.khaki = std(0x6d6d46, 0.6, 0.1);
  M.polBlue = new T.MeshBasicMaterial({ color: C(0x1a3f9a) }); M.polYellow = new T.MeshBasicMaterial({ color: C(0xf2c318) }); M.lime = new T.MeshBasicMaterial({ color: C(0xb5d334) });
  M.nOrange = new T.MeshBasicMaterial({ color: C(0xff4a1a) }); M.sosRed = new T.MeshBasicMaterial({ color: C(0xd81e1e) });
  M.barRed = new T.MeshBasicMaterial({ color: 0xff2a2a }); M.barBlue = new T.MeshBasicMaterial({ color: 0x3a6cff });
  M.sandBrown = std(0x84664a, 0.4, 0.3); M.navy = std(0x26344d, 0.3, 0.4); M.sienna = std(0xdd7430, 0.45, 0.1); M.silverGrey = std(0x8794a2, 0.3, 0.55);
  M.burgundy = std(0x6e1f28, 0.3, 0.4); M.tan = std(0xb0986c, 0.5, 0.1); M.parcel = std(0xe6bb28, 0.5, 0.1); M.racing = std(0xefb70c, 0.3, 0.2); M.boxOrange = new T.MeshBasicMaterial({ color: C(0xe8862a) });
  M.advGreen = std(0x5f8f3e, 0.45, 0.15); M.carib = std(0x1b9cc0, 0.4, 0.2); M.butter = std(0xecd17c, 0.5, 0.05); M.smokeBlue = std(0x55789c, 0.4, 0.25);
  M.graphite = std(0x3b4048, 0.35, 0.35); M.flame = std(0xd9361e, 0.35, 0.2); M.wolfGrey = std(0x62707d, 0.55, 0.05); M.jungle = std(0x4f5d49, 0.5, 0.15); M.teal = std(0x2f7f86, 0.4, 0.25);
  M.yacht = std(0x24566f, 0.3, 0.4); M.orchid = std(0x7a6aa8, 0.35, 0.25); M.copper = std(0x9a4f2e, 0.35, 0.4); M.grabber = std(0x1f7fe0, 0.35, 0.2);
  M.plate = new T.MeshBasicMaterial({ color: C(0xe9e9e4) }); M.plateEV = new T.MeshBasicMaterial({ color: C(0x4a9ae8) });
  /* paint, glass and metal (graphics upgrade, after the mockup): every paint above becomes a clearcoat paint with smooth-shaded,
     rounded edges; glass and chrome turn reflective. All of them reflect the sky's environment map (js_fx2.js) */
  (function () {
    var METAL = { rim: 1, rimDark: 1, chrome: 1, gloss: 1 };
    Object.keys(M).forEach(function (k) {
      var m = M[k];
      if (M_BEFORE.indexOf(m) >= 0 || !m || !m.isMeshStandardMaterial) return;
      var p = METAL[k]
        ? new T.MeshPhysicalMaterial({ color: m.color, roughness: Math.min(m.roughness, k === 'chrome' ? 0.12 : 0.28), metalness: Math.max(m.metalness, k === 'gloss' ? 0.5 : 0.9), clearcoat: k === 'gloss' ? 1 : 0.4, clearcoatRoughness: 0.08, flatShading: false })
        : new T.MeshPhysicalMaterial({ color: m.color, roughness: clamp(m.roughness * 0.9, 0.22, 0.5), metalness: clamp(m.metalness + 0.1, 0.15, 0.55), clearcoat: 1, clearcoatRoughness: 0.05, flatShading: false });
      p.envMapIntensity = METAL[k] ? 0.7 : 0.45;   /* the sky map is bright by day: enough for a sheen, not enough to wash the colour out */
      M[k] = p; ENV_MATS.push(p);
    });
    M.glass = new T.MeshPhysicalMaterial({ color: C(0x16212e), roughness: 0.05, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02, flatShading: true });
    M.glass.envMapIntensity = 0.8; ENV_MATS.push(M.glass);
  })();
  function textMat(text, fg, bg, w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'), tx = new T.CanvasTexture(c);
    canvasFont('900 64px "Noto Sans KR"', text, function () {   /* drawn again when the font arrives (js_world3.js) */
      x.fillStyle = bg; x.fillRect(0, 0, w, h);
      x.fillStyle = fg; x.font = '900 ' + Math.round(h * 0.74) + 'px "Noto Sans KR", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * 0.54);
    }, tx);
    tx.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map: tx });
  }

  /* ---------- player cars: 52 vehicles; game traits here, movement from the real figures in SPECS ---------- */
  function carDef(o) {
    var d = { bulletMul: 1, ramMul: 1, bombMul: 1, debrisMul: 1, evade: 0, mgRate: 1, scrapMul: 1, itemDur: 1, shieldRegen: false, brakeMul: 1, overT: 4 };
    for (var k in o) d[k] = o[k];
    return d;
  }
  var CARS = {
    laser: carDef({ name: '레이저', role: '경차 · 회피형', group: '경차', price: 0, hp: 100, mgRate: 1.4, cd: 6, skill: 'dash', skillName: '틈새 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '키 큰 상자형 경차. 기관총 연사 40% 증가로 연사가 가장 빠르다', feel: '가볍게 방향을 바꾸지만 힘이 약해 속도가 더디게 붙고 오르막에서 처진다', loadout: { front: null, roof: 'mg' } }),
    dolphin: carDef({ name: '돌고래', role: '전기 해치백 · 회피형', group: '승용', price: 400, hp: 105, cd: 8, skill: 'roar', skillName: '초음파', skillDesc: '전방 충격파로 앞쪽 적에게 큰 피해, 적 탄환 소거',
      trait: '작은 차체와 낮은 무게중심', feel: '반응은 즉시 오지만 출력이 작아 고속에서 힘이 빠진다', loadout: { front: null, roof: 'bolt' } }),
    avante: carDef({ name: '아방떼', role: '준중형 세단 · 실속형', group: '승용', price: 350, hp: 120, scrapMul: 1.2, cd: 6, skill: 'dash', skillName: '틈새 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '가볍고 낮은 차체. 고철을 20% 더 모은다', feel: '가벼워서 방향은 잘 바꾸지만 123마력이라 고속에서 속도가 더디게 붙는다', loadout: { front: null, roof: 'mg', rear: null } }),
    bmw5: carDef({ name: '오시리얼', role: '수입 세단 · 주행 보조형', group: '승용', price: 900, hp: 160, brakeMul: 1.15, cd: 10, skill: 'auto', skillName: '주행 보조', skillDesc: '4초 동안 스스로 위험을 피하고 피해를 반만 받는다',
      trait: '후륜구동 스포츠 세단. 제동이 15% 강하다', feel: '긴 축거와 후륜구동으로 230 km/h까지 차분하게 올라가고, 190마력이라 급하지는 않다', loadout: { front: null, roof: 'laser', side: 'missile' } }),
    p911: carDef({ name: '구일일', role: '스포츠카 · 초고속형', group: '승용', price: 1300, hp: 115, evade: 0.3, cd: 5, skill: 'dash', skillName: '런치 컨트롤', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '최고속도 294 km/h로 가장 빠르다. 낮은 차체라 적 탄환의 30%가 빗나간다', feel: '가볍고 짧아 생각하는 대로 움직이고, 후륜구동 394마력으로 끝없이 속도가 붙는다. 내구는 약하다', loadout: { front: 'shotgun', roof: 'laser', rear: null } }),
    grand: carDef({ name: '그랜절', role: '대형 세단 · 균형형', group: '승용', price: 400, hp: 150, cd: 5, skill: 'salvo', salvo: 4, skillName: '연속 발사', skillDesc: '미사일 4발을 발사. 쿨타임이 짧다',
      trait: '약점이 없는 균형형. 고유 기술 쿨타임이 5초로 짧다', feel: '길고 낮은 차체가 고속에서 안정적이고, 속도는 부드럽게 꾸준히 붙는다', loadout: { front: null, roof: 'mg', rear: 'missile' } }),
    eclass: carDef({ name: '이클래식', role: '수입 세단 · 방어형', group: '승용', price: 900, hp: 170, bombMul: 0.7, cd: 9, skill: 'shield', shieldT: 3, skillName: '에어 방어막', skillDesc: '3초 동안 모든 피해를 막는다',
      trait: '두꺼운 차체로 폭격 피해 30% 감소', feel: '250 km/h까지 올라가고 사륜구동이라 고속에서도 흔들리지 않는다', loadout: { front: null, roof: 'mg', side: 'missile' } }),
    g80: carDef({ name: '지팔공', role: '고급 세단 · 방어형', group: '승용', price: 950, hp: 175, bulletMul: 0.8, cd: 9, skill: 'shield', shieldT: 3, skillName: '이중 접합 유리', skillDesc: '3초 동안 모든 피해를 막는다',
      trait: '두꺼운 유리와 차체로 탄환 피해 20% 감소', feel: '긴 축거와 사륜구동으로 250 km/h까지 흔들림 없이 올라간다', loadout: { front: null, roof: 'laser', side: 'missile' } }),
    casper: carDef({ name: '캐스터 EV', role: '경형 전기차 · 회피형', group: '전기', price: 350, hp: 105, evade: 0.25, cd: 6, skill: 'dash', skillName: '깜짝 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '작은 차체라 적 탄환의 25%가 빗나간다', feel: '짧고 가벼워 잽싸게 움직이지만 115마력이라 150 km/h에서 멈춘다', loadout: { front: null, roof: 'bolt' } }),
    atto: carDef({ name: '아또 3', role: '전기 SUV · 자동 조준형', group: '전기', price: 500, hp: 130, shieldRegen: true, cd: 10, skill: 'emp', skillName: '방전', skillDesc: '주변 드론을 모두 떨어뜨리고 적 탄환을 지운다',
      trait: '피격 1회를 막는 방어막이 10초마다 재충전', feel: '밟는 즉시 나가지만 최고속도가 낮다', loadout: { front: null, roof: 'bolt', rear: null } }),
    ionic: carDef({ name: '아이고닉', role: '전기 해치백 · 관통형', group: '전기', price: 600, hp: 140, cd: 7, skill: 'overdrive', skillName: 'V2L 과충전', skillDesc: '4초 동안 모든 무기의 연사가 2배',
      trait: '초급속 충전으로 고유 기술 쿨타임이 짧다', feel: '축거가 길어 직진은 안정적이고 방향 전환은 묵직하다', loadout: { front: null, roof: 'laser', rear: null } }),
    ionicn: carDef({ name: '아이고닉 N', role: '고성능 전기차 · 고속형', group: '전기', price: 1100, hp: 150, cd: 14, skill: 'nitro', skillName: 'N 그린 부스트', skillDesc: '10초 동안 가속과 연사가 크게 오른다',
      trait: '전기차 가운데 가장 빠르다(260 km/h)', feel: '609마력 사륜구동이라 어느 속도에서든 밟는 대로 튀어나간다', loadout: { front: 'shotgun', roof: 'laser', rear: null } }),
    ev3: carDef({ name: '이브 3', role: '소형 전기 SUV · 보급형', group: '전기', price: 450, hp: 125, itemDur: 1.2, cd: 7, skill: 'overdrive', skillName: 'V2L 과충전', skillDesc: '4초 동안 모든 무기의 연사가 2배',
      trait: 'V2L: 보급 상자 효과가 20% 더 오래간다', feel: '짧고 가벼워 잽싸게 움직이고, 최고속도는 170 km/h에서 멈춘다', loadout: { front: null, roof: 'bolt', rear: null } }),
    seal: carDef({ name: '물개', role: '전기 세단 · 고속형', group: '전기', price: 600, hp: 120, evade: 0.35, cd: 6, skill: 'dash', skillName: '미끄러지기', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '낮은 차체라 적 탄환의 35%가 빗나간다', feel: '낮게 깔려 고속에서도 좌우 이동이 그대로 살아 있다', loadout: { front: null, roof: 'bolt' } }),
    sealion: carDef({ name: '바다사자 7', role: '쿠페형 전기 SUV · 돌격형', group: '전기', price: 800, hp: 180, ramMul: 0.7, cd: 9, skill: 'roar', skillName: '포효', skillDesc: '전방 충격파로 앞쪽 적에게 큰 피해, 적 탄환 소거',
      trait: '낮은 무게중심의 쿠페형 차체. 충돌 피해 30% 감소', feel: '313마력 후륜구동. 2.2톤 차체를 뒤에서 꾸준히 밀고, 고속에서도 안정적이다', loadout: { front: 'shotgun', roof: null, rear: null } }),
    modely: carDef({ name: '모델 왜', role: '수입 전기 SUV · 자율주행형', group: '전기', price: 800, hp: 150, brakeMul: 1.25, cd: 10, skill: 'auto', skillName: '자율주행', skillDesc: '4초 동안 스스로 위험을 피하고 피해를 반만 받는다',
      trait: '회생 제동으로 제동이 25% 강하다', feel: '조용히 빠르게 붙고 급하게 선다', loadout: { front: null, roof: 'laser', rear: 'missile' } }),
    ev9: carDef({ name: '이브 9', role: '대형 전기 SUV · 중장갑형', group: '전기', price: 1000, hp: 210, ramMul: 0.6, cd: 9, skill: 'salvo', salvo: 6, skillName: '일제 사격', skillDesc: '미사일 6발을 한꺼번에 발사',
      trait: '3열 대형 차체로 충돌 피해 40% 감소', feel: '2.6톤이지만 700 Nm 듀얼 모터라 무게를 잊게 민다. 길고 무거워 좌우 이동은 느리다', loadout: { front: null, roof: 'mg', side: 'cannon', rear: 'missile' } }),
    cyber: carDef({ name: '사이다트럭', role: '전기 픽업 · 방어형', group: '전기', price: 1000, hp: 220, bulletMul: 0.4, ramMul: 0.3, cd: 8, skill: 'charge', skillName: '돌진', skillDesc: '1.6초 동안 무적으로 급가속, 닿은 적 격파',
      trait: '방탄 차체로 탄환 피해 60%, 충돌 피해 70% 감소', feel: '3톤 차체를 1,008 Nm 토크로 밀어붙인다. 길고 무거워 좌우 이동은 느리다', loadout: { front: null, side: 'cannon' } }),
    tivoli: carDef({ name: '티볼링', role: '소형 SUV · 돌파형', group: 'SUV', price: 350, hp: 115, cd: 7, skill: 'charge', skillName: '스트라이크', skillDesc: '1.6초 동안 무적으로 급가속, 닿은 적 격파',
      trait: '작고 가벼운 차체. 고유 기술 쿨타임이 짧다', feel: '짧은 축거로 잽싸게 움직이고 터보 토크로 가볍게 치고 나간다', loadout: { front: 'saw', roof: 'mg' } }),
    torres: carDef({ name: '도로스', role: '중형 SUV · 험로형', group: 'SUV', price: 500, hp: 150, debrisMul: 0.5, cd: 8, skill: 'charge', skillName: '험로 돌파', skillDesc: '1.6초 동안 무적으로 급가속, 닿은 적 격파',
      trait: '험로용 차체: 잔해, 고장 차량, 방호벽에 부딪혀 받는 피해 50% 감소', feel: '키가 큰 상자형 차체라 고속에서 좌우 이동이 둔해진다', loadout: { front: null, roof: 'mg', rear: 'missile' } }),
    torresevx: carDef({ name: '도로스 EV', role: '전기 SUV · 보급형', group: 'SUV', price: 650, hp: 160, itemDur: 1.3, cd: 10, skill: 'emp', skillName: '방전', skillDesc: '주변 드론을 모두 떨어뜨리고 적 탄환을 지운다',
      trait: 'V2L: 보급 상자 효과가 30% 더 오래간다', feel: '배터리 무게로 묵직하지만 밟는 즉시 반응한다', loadout: { front: null, roof: 'bolt', rear: 'mine' } }),
    actyon: carDef({ name: '액숀', role: '쿠페형 SUV · 회피형', group: 'SUV', price: 550, hp: 140, evade: 0.2, cd: 6, skill: 'dash', skillName: '액션 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '날렵한 차체라 적 탄환의 20%가 빗나간다', feel: '낮고 넓은 비례로 도로스보다 안정적이다', loadout: { front: 'shotgun', roof: 'mg' } }),
    santafe: carDef({ name: '산타패', role: '중형 SUV · 화력형', group: 'SUV', price: 650, hp: 165, bombMul: 0.8, cd: 8, skill: 'salvo', salvo: 5, skillName: '테일게이트 사격', skillDesc: '미사일 5발을 한꺼번에 발사',
      trait: '상자형 차체로 폭격 피해 20% 감소', feel: '281마력 터보와 사륜구동으로 언덕에서도 꾸준하고, 키가 커서 고속에서 좌우 이동이 둔하다', loadout: { front: 'saw', roof: 'mg', rear: 'missile' } }),
    sorento: carDef({ name: '쏘렌타', role: '중형 하이브리드 SUV · 균형형', group: 'SUV', price: 600, hp: 160, cd: 6, skill: 'overdrive', skillName: '하이브리드 부스트', skillDesc: '4초 동안 모든 무기의 연사가 2배',
      trait: '약점이 없는 균형형. 고유 기술 쿨타임이 짧다', feel: '하이브리드라 반응이 빠르고 속도가 고르게 붙는다', loadout: { front: null, roof: 'mg', rear: 'missile' } }),
    palisade: carDef({ name: '팰리세이브', role: '대형 SUV · 방어형', group: 'SUV', price: 850, hp: 205, ramMul: 0.75, bombMul: 0.85, cd: 9, skill: 'shield', shieldT: 3, skillName: '가족 보호', skillDesc: '3초 동안 모든 피해를 막는다',
      trait: '큰 차체와 두꺼운 범퍼. 충돌 피해 25%, 폭격 피해 15% 감소', feel: '2톤 차체를 281마력 터보로 넉넉하게 밀지만, 5 m가 넘어 좌우 이동이 느리다', loadout: { front: null, roof: 'mg', side: 'cannon' } }),
    gv80: carDef({ name: '지브이팔공', role: '고급 SUV · 중장갑형', group: 'SUV', price: 1000, hp: 210, bulletMul: 0.75, cd: 9, skill: 'roar', skillName: '경적', skillDesc: '전방 충격파로 앞쪽 적에게 큰 피해, 적 탄환 소거',
      trait: '두꺼운 차체와 유리로 탄환 피해 25% 감소', feel: '304마력 사륜구동이라 언덕에서도 여유가 있고, 긴 보닛의 후륜 기반 차체가 고속에서 안정적이다', loadout: { front: null, roof: 'mg', side: 'cannon' } }),
    rexton: carDef({ name: '렉스톤', role: '대형 SUV · 방어형', group: 'SUV', price: 850, hp: 200, bulletMul: 0.7, cd: 9, skill: 'shield', shieldT: 3, skillName: '프레임 방어', skillDesc: '3초 동안 모든 피해를 막는다',
      trait: '프레임 차체로 탄환 피해 30% 감소', feel: '디젤 토크로 오르막을 꾸준히 오르지만 반응이 한 박자 늦다', loadout: { front: null, roof: 'mg', side: 'cannon' } }),
    musso: carDef({ name: '무쏴', role: '디젤 픽업 · 화력형', group: 'SUV', price: 700, hp: 185, cd: 9, skill: 'salvo', salvo: 6, skillName: '일제 사격', skillDesc: '미사일 6발을 한꺼번에 발사',
      trait: '데크에 후면 슬롯이 2개', feel: '디젤 441 Nm 토크와 사륜구동으로 오르막에 강하다. 차체가 길어 방향 전환은 느리다', loadout: { front: 'saw', roof: 'mg', rear: 'missile', rear2: 'mine' } }),
    mussoev: carDef({ name: '무쏴 EV', role: '전기 픽업 · 과충전형', group: 'SUV', price: 950, hp: 190, overT: 6, cd: 8, skill: 'overdrive', skillName: 'V2L 과충전', skillDesc: '6초 동안 모든 무기의 연사가 2배',
      trait: '듀얼 모터 사륜구동. 과충전이 6초 동안 이어진다', feel: '413마력으로 픽업답지 않게 빠르게 치고 나간다', loadout: { front: null, roof: 'laser', rear: 'missile' } }),
    tasman: carDef({ name: '타스만두', role: '가솔린 픽업 · 험로 화력형', group: 'SUV', price: 800, hp: 195, debrisMul: 0.5, cd: 9, skill: 'salvo', salvo: 6, skillName: '일제 사격', skillDesc: '미사일 6발을 한꺼번에 발사',
      trait: '험로용 차체: 잔해와 방호벽 피해 50% 감소. 데크에 후면 슬롯 2개', feel: '281마력 터보와 사륜구동으로 언덕에 강하지만, 5.4 m 차체라 방향 전환이 느리다', loadout: { front: 'saw', roof: 'mg', rear: 'missile', rear2: 'mine' } }),
    porter: carDef({ name: '포터블', role: '1톤 트럭 · 화력형', group: '대형', price: 300, hp: 160, cd: 9, skill: 'salvo', salvo: 6, skillName: '일제 사격', skillDesc: '미사일 6발을 한꺼번에 발사',
      trait: '적재함에 후면 슬롯이 2개라 무기를 네 개까지 단다', feel: '좁고 높은 차체라 고속에서 좌우 이동이 크게 둔해지고 많이 기운다', loadout: { front: 'saw', roof: 'mg', rear: 'missile', rear2: 'missile' } }),
    pv5: carDef({ name: '피부이 택배', role: '전기 화물 밴 · 수집형', group: '대형', price: 500, hp: 170, scrapMul: 1.5, itemDur: 1.3, cd: 9, skill: 'barrage', skillName: '상자 투척', skillDesc: '포탄 11발을 부채꼴로 쏟아붓는다',
      trait: '넓은 화물칸: 고철을 50% 더 싣고, 보급 상자 효과가 30% 더 오래간다', feel: '전기 모터라 출발은 가볍지만 최고속도가 135 km/h로 낮고, 키가 커서 고속에서 기운다', loadout: { front: null, roof: 'mg', rear: 'mine' } }),
    cannonball: carDef({ name: '캐논발', role: '미니밴 · 포격형', group: '대형', price: 700, hp: 190, itemDur: 1.5, cd: 9, skill: 'barrage', skillName: '도어 일제포', skillDesc: '포탄 11발을 부채꼴로 쏟아붓는다',
      trait: '넉넉한 실내로 보급 상자 효과가 50% 더 오래간다', feel: '하이브리드라 반응이 빠르고, 길고 무거워 방향 전환은 느리다', loadout: { front: null, roof: 'mg', side: 'cannon' } }),
    ambul: carDef({ name: '스타리오 구급차', role: '구급차 · 회복형', group: '대형', price: 900, hp: 200, healMul: 2, cd: 14, skill: 'heal', skillName: '응급 처치', skillDesc: '내구를 60 회복한다',
      trait: '수리 키트 효과가 2배', feel: '디젤 토크로 꾸준히 밀지만 반응이 늦고, 높은 차체라 고속에서 크게 기운다', loadout: { front: null, roof: 'mg', side: 'missile' } }),
    police: carDef({ name: '소나기 순찰차', role: '순찰차 · 교란형', group: '대형', price: 800, hp: 150, evade: 0.15, cd: 12, skill: 'siren', skillName: '사이렌', skillDesc: '6초 동안 피난 차량이 길을 비키고 적의 사격이 멈춘다',
      trait: '경광등에 조준이 흐트러져 적 탄환의 15%가 빗나간다', feel: '낮고 긴 세단이라 고속에서 안정적이고, 160마력이라 속도는 천천히 붙는다', loadout: { front: null, roof: 'mg', rear: null } }),
    tow: carDef({ name: '번개렉카', role: '견인차 · 충돌형', group: '대형', price: 900, hp: 200, ramMul: 0.2, scrapMul: 2, cd: 8, skill: 'charge', skillName: '끌고 가기', skillDesc: '1.6초 동안 무적으로 급가속, 닿은 적 격파',
      trait: '충돌 피해 80% 감소. 고철 값이 2배', feel: '속도제한장치로 90 km/h에서 멈추고, 디젤이라 반응이 늦다', loadout: { front: 'saw', roof: 'mg', rear: null } }),
    fire: carDef({ name: '불끄미', role: '소방차 · 진압형', group: '대형', price: 1200, hp: 260, bombMul: 0.5, cd: 9, skill: 'roar', skillName: '물폭탄', skillDesc: '전방 충격파로 앞쪽 적에게 큰 피해, 적 탄환 소거',
      trait: '방화 차체로 폭격 피해 50% 감소', feel: '물 3톤을 실은 12톤 차체라 속도가 아주 느리게 붙고 오르막에서 크게 처진다', loadout: { front: 'water', roof: 'mg', side: null } }),
    bus: carDef({ name: '만원버스', role: '전기 시내버스 · 중장갑형', group: '대형', price: 1200, hp: 320, ramMul: 0.4, cd: 10, skill: 'shield', shieldT: 4, skillName: '문 닫습니다', skillDesc: '4초 동안 모든 피해를 막는다',
      trait: '내구가 가장 높고 충돌 피해 60% 감소. 차체가 11 m라 피하기 어렵다', feel: '전기 모터라 출발은 매끄럽지만 최고속도가 가장 낮고 오르막에서 처진다', loadout: { front: null, roof: 'mg', side: 'cannon', rear: 'mine' } }),
    k5: carDef({ name: '케이오', role: '중형 세단 · 실속형', group: '승용', price: 400, hp: 125, scrapMul: 1.15, cd: 6, skill: 'dash', skillName: '한 방 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '실속형: 고철을 15% 더 얻고, 고유 기술 쿨타임이 짧다', feel: '160마력 자연흡기라 속도는 천천히 붙지만, 가볍고 낮아 좌우 이동이 잽싸다', loadout: { front: 'shotgun', roof: 'mg' } }),
    sonata: carDef({ name: '쏘나티네 N', role: '스포츠 세단 · 고속형', group: '승용', price: 750, hp: 135, evade: 0.1, cd: 13, skill: 'nitro', skillName: 'N 라인 부스트', skillDesc: '10초 동안 가속과 연사가 크게 오른다',
      trait: '낮게 깔린 패스트백 차체라 적 탄환의 10%가 빗나간다', feel: '290마력 터보가 앞바퀴를 강하게 끈다. 중속에서 치고 나가는 힘이 좋고 고속에서 안정적이다', loadout: { front: null, roof: 'mg', rear: 'missile' } }),
    mustang: carDef({ name: '무스탕', role: '머슬카 · 화력형', group: '승용', price: 1100, hp: 150, mgRate: 1.15, cd: 9, skill: 'barrage', skillName: 'V8 일제포', skillDesc: '포탄 11발을 부채꼴로 쏟아붓는다',
      trait: '기관총 연사 15% 증가. 고유 기술로 포탄을 부채꼴로 쏟는다', feel: '493마력 V8 후륜구동. 밟는 만큼 밀어붙이지만 젖은 길과 흙길에서는 뒤가 쉽게 미끄러진다', loadout: { front: 'shotgun', roof: 'mg', side: 'cannon' } }),
    ev6: carDef({ name: '이브 6', role: '전기 크로스오버 · 대공형', group: '전기', price: 750, hp: 150, brakeMul: 1.2, cd: 10, skill: 'emp', skillName: 'V2L 방전', skillDesc: '주변 드론을 모두 떨어뜨리고 적 탄환을 지운다',
      trait: '회생 제동으로 제동이 20% 강하다', feel: '2.9 m 축거의 낮은 크로스오버. 후륜 모터가 조용히 꾸준하게 밀고, 직진이 안정적이다', loadout: { front: null, roof: 'bolt', rear: 'missile' } }),
    ioniq6: carDef({ name: '아이고닉 6', role: '전기 세단 · 회피형', group: '전기', price: 800, hp: 135, evade: 0.3, cd: 6, skill: 'dash', skillName: '유선형 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '물방울 같은 유선형 차체라 적 탄환의 30%가 빗나간다', feel: '공기저항이 작아 고속에서도 속도가 잘 붙는다. 길고 낮아 차로 변경이 매끄럽다', loadout: { front: null, roof: 'laser' } }),
    model3: carDef({ name: '모델 쓰리고', role: '수입 전기 세단 · 자율주행형', group: '전기', price: 750, hp: 140, brakeMul: 1.2, cd: 10, skill: 'auto', skillName: '자율주행', skillDesc: '4초 동안 스스로 위험을 피하고 피해를 반만 받는다',
      trait: '회생 제동으로 제동이 20% 강하다', feel: '가볍고 낮은 전기 세단. 밟는 즉시 반응하고 좌우 이동이 날카롭다', loadout: { front: null, roof: 'laser', rear: 'mine' } }),
    sportage: carDef({ name: '스포츠지', role: '준중형 SUV · 균형형', group: 'SUV', price: 500, hp: 150, debrisMul: 0.75, cd: 8, skill: 'roar', skillName: '부메랑 경적', skillDesc: '전방 충격파로 앞쪽 적에게 큰 피해, 적 탄환 소거',
      trait: '도심형 SUV 차체: 잔해, 고장 차량, 방호벽에 부딪혀 받는 피해 25% 감소', feel: '180마력 터보로 무난하게 달린다. 짧은 차체라 좌우 이동이 SUV치고 가볍다', loadout: { front: 'saw', roof: 'mg', rear: null } }),
    tucson: carDef({ name: '투싼타', role: '하이브리드 SUV · 과충전형', group: 'SUV', price: 600, hp: 155, itemDur: 1.2, cd: 7, skill: 'overdrive', skillName: '하이브리드 과충전', skillDesc: '4초 동안 모든 무기의 연사가 2배',
      trait: '보급 상자 효과가 20% 더 오래간다', feel: '모터가 터보의 빈틈을 메워 출발과 재가속이 빠르다. 키가 커서 고속에서 좌우 이동이 조금 둔하다', loadout: { front: null, roof: 'mg', rear: 'missile' } }),
    gv70: carDef({ name: '지브이칠공', role: '고급 SUV · 방어형', group: 'SUV', price: 900, hp: 185, bulletMul: 0.85, cd: 9, skill: 'shield', shieldT: 3, skillName: '방패 문양', skillDesc: '3초 동안 모든 피해를 막는다',
      trait: '두꺼운 차체로 탄환 피해 15% 감소', feel: '304마력 사륜구동. 긴 보닛의 후륜 기반 차체가 미끄러운 길에서도 침착하다', loadout: { front: null, roof: 'mg', side: 'cannon' } }),
    carni: carDef({ name: '카니발레', role: '대형 미니밴 · 지원형', group: '대형', price: 750, hp: 195, healMul: 1.5, itemDur: 1.2, cd: 13, skill: 'heal', skillName: '차박 정비', skillDesc: '내구를 60 회복한다',
      trait: '루프박스에 공구를 싣고 다닌다. 수리 키트 효과 1.5배, 보급 상자 효과 20% 연장', feel: '3.5 가솔린 294마력으로 2톤 차체를 넉넉히 민다. 5 m가 넘어 방향 전환은 느리다', loadout: { front: null, roof: 'mg', side: 'missile' } }),
    morning: carDef({ name: '모닝콜', role: '경차 · 연사형', group: '경차', price: 150, hp: 95, mgRate: 1.25, overT: 3, cd: 7, skill: 'overdrive', skillName: '알람 연사', skillDesc: '3초 동안 모든 무기의 연사가 2배',
      trait: '기관총 연사 25% 증가', feel: '1톤이 안 되는 차체라 좌우 이동이 아주 잽싸다. 76마력이라 속도는 천천히 붙고 오르막에서 처진다', loadout: { front: null, roof: 'mg' } }),
    spark: carDef({ name: '스파클', role: '경차 · 실속형', group: '경차', price: 120, hp: 90, scrapMul: 1.2, cd: 5, skill: 'dash', skillName: '번쩍 대시', skillDesc: '1.2초 동안 무적으로 급가속',
      trait: '가장 가벼운 차. 고철을 20% 더 얻고, 고유 기술 쿨타임이 5초로 짧다', feel: '910 kg으로 가장 가볍다. 낮은 차체라 경차치고 고속에서 덜 흔들린다', loadout: { front: 'shotgun', roof: null } }),
    caspert: carDef({ name: '캐스터 터보', role: '경형 SUV · 돌파형', group: '경차', price: 250, hp: 110, debrisMul: 0.7, cd: 7, skill: 'charge', skillName: '꼬마 돌진', skillDesc: '1.6초 동안 무적으로 급가속, 닿은 적 격파',
      trait: '경형 SUV 차체: 잔해, 고장 차량, 방호벽에 부딪혀 받는 피해 30% 감소', feel: '100마력 터보라 경차 가운데 가장 힘이 좋다. 키가 커서 흙길과 자갈길에서 손해가 작다', loadout: { front: 'saw', roof: 'mg' } }),
    rayev: carDef({ name: '레이저 EV', role: '경형 전기 박스카 · 보급형', group: '경차', price: 300, hp: 105, itemDur: 1.3, cd: 10, skill: 'emp', skillName: '방전', skillDesc: '주변 드론을 모두 떨어뜨리고 적 탄환을 지운다',
      trait: 'V2L: 보급 상자 효과가 30% 더 오래간다', feel: '모터라 출발이 가볍고 조용하다. 배터리 무게로 레이저보다 묵직하고, 키가 커서 고속에서 기운다', loadout: { front: null, roof: 'bolt' } })
  };
  var CAR_ORDER = ['laser', 'morning', 'spark', 'caspert', 'rayev', 'dolphin', 'avante', 'grand', 'k5', 'sonata', 'bmw5', 'g80', 'eclass', 'p911', 'mustang', 'casper', 'atto', 'ev3', 'ev6', 'ionic', 'ionicn', 'ioniq6', 'seal', 'sealion', 'modely', 'model3', 'ev9', 'cyber', 'tivoli', 'torres', 'torresevx', 'actyon', 'sportage', 'tucson', 'sorento', 'santafe', 'palisade', 'gv70', 'gv80', 'rexton', 'musso', 'mussoev', 'tasman', 'porter', 'pv5', 'cannonball', 'carni', 'ambul', 'police', 'tow', 'fire', 'bus'];
  /* basic skill: every car has one besides its own special skill; which one depends on the kind of car. Short cooldown, small effect */
  var BASICS = {
    step: { name: '퀵 스텝', cd: 3, desc: '옆 차로로 순간 이동하고 그동안 0.35초 무적. 좌우 입력 방향으로, 입력이 없으면 덜 위험한 쪽으로 움직인다' },
    burst: { name: '순간 가속', cd: 5, desc: '1.2초 동안 속도를 시속 47 km 더 낸다. 무적은 아니다' },
    pulse: { name: '회생 펄스', cd: 6, desc: '반경 24 m 안의 적 탄환과 로켓을 지운다' },
    bash: { name: '옆구리 밀치기', cd: 4, desc: '양옆에 붙은 적에게 피해 5를 주고 옆 차로로 밀어낸다. 추격차의 들이받기를 끊는다' },
    horn: { name: '경적', cd: 5, desc: '1.8초 동안 앞의 피난 차량이 길을 비키고, 앞쪽 오토바이와 버기가 내 차로에서 밀려난다' }
  }, BASIC_BY_GROUP = { '경차': 'step', '승용': 'burst', '전기': 'pulse', 'SUV': 'bash', '대형': 'horn' };
  var SPEC_MAX = { top: 0, nm: 0, climb: 0 };
  CAR_ORDER.forEach(function (k) {
    var c = CARS[k]; c.key = k; deriveCar(c, SPECS[k]); c.basic = c.basic || BASIC_BY_GROUP[c.group];
    SPEC_MAX.top = Math.max(SPEC_MAX.top, c.spec.top); SPEC_MAX.nm = Math.max(SPEC_MAX.nm, c.spec.nm); SPEC_MAX.climb = Math.max(SPEC_MAX.climb, c.climb);
  });

  /* ---------- one mesh, one material for a whole vehicle (1.7) ----------
     A car used to be a dozen meshes, one per finish. Now paint, glass, rubber, chrome, black plastic and lamps are told apart per vertex, so a
     car is a single draw for its body and one for each axle. Two vertex attributes carry it:
       vcol  colour (square root, so dark tones keep their steps in 8 bits) and how open the spot is to the sky (1 = open, 0 = under the car)
       surf  roughness, metalness, how much it mirrors, and its kind: 0 trim, 1 paint (tinted by the material's colour), 2 white or amber
             lamp, 3 tail lamp, 4 plates and livery that stay readable at night
     Mirrored sky ends at the horizon: below it the paint shows a dark road instead of a second sky, which is what makes a flank read as lacquer */
  var SKIN_DEF = { vcol: [1, 1, 1, 1], surf: [0.35, 0.2, 1, 0.1255] };   /* a shard of debris in a car's paint has neither attribute: it is all paint */
  function skinShader(sh) {
    T.Material.prototype.onBeforeCompile.call(this, sh);   /* the hills (js_hill.js) */
    sh.uniforms.uLampW = { value: M.drl.color }; sh.uniforms.uLampR = { value: M.tail.color };   /* live: postLights() turns them up after dark */
    sh.vertexShader = sh.vertexShader.replace('#include <common>', 'attribute vec4 vcol;\nattribute vec4 surf;\nvarying vec4 vVcol;\nvarying vec4 vSurf;\n#include <common>')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvVcol = vcol;\n\tvSurf = surf;');
    var env = T.ShaderChunk.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;', 'return PI * envMapColor.rgb * envMapIntensity * 0.6 * vVcol.a;')
      .replace('return envMapColor.rgb * envMapIntensity;', 'return envMapColor.rgb * envMapIntensity * vSurf.z * vVcol.a * mix( 0.16, 1.0, smoothstep( -0.14, 0.05, reflectVec.y ) );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'uniform vec3 uLampW;\nuniform vec3 uLampR;\nvarying vec4 vVcol;\nvarying vec4 vSurf;\n#include <common>')
      .replace('#include <envmap_physical_pars_fragment>', env)
      .replace('#include <color_fragment>', '\tfloat kind = floor( vSurf.w * 8.0 + 0.5 );\n\tvec3 tint = vVcol.rgb * vVcol.rgb;\n\tdiffuseColor.rgb = ( kind == 1.0 ? diffuseColor.rgb * tint : tint ) * ( 0.25 + 0.75 * vVcol.a );\n\tif ( kind == 2.0 || kind == 3.0 ) { totalEmissiveRadiance += tint * ( kind == 2.0 ? uLampW.r : uLampR.r ); diffuseColor.rgb *= 0.25; }\n\tif ( kind == 4.0 ) totalEmissiveRadiance += tint * 0.22;')
      .replace('#include <roughnessmap_fragment>', '\tfloat roughnessFactor = vSurf.x;')
      .replace('#include <metalnessmap_fragment>', '\tfloat metalnessFactor = vSurf.y;')
      .replace('#include <lights_physical_fragment>', T.ShaderChunk.lights_physical_fragment.replace('material.clearcoat = clearcoat;', 'material.clearcoat = clearcoat * smoothstep( 0.2, 0.8, vSurf.z );'));
  }
  function skinMat(color) {
    var m = new T.MeshPhysicalMaterial({ color: color.isColor ? color : C(color), clearcoat: 1, clearcoatRoughness: 0.05 });
    m.onBeforeCompile = skinShader; m.defaultAttributeValues = SKIN_DEF; m.envMapIntensity = 0.8; ENV_MATS.push(m);
    if (typeof envRT !== 'undefined' && envRT) m.envMap = envRT.texture;   /* built after the sky map was baked: take it now */
    return m;
  }
  var finN = 0;
  function vfinC(c, rough, metal, sky, kind) { return { r: 255 * Math.sqrt(c.r), g: 255 * Math.sqrt(c.g), b: 255 * Math.sqrt(c.b), u: 255 * rough, m: 255 * metal, e: 255 * sky, k: 32 * (kind || 0), id: finN++ }; }
  function vfin(hex, rough, metal, sky, kind) { return vfinC(hex.isColor ? hex : C(hex), rough, metal, sky, kind); }
  /* the finish that stands for one of the game's materials */
  function finOf(m) {
    if (m.k !== undefined) return m;
    if (m.userData.fin) return m.userData.fin;
    var f;
    if (m === M.tail || m === M.tailHot) f = m === M.tail ? VF.tail : VF.tailH; else   /* deeper than the sprites' red: the day exposure lifts it */
    if (m.isMeshBasicMaterial) f = vfinC(m.color, 0.2, 0, 0.6, [M.head, M.drl, M.amber, M.lamp, M.eye, M.coil].indexOf(m) >= 0 ? 2 : 4);
    else f = vfinC(m.color, m.roughness, m.metalness, m.clearcoat > 0.3 || m.roughness < 0.35 ? 1 : (m.metalness > 0.6 ? 0.8 : 0.25), 0);
    return (m.userData.fin = f);
  }
  var VF = {   /* the finishes every vehicle shares */
    paint: vfin(0xffffff, 0.36, 0.15, 0.72, 1), satin: vfin(0xffffff, 0.55, 0.1, 0.35, 1), glass: vfin(0x1a2a3c, 0.06, 0.25, 1), gloss: vfin(0x0d0f13, 0.12, 0.2, 1), blk: vfin(0x23262b, 0.62, 0.05, 0.22),
    under: vfin(0x0b0c0e, 0.95, 0, 0), tread: vfin(0x1b1c1f, 0.9, 0, 0.1), wall: vfin(0x2a2c30, 0.75, 0, 0.18), silver: vfin(0xc4cad2, 0.28, 0.75, 0.9), chrome: vfin(0xdfe4ea, 0.12, 0.9, 1), rimD: vfin(0x33373e, 0.32, 0.6, 0.9), well: vfin(0x15171a, 0.7, 0.2, 0.15),
    tail: vfin(0xff2a18, 0.2, 0, 0.5, 3), tailH: vfin(0xff7a5c, 0.2, 0, 0.5, 3), lens: vfin(0x4a0a0d, 0.08, 0.1, 1), lensW: vfin(0x3a424c, 0.08, 0.4, 1), white: vfin(0xf4f4f0, 0.4, 0, 0.5), ink: vfin(0x1b2430, 0.6, 0, 0.1), mir: vfin(0x9db4c8, 0.06, 0.85, 1), skid: vfin(0xa9b0b8, 0.35, 0.65, 0.7)
  };
  /* piecewise-linear table look-up */
  function lin(t, x) { var i = 1, n = t.length, a, b; if (x <= t[0][0]) return t[0][1]; while (i < n && x > t[i][0]) i++; if (i >= n) return t[n - 1][1]; a = t[i - 1]; b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1e-6); }
  function sstep(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  /* the kit a vehicle is assembled in. Points are [across, up, forward]; forward is -Z in the scene */
  function Kit(ao) { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; this.ao = ao || null; }
  var KP = Kit.prototype, kM = new T.Matrix4(), kE = new T.Euler(), kV = new T.Vector3(), kN2 = new T.Vector3(), BOXT = null;
  KP.v = function (x, y, z, nx, ny, nz, f, sh, sky) {
    var a = sky === undefined ? (this.ao ? this.ao(x, y, z, nx, ny, nz) : 1) : sky, q = sh === undefined ? 1 : Math.sqrt(sh);
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(Math.min(255, f.r * q), Math.min(255, f.g * q), Math.min(255, f.b * q), 255 * a); this.s.push(f.u, f.m, f.e, f.k);
    return this.p.length / 3 - 1;
  };
  KP.at = function () { return this.p.length / 3; };
  /* a surface of nu by nv points. P(i, j) places a point, F(i, j) names the finish of a cell (nothing: no cell). Normals are smooth within one call,
     so a hard edge is simply where two calls meet. o: wrap (closed round), c (a point inside) or dir (which way it faces), flip, mid (halves meet at x = 0), sh(i, j) */
  KP.grid = function (nu, nv, P, F, o) {
    o = o || {};
    var n = nu * nv, X = new Float32Array(n * 3), N = new Float32Array(n * 3), cu = o.wrap ? nu : nu - 1, i, j, k, a, b, c, d, q, S = 0, ids = new Map(), me = this, x1, y1, z1, x2, y2, z2, nx, ny, nz, sg, f, l, fn = typeof F === 'function';
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { q = P(i, j); k = (i * nv + j) * 3; X[k] = q[0]; X[k + 1] = q[1]; X[k + 2] = -q[2]; }
    for (i = 0; i < cu; i++) for (j = 0; j < nv - 1; j++) {
      a = (i * nv + j) * 3; b = ((i + 1) % nu * nv + j) * 3; c = b + 3; d = a + 3;
      x1 = X[c] - X[a]; y1 = X[c + 1] - X[a + 1]; z1 = X[c + 2] - X[a + 2]; x2 = X[d] - X[b]; y2 = X[d + 1] - X[b + 1]; z2 = X[d + 2] - X[b + 2];
      nx = y1 * z2 - z1 * y2; ny = z1 * x2 - x1 * z2; nz = x1 * y2 - y1 * x2;
      [a, b, c, d].forEach(function (e) { N[e] += nx; N[e + 1] += ny; N[e + 2] += nz; });
      if (o.c) S += nx * ((X[a] + X[c]) / 2 - o.c[0]) + ny * ((X[a + 1] + X[c + 1]) / 2 - o.c[1]) + nz * ((X[a + 2] + X[c + 2]) / 2 + o.c[2]);
      else if (o.dir) S += nx * o.dir[0] + ny * o.dir[1] - nz * o.dir[2];
    }
    sg = (o.c || o.dir ? S < 0 : o.flip) ? -1 : 1;
    function vid(e, i, j) {
      var key = e * 4096 + f.id, id = ids.get(key);
      if (id === undefined) {
        if (o.mid && Math.abs(X[e]) < 1e-4) N[e] = 0;
        l = sg / (Math.sqrt(N[e] * N[e] + N[e + 1] * N[e + 1] + N[e + 2] * N[e + 2]) || 1);
        id = me.v(X[e], X[e + 1], X[e + 2], N[e] * l, N[e + 1] * l, N[e + 2] * l, f, o.sh ? o.sh(i, j, f) : 1, o.sky); ids.set(key, id);
      }
      return id;
    }
    function same(a, b) { return Math.abs(X[a] - X[b]) + Math.abs(X[a + 1] - X[b + 1]) + Math.abs(X[a + 2] - X[b + 2]) < 1e-5; }
    for (i = 0; i < cu; i++) for (j = 0; j < nv - 1; j++) {
      f = fn ? F(i, j) : F; if (!f) continue; f = finOf(f);
      a = (i * nv + j) * 3; b = ((i + 1) % nu * nv + j) * 3; c = b + 3; d = a + 3;
      var A = vid(a, i, j), B = vid(b, (i + 1) % nu, j), Cc = vid(c, (i + 1) % nu, j + 1), D = vid(d, i, j + 1);
      if (!same(a, b) && !same(b, c)) { if (sg > 0) this.i.push(A, B, Cc); else this.i.push(A, Cc, B); }
      if (!same(c, d) && !same(d, a)) { if (sg > 0) this.i.push(A, Cc, D); else this.i.push(A, D, Cc); }
    }
    return this;
  };
  /* copies everything since `from` (a [vertex, index] mark) to the other side of the car */
  KP.mark = function () { return [this.at(), this.i.length]; };
  KP.mirror = function (from) {
    var n = this.at(), i, k, d = n - from[0], m = this.i.length;
    for (i = from[0]; i < n; i++) {
      this.p.push(-this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]); this.n.push(-this.n[i * 3], this.n[i * 3 + 1], this.n[i * 3 + 2]);
      for (k = 0; k < 4; k++) { this.c.push(this.c[i * 4 + k]); this.s.push(this.s[i * 4 + k]); }
    }
    for (i = from[1]; i < m; i += 3) this.i.push(this.i[i] + d, this.i[i + 2] + d, this.i[i + 1] + d);
    return this;
  };
  /* turns what was built since `from` about the origin, then moves it: for a pod that sits at an angle */
  KP.turn = function (from, rx, ry, rz, x, y, f) {
    kM.makeRotationFromEuler(kE.set(rx || 0, ry || 0, rz || 0)); kM.setPosition(x || 0, y || 0, -(f || 0));
    for (var i = from[0] * 3; i < this.p.length; i += 3) {
      kV.set(this.p[i], this.p[i + 1], this.p[i + 2]).applyMatrix4(kM); this.p[i] = kV.x; this.p[i + 1] = kV.y; this.p[i + 2] = kV.z;
      kV.set(this.n[i], this.n[i + 1], this.n[i + 2]).transformDirection(kM); this.n[i] = kV.x; this.n[i + 1] = kV.y; this.n[i + 2] = kV.z;
    }
    return this;
  };
  function boxTemplate() {
    var idx = [], face = [], k, s, c, P = [];
    for (c = 0; c < 8; c++) for (k = 0; k < 3; k++) P.push([(c & 1 ? 1 : -1) * (k === 0 ? 1 : 0.7), (c & 2 ? 1 : -1) * (k === 1 ? 1 : 0.7), (c & 4 ? 1 : -1) * (k === 2 ? 1 : 0.7)]);
    function tri(a, b, d) {
      var A = P[a], B = P[b], D = P[d], x1 = B[0] - A[0], y1 = B[1] - A[1], z1 = B[2] - A[2], x2 = D[0] - A[0], y2 = D[1] - A[1], z2 = D[2] - A[2];
      var o = (y1 * z2 - z1 * y2) * (A[0] + B[0] + D[0]) + (z1 * x2 - x1 * z2) * (A[1] + B[1] + D[1]) + (x1 * y2 - y1 * x2) * (A[2] + B[2] + D[2]) > 0;
      idx.push(a, o ? b : d, o ? d : b); return o ? [a, b, d] : [a, d, b];
    }
    for (k = 0; k < 3; k++) for (s = 0; s < 2; s++) {
      var u = 1 << (k + 1) % 3, v = 1 << (k + 2) % 3, b0 = s << k;
      face.push(tri(b0 * 3 + k, (b0 | u) * 3 + k, (b0 | u | v) * 3 + k)); tri(b0 * 3 + k, (b0 | u | v) * 3 + k, (b0 | v) * 3 + k);
    }
    for (k = 0; k < 3; k++) { var k1 = (k + 1) % 3, k2 = (k + 2) % 3; for (c = 0; c < 8; c++) if (!(c >> k & 1)) { var e = c | 1 << k; tri(c * 3 + k1, c * 3 + k2, e * 3 + k2); tri(c * 3 + k1, e * 3 + k2, e * 3 + k1); } }
    for (c = 0; c < 8; c++) tri(c * 3, c * 3 + 1, c * 3 + 2);
    return { idx: idx, face: face };
  }
  /* a box with softly rolled edges: flat faces, the bevels shaded from one face into the next. o: b (bevel), rx ry rz (turned), tw tl (top narrower: across, along), tf (top moved forward) */
  KP.box = function (w, h, l, mat, x, y, f, o) {
    o = o || {}; f = f || 0;
    var hx = w / 2, hy = h / 2, hz = l / 2, m = Math.min(hx, hy, hz), b = Math.min(o.b === undefined ? Math.min(0.03, m * 0.5) : o.b, m * 0.98), P = [], c, k, i, t, px, py, pz, F = finOf(mat), base = this.at(), nn = [], v0, q, a, bb, d, rot = o.rx || o.ry || o.rz;
    if (!BOXT) BOXT = boxTemplate();
    for (c = 0; c < 8; c++) for (k = 0; k < 3; k++) {
      px = (c & 1 ? 1 : -1) * (hx - (k === 0 ? 0 : b)); py = (c & 2 ? 1 : -1) * (hy - (k === 1 ? 0 : b)); pz = (c & 4 ? 1 : -1) * (hz - (k === 2 ? 0 : b));
      t = (py + hy) / (2 * hy);
      if (o.tw !== undefined) px *= 1 + (o.tw - 1) * t;
      if (o.tl !== undefined) pz *= 1 + (o.tl - 1) * t;
      if (o.tf) pz -= o.tf * t;
      P.push(px, py, pz);
    }
    for (k = 0; k < 3; k++) for (i = 0; i < 2; i++) {   /* true normals of the six faces (a tapered box's sides lean) */
      q = BOXT.face[k * 2 + i]; a = q[0] * 3; bb = q[1] * 3; d = q[2] * 3;
      kV.set(P[bb] - P[a], P[bb + 1] - P[a + 1], P[bb + 2] - P[a + 2]); kN2.set(P[d] - P[a], P[d + 1] - P[a + 1], P[d + 2] - P[a + 2]); nn.push(kV.cross(kN2).normalize().clone());
    }
    if (rot) kM.makeRotationFromEuler(kE.set(o.rx || 0, o.ry || 0, o.rz || 0));
    for (c = 0; c < 8; c++) for (k = 0; k < 3; k++) {
      i = c * 3 + k; v0 = kV.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); q = kN2.copy(nn[k * 2 + (c >> k & 1)]);
      if (rot) { v0.applyMatrix4(kM); q.transformDirection(kM); }
      this.v(v0.x + x, v0.y + y, v0.z - f, q.x, q.y, q.z, F, o.sh, o.sky);
    }
    for (i = 0; i < BOXT.idx.length; i++) this.i.push(base + BOXT.idx[i]);
    return this;
  };
  /* a turned part: prof = [radius, along, finish of the band that starts here?] from one end to the other, on the outside; ax: the axis it is turned about ('z' is forward) */
  KP.lathe = function (prof, seg, mat, x, y, f, ax, o) {
    return this.grid(seg, prof.length, function (i, j) {
      var a = i / seg * 6.2832, r = prof[j][0], t = prof[j][1], ca = Math.cos(a) * r, sa = Math.sin(a) * r;
      return ax === 'x' ? [x + t, y + ca, f + sa] : (ax === 'y' ? [x + ca, y + t, f + sa] : [x + ca, y + sa, f + t]);
    }, function (i, j) { return prof[j][2] || mat; }, Object.assign({ wrap: true, flip: ax !== 'y' }, o));
  };
  /* a plain round bar with rolled ends */
  KP.rod = function (r1, r2, len, seg, mat, x, y, f, ax, o) { var h = len / 2, b = Math.min(r1, r2, h) * 0.25; return this.lathe([[0, -h], [r1 - b, -h], [r1, -h + b], [r2, h - b], [r2 - b, h], [0, h]], seg, mat, x, y, f, ax, o); };
  /* an egg, or with pow < 1 a pebble with flatter sides: helmets, mirror shells, tanks */
  KP.ball = function (rx, ry, rf, mat, x, y, f, o) {
    var nu = (o && o.nu) || 14, nv = (o && o.nv) || 9, pw = (o && o.pow) || 1;
    function sp(v) { return pw === 1 ? v : (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), pw); }
    return this.grid(nu, nv, function (i, j) { var a = i / nu * 6.2832, b = (j / (nv - 1) - 0.5) * 3.1416, c = sp(Math.cos(b)); return [x + rx * c * sp(Math.cos(a)), y + ry * sp(Math.sin(b)), f + rf * c * sp(Math.sin(a))]; }, mat, Object.assign({ wrap: true, c: [x, y, f] }, o));
  };
  /* a plate lying on a surface S(a, b) = [x, y, f, nx, ny, nf]: raised by d, its edges rolled down onto the surface, its corners rounded by o.r. o.rot turns it, o.taper makes one end taller, o.tz its top wider */
  KP.plate = function (S, a, b, w, h, mat, d, o) {
    o = o || {};
    var rc = Math.min(o.r === undefined ? Math.min(w, h) * 0.32 : o.r, w / 2, h / 2), e = Math.min(0.012, h * 0.3, w * 0.3), cs = rc > 0.06 ? 3 : (rc > 0.02 ? 2 : (rc > 0.012 ? 1 : 0)), cols = [], i, n, t, ct = Math.cos(o.rot || 0), st = Math.sin(o.rot || 0), F = finOf(mat), lamp = F.k === 64 || F.k === 96, m = S(a, b), N, k = o.taper || 0, V = Math.max(1, Math.ceil(h / 0.12)), M1 = V + 2;
    function cap(s, i) { t = (cs ? i / cs : 1) * 1.5708; cols.push([s * (w / 2 - Math.max(e, rc * (1 - Math.cos(t)))), h / 2 - rc + rc * Math.sin(t), 0]); }
    cols.push([-w / 2, h / 2 - rc, 1]); for (i = cs ? 1 : 0; i <= cs; i++) cap(-1, i);
    n = Math.max(1, Math.ceil((w - 2 * rc) / (o.seg || 0.17)));
    for (i = 1; i < n; i++) cols.push([-w / 2 + rc + (w - 2 * rc) * i / n, h / 2, 0]);
    for (i = cs; i >= (cs ? 1 : 0); i--) cap(1, i); cols.push([w / 2, h / 2 - rc, 1]);
    N = cols.length;
    return this.grid(N, V + 3, function (i, j) {
      var c = cols[i], u = c[0], tz = o.tz || 0, hh = Math.max(0.002, c[1] * (1 + k * u / w * 2)), v = j === 0 ? -hh : (j === M1 ? hh : ((j - 1) / V * 2 - 1) * Math.max(0, hh - e)), off = c[2] || j === 0 || j === M1 ? -0.006 : d, p; u *= 1 + tz * v / h * 2; p = S(a + u * ct - v * st, b + u * st + v * ct);
      return [p[0] + p[3] * off, p[1] + p[4] * off, p[2] + p[5] * off];
    }, F, { dir: [m[3], m[4], m[5]], sh: lamp && !o.flat ? function (i, j) { return (j === 0 || j === M1 ? 0.45 : 1) * (i === 0 || i === N - 1 ? 0.5 : 1); } : (o.sh === undefined ? null : function () { return o.sh; }), sky: lamp ? 1 : undefined });
  };
  /* small flat marks (pixels of a lamp, digits): two triangles each */
  KP.dot = function (S, a, b, w, h, mat, d, o) {
    var p, i, F = finOf(mat), id = [], sw = this.at(), r = (o && o.rot) || 0, ct = Math.cos(r), st = Math.sin(r), u, v, A, B, D, x1, y1, z1, x2, y2, z2;
    for (i = 0; i < 4; i++) { u = (i === 1 || i === 2 ? 1 : -1) * w / 2; v = (i > 1 ? 1 : -1) * h / 2; p = S(a + u * ct - v * st, b + u * st + v * ct); id.push(p); this.v(p[0] + p[3] * d, p[1] + p[4] * d, -(p[2] + p[5] * d), p[3], p[4], -p[5], F, 1, F.k >= 64 ? 1 : undefined); }
    A = id[0]; B = id[1]; D = id[2]; x1 = B[0] - A[0]; y1 = B[1] - A[1]; z1 = A[2] - B[2]; x2 = D[0] - A[0]; y2 = D[1] - A[1]; z2 = A[2] - D[2];
    if ((y1 * z2 - z1 * y2) * A[3] + (z1 * x2 - x1 * z2) * A[4] - (x1 * y2 - y1 * x2) * A[5] > 0) this.i.push(sw, sw + 1, sw + 2, sw, sw + 2, sw + 3); else this.i.push(sw, sw + 2, sw + 1, sw, sw + 3, sw + 2);
    return this;
  };
  /* a thin line drawn along a surface through points [a, b]: shut lines, creases, wipers */
  KP.seam = function (S, pts, w, mat, d) {
    var me = this;
    pts.slice(1).forEach(function (B, q) {
      var A = pts[q], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.sqrt(dx * dx + dy * dy) || 1, n = Math.max(2, Math.ceil(l / 0.14) + 1), nx = -dy / l * w / 2, ny = dx / l * w / 2, m = S((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
      me.grid(n, 2, function (i, j) { var t = i / (n - 1), s = j ? 1 : -1, p = S(A[0] + dx * t + nx * s, A[1] + dy * t + ny * s); return [p[0] + p[3] * d, p[1] + p[4] * d, p[2] + p[5] * d]; }, mat, { dir: [m[3], m[4], m[5]] });
    });
    return this;
  };
  /* a bar bent along a path of [across, up, forward] points: roof rails, roll bars, hoses */
  KP.sweep = function (pts, rx, ry, mat, o) {
    var n = pts.length, sg = (o && o.seg) || 6, c = pts[n >> 1];
    return this.grid(n + 2, sg, function (i, j) {
      var q = clamp(i - 1, 0, n - 1), p = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(n - 1, q + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], e = i === 0 || i === n + 1 ? 0 : 1, t = j / (sg - 1) * 6.2832 + 0.785, ca = Math.cos(t) * rx * e, sa = Math.sin(t) * ry * e, l, ux, uy, uz, vx, vy, vz;
      if (Math.abs(tx) > Math.abs(tz) + Math.abs(ty)) { ux = -tz; uy = 0; uz = tx; } else { ux = Math.abs(tz) + Math.abs(tx) < 1e-4 ? 1 : tz; uy = 0; uz = -tx; }   /* one side of the bar stays level */
      l = Math.sqrt(ux * ux + uz * uz) || 1; ux /= l; uz /= l; vx = ty * uz - tz * uy; vy = tz * ux - tx * uz; vz = tx * uy - ty * ux; l = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      return [p[0] + ux * ca + vx / l * sa, p[1] + uy * ca + vy / l * sa, p[2] + uz * ca + vz / l * sa];
    }, mat, Object.assign({ flip: o && o.flip }, o));
  };
  /* a round bar with rounded ends between two points: arms, legs, forks, struts */
  KP.limb = function (A, B, r1, r2, mat, seg) {
    var dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, ux, uy, uz, vx, vy, vz, q; dx /= l; dy /= l; dz /= l; seg = seg || 10;
    if (Math.abs(dy) > 0.9) { ux = 1; uy = 0; uz = 0; } else { ux = 0; uy = 1; uz = 0; }
    vx = uy * dz - uz * dy; vy = uz * dx - ux * dz; vz = ux * dy - uy * dx; q = Math.sqrt(vx * vx + vy * vy + vz * vz); vx /= q; vy /= q; vz /= q; ux = dy * vz - dz * vy; uy = dz * vx - dx * vz; uz = dx * vy - dy * vx;
    var P = [[0, -r1], [r1 * 0.7, -r1 * 0.7], [r1, 0], [r2, l], [r2 * 0.7, l + r2 * 0.7], [0, l + r2]];
    return this.grid(seg, 6, function (i, j) { var a = i / seg * 6.2832, c = Math.cos(a) * P[j][0], s = Math.sin(a) * P[j][0], t = P[j][1]; return [A[0] + dx * t + ux * c + vx * s, A[1] + dy * t + uy * c + vy * s, A[2] + dz * t + uz * c + vz * s]; }, mat, { wrap: true, c: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
  };
  /* takes in a plain mesh made elsewhere (its own place, turn and size), so it costs no draw of its own */
  KP.absorb = function (m, mat) {
    m.updateMatrix(); var g = m.geometry.clone().applyMatrix4(m.matrix), P = g.attributes.position, N = g.attributes.normal, F = finOf(mat || m.material), b = this.at(), i, n;
    for (i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), F);
    n = g.index ? g.index.count : P.count; for (i = 0; i < n; i++) this.i.push(b + (g.index ? g.index.getX(i) : i));
    g.dispose(); return this;
  };
  KP.mesh = function (mat) {
    var g = new T.BufferGeometry(), c = new T.BufferAttribute(new Uint8Array(this.c), 4, true), n = this.at();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('vcol', c); g.setAttribute('color', c);   /* the same buffer under a second name: bake() leaves a mesh with colours of its own as it is */
    g.setAttribute('surf', new T.BufferAttribute(new Uint8Array(this.s), 4, true));
    g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere();
    return shadowed(new T.Mesh(g, mat));
  };
  /* ---------- model helpers ---------- */
  var playerRoot = new T.Group(); scene.add(playerRoot);
  var headGlows = [];
  function pane(w, f1, y1, f2, y2, mat, lift) {
    var len = Math.sqrt((f2 - f1) * (f2 - f1) + (y2 - y1) * (y2 - y1));
    var m = new T.Mesh(new T.BoxGeometry(w, 0.035, len), mat);
    m.position.set(0, (y1 + y2) / 2 + (lift === undefined ? 0.025 : lift), -(f1 + f2) / 2);
    m.rotation.x = Math.atan2(-(y2 - y1), -(f2 - f1));
    return m;
  }
  function finishCar(key, g, wheels, lights) {
    if (CARS[key] && CARS[key].paint) NOMERGE.add(CARS[key].paint);   /* traffic copies of the car repaint it */
    var car = CARS[key], k;
    pairWheels(g, wheels); bake(g, wheels); wheels.forEach(function (wh) { bake(wh); });
    lights.head.forEach(function (p) { var s = glowSprite(0xfff0c0, 1.5, 0.5); s.position.set(p[0], p[1], -p[2] - 0.15); g.add(s); headGlows.push(s); });
    car.tails = [];
    lights.tail.forEach(function (p) { var s = glowSprite(0xff2a1a, p[3] || 1.4, 0.55); s.position.set(p[0], p[1], -p[2] + 0.1); s.userData.s0 = p[3] || 1.4; g.add(s); car.tails.push(s); });
    car.mounts = {};
    for (k in car.anchors) {
      var a = car.anchors[k], list = [], xs = slotKind(k) === 'side' ? [-a[0], a[0]] : [a[0]];
      xs.forEach(function (x) { var m = new T.Group(); m.position.set(x, a[1], -a[2]); g.add(m); list.push(m); });
      car.mounts[k] = list;
    }
    car.g = g; car.wheels = wheels; g.visible = false; playerRoot.add(g);
  }
  /* a weapon model is built only when the weapon on a mount changes, and the one taken off gives its geometry back (1.5): every run,
     menu visit and car picked built them anew and kept the old ones, a slow climb of graphics memory through a lesson */
  function equipCar(key, loadout) {
    var car = CARS[key];
    for (var k in car.mounts) car.mounts[k].forEach(function (m) {
      var w = EDU.arms && loadout[k] ? loadout[k] : '';
      if (m.userData.w === w && m.children.length === (w ? 1 : 0)) return;
      while (m.children.length) { var c = m.children[0]; m.remove(c); disposeTree(c); }
      m.userData.w = w;
      if (w) m.add(weaponMesh(w, slotKind(k), car.W));
    });
  }
  /* the shared materials (M.*) stay; a sprite's geometry is shared by every sprite in three.js, so only its own material goes */
  function disposeTree(o) { o.traverse(function (n) { if (n.isSprite) { if (n.material) n.material.dispose(); } else if (n.isMesh && n.geometry) n.geometry.dispose(); }); }
  /* ---------- how a car body is shaped ----------
     Everything is a function of where you are: Y(f) is the top line of the flank, crease(f) the shoulder line, side(f, y) how far out the flank is there,
     nose(a, y) and tail(a, y) the bumpers followed round their corners (a: distance along the bumper from the middle), roof and glass likewise.
     The same functions place the lamps, grilles, shut lines and handles, so those lie on the bodywork instead of being stuck to a box */
  function surfOf(fn, out) {
    return function (a, b) {
      var e = 0.012, p = fn(a, b), u = fn(a + e, b), v = fn(a, b + e), x1 = u[0] - p[0], y1 = u[1] - p[1], z1 = p[2] - u[2], x2 = v[0] - p[0], y2 = v[1] - p[1], z2 = p[2] - v[2];
      var nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2, l = out / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      return [p[0], p[1], p[2], nx * l, ny * l, -nz * l];
    };
  }
  /* a flat plane as a surface: a across, b up; tilt leans its top forward */
  function flatS(x, y, f, dir, tilt) { var c = Math.cos(tilt || 0), s = Math.sin(tilt || 0); return function (a, b) { return [x - a * dir, y + b * c, f + b * s, 0, -s * dir, c * dir]; }; }
  function sideS(s, x) { return function (a, b) { return [s * x, b, a, s, 0, 0]; }; }
  /* a Korean number plate: white, or pale blue on electric cars, two digits, a syllable block, four digits */
  var SEG7 = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'], plN = 7;
  var PLW = vfin(0xeef0ec, 0.45, 0, 0.3, 4), PLE = vfin(0xa9d4ee, 0.45, 0, 0.3, 4), PLK = vfin(0x1a222c, 0.6, 0, 0.1);
  function plateOn(k, S, a, y, ev, d, sc) {
    sc = sc || 1; var i, j, x = -0.205, s, w = 0.03 * sc, h = 0.058 * sc, t = 0.0105 * sc, n = plN = (plN * 7 + 3) % 9973;
    k.plate(S, a, y, 0.54 * sc, 0.135 * sc, VF.blk, d, { r: 0.02, seg: 0.3 }); k.plate(S, a, y, 0.515 * sc, 0.112 * sc, ev ? PLE : PLW, d + 0.006, { r: 0.016, seg: 0.3 });
    function q(dx, dy, ww, hh) { k.dot(S, a + dx * sc, y + dy * sc, ww, hh, PLK, d + 0.0085); }
    for (i = 0; i < 7; i++) {
      if (i === 2) { q(x - 0.004, 0.012, 0.012, 0.03 * sc); q(x + 0.018, 0.004, t, 0.056 * sc); q(x + 0.004, -0.02, 0.034 * sc, t); x += 0.078; continue; }
      s = SEG7[(n >> i) % 10];
      if (s[0] === '1') q(x, 0.0235, w, t); if (s[3] === '1') q(x, 0, w, t); if (s[6] === '1') q(x, -0.0235, w, t);
      for (j = 0; j < 2; j++) { if (s[j + 1] === '1') q(x + (j ? 0.0125 : -0.0125), 0.012, t, h * 0.5); if (s[j + 4] === '1') q(x + (j ? 0.0125 : -0.0125), -0.012, t, h * 0.5); }
      x += 0.062;
    }
  }
  /* the wheels of one axle in one mesh: a tyre with a sidewall, a rim sunk into it, spokes with depth, a disc behind them. st: { rim, spoke, n, kind } */
  function wheelOn(k, r, wd, x, s, st) {
    var h = wd / 2, R = r * (st.low ? 0.74 : 0.69), S = st.seg || 18, i, n = st.n, a, m0 = k.mark(), rf = finOf(st.rim), sf = finOf(st.spoke), hub = finOf(st.hub || st.spoke), kn = st.kind, out;
    /* from the inside face to the outside: x runs outward */
    k.lathe([[R * 0.6, -h * 0.7, VF.well], [R, -h * 0.94, VF.wall], [r * 0.9, -h, VF.wall], [r * 0.985, -h * 0.8, VF.tread], [r, h * 0.5, VF.tread], [r * 0.975, h * 0.86, VF.wall], [r * 0.86, h * 1.02, VF.wall], [R * 1.02, h * 0.95, rf], [R * 0.94, h * 0.97, rf], [R * 0.88, h * 0.6, VF.well], [R * 0.2, h * 0.16]], S, VF.well, 0, 0, 0, 'x', { sh: function (i, j) { return j >= 9 ? 0.8 : 1; } });
    if (kn === 'aero') {   /* a smooth cover with slots near the rim */
      k.lathe([[R * 0.95, h * 0.72], [R * 0.9, h * 0.86], [R * 0.62, h * 0.95], [R * 0.2, h * 0.9], [0, h * 0.9]], S, sf, 0, 0, 0, 'x');
      for (i = 0; i < n; i++) { a = i / n * 6.2832; k.plate(discS(h * 0.9, R), a, R * 0.66, 0.42, R * 0.3, hub, 0.012, { r: 0.05, seg: 0.22 }); }
    } else {
      for (i = 0; i < n; i++) {
        a = i / n * 6.2832; out = kn === 'steel' ? 0.34 : (kn === 'twin' ? 0.1 : 0.17);
        (kn === 'twin' ? [-0.13, 0.13] : [0]).forEach(function (da) {
          var A = a + da, c = Math.cos(A), q = Math.sin(A), w0 = R * out * (kn === 'twin' ? 0.8 : 1), w1 = R * out * (kn === 'steel' ? 1.1 : 0.72);
          k.grid(5, 3, function (u, v) {   /* across the spoke: back edge, face edge, face edge, back edge; along it: hub, middle, rim */
            var t = v / 2, rr = R * (0.12 + 0.8 * t), ww = (w1 + (w0 - w1) * t) * (u === 0 || u === 4 ? 1.1 : (u === 2 ? 0 : 0.86)) / 2 * (u < 2 ? -1 : 1), xx = u === 0 || u === 4 ? h * 0.3 : h * (0.9 - 0.12 * (1 - t) + (u === 2 ? 0.03 : 0));
            return [xx, c * rr - q * ww, q * rr + c * ww];
          }, sf, { dir: [1, 0, 0] });
        });
      }
      k.lathe([[R * 0.26, h * 0.4], [R * 0.24, h * 0.84], [R * 0.17, h * 0.93], [0, h * 0.94]], 10, hub, 0, 0, 0, 'x');
      if (kn !== 'steel') k.lathe([[R * 0.62, h * 0.22], [R * 0.62, h * 0.32], [R * 0.3, h * 0.32]], 14, VF.silver, 0, 0, 0, 'x', { sh: function () { return 0.45; } });
    }
    k.turn(m0, 0, s > 0 ? 0 : Math.PI, 0, s * x, 0, 0);
  }
  function discS(x) { return function (a, b) { return [x, Math.cos(a) * b, Math.sin(a) * b, 1, 0, 0]; }; }
  function axle(g, list, skin, r, wd, x, f, st, x2) {
    var k = new Kit(), h = new T.Group(), m;
    (x2 ? [x, x2] : [x]).forEach(function (xx) { [-1, 1].forEach(function (s) { wheelOn(k, r, wd, xx, s, st); }); });
    h.add(k.mesh(skin)); h.position.set(0, r, -f); h.userData.r = r; g.add(h); list.push(h); return h;
  }

  /* the body shell: returns the kit it filled and the surfaces its trim is laid on. Used by the player's cars, and with a few numbers by traffic too */
  function carShell(o, L, W, H, wb) {
    var w = W / 2, gc = o.gc, r = o.r, fT = L / 2, rT = -L / 2, ff = fT - o.fo, fr = ff - wb, trap = o.arch === 'trap', ra = r + (trap ? 0.085 : 0.06), bed = o.bed, tailIn = bed ? 0.02 : o.tailIn, tailY = bed ? bed.wallY : o.tailY;
    var P = o.paintFin || VF.paint, R = o.roofFin || P, clad = o.clad, low = clad ? VF.blk : (o.lowFin || VF.blk), i, j;
    var k = new Kit(function (x, y, z, nx, ny) { return clamp(0.42 + (y - gc) * 1.15, 0.35, 1) * (ny < -0.2 ? 1 + ny * 0.5 : 1); });
    /* the top line from nose to tail, and the shoulder line kept clear of the wheel arches */
    var top = [[fT - o.nose, o.noseY], [lerp(fT - o.nose, o.cowlF, 0.4), lerp(o.noseY, o.hoodY, 0.52)], [o.cowlF, o.hoodY], [o.rearBaseF, o.deckY]];
    if (bed) top.push([o.rearBaseF - 0.02, bed.wallY], [rT, bed.wallY]); else top.push([rT + o.tailIn, o.tailY]);
    top.reverse();
    var archT = r + ra;
    function hump(f, fw, t0, amt) { var need = archT + amt - t0; return need <= 0 ? 0 : need * (1 - sstep(ra * 0.55, ra + 0.42, Math.abs(f - fw))); }
    var t1 = lin(top, ff), t2 = lin(top, fr);
    function Y0(f) { return lin(top, f); }
    function Y(f) { return Y0(f) + hump(f, ff, t1, 0.1) + hump(f, fr, t2, 0.1); }
    function crease(f) { var y = Y(f); return Math.min(y - 0.085, Math.max(y - 0.17, archT + 0.02 - 0.5 * Math.max(0, Math.min(Math.abs(f - ff), Math.abs(f - fr)) - ra * 0.6))); }
    function plan(f) { var a = f > ff ? (f - ff) / o.fo : (f < fr ? (fr - f) / (fr - rT) : 0); return (f > 0 ? 0.075 : 0.05) * a * a; }   /* the body draws in toward both ends */
    function levels(yb, yc, yt) { var h = yc - yb, a = yb + Math.min(0.085, h * 0.16), b = yb + Math.min(0.18, h * 0.34); return [yb, a, b, b + (yc - b) * 0.36, b + (yc - b) * 0.74, yc, yc + (yt - yc) * 0.66, yt - 0.016, yt]; }
    var OFF = [-0.085, -0.034, -0.026, -0.04, -0.034, -0.012, -0.036, -0.062, -0.105];
    function offAt(f, y) { var l = levels(gc, crease(f), Y(f)), i; if (y <= l[0]) return OFF[0]; for (i = 1; i < 9; i++) if (y <= l[i]) return OFF[i - 1] + (OFF[i] - OFF[i - 1]) * (y - l[i - 1]) / (l[i] - l[i - 1] || 1); return OFF[8]; }
    function flare(f, y) {
      var a = 0, d;
      [ff, fr].forEach(function (fw, q) { var e = Math.abs(f - fw); if (e > 1.2) return; d = Math.sqrt(e * e + (y - r) * (y - r)); a += 0.036 * (1 - sstep(0.015, 0.15, d - ra)); if (o.hip && q) a += o.hip * (1 - sstep(0.1, 0.75, e)) * sstep(gc, gc + 0.3, y); });
      return a;
    }
    function side(f, y) { return w - plan(f) - (o.hip || 0) + offAt(f, y) + Math.min(flare(f, y) + 0, 0.036 + (o.hip || 0)); }
    /* bumpers: how far forward (or back) the middle of the car reaches at height y */
    var hb = gc + 0.24, avF = Math.max(0.1, o.fo - ra - Math.min(o.nose, 0.12) - 0.03), avR = Math.max(0.1, fr - ra - rT - Math.min(tailIn, 0.12) - 0.03);
    var bowF = Math.min(o.bow || 0.1, avF * 0.35), crF = clamp(avF - bowF, 0.07, o.crF || 0.26), bowR = Math.min(0.06, avR * 0.3), crR = clamp(avR - bowR, 0.07, o.crR || 0.2), rxF = clamp(o.rxF || 0.26, 0.1, 0.45), rxR = clamp(o.rxR || 0.2, 0.1, 0.4);
    var lF = levels(gc, crease(fT - o.nose), o.noseY), lR = levels(gc, crease(rT + tailIn), tailY), OE = [-0.075, -0.012, 0, -0.002, -0.036, -0.026, -0.032, -0.06, -0.11];
    function offE(l, y) { var i; if (y <= l[0]) return OE[0]; for (i = 1; i < 9; i++) if (y <= l[i]) return OE[i - 1] + (OE[i] - OE[i - 1]) * (y - l[i - 1]) / (l[i] - l[i - 1] || 1); return OE[8]; }
    function fF(y) { return fT - (y <= hb ? 0 : Math.pow(Math.min(1, (y - hb) / (o.noseY - hb)), 1.25) * o.nose) + offE(lF, y); }
    function rF(y) { return rT + (y <= hb ? 0 : Math.pow(Math.min(1, (y - hb) / (tailY - hb)), 1.25) * tailIn) - offE(lR, y); }
    function round(a, y, F0, dir, bow, cr, rx) {
      var s = a < 0 ? -1 : 1, fe = F0 - dir * (bow + cr), hw = side(fe, y), A0 = hw - rx, ro = (rx + cr) / 2, t, x, f; a = Math.abs(a);
      if (a < A0) { x = a; f = F0 - dir * bow * (a / A0) * (a / A0); }
      else if ((t = (a - A0) / ro) < 1.5708) { x = A0 + rx * Math.sin(t); f = F0 - dir * (bow + cr * (1 - Math.cos(t))); }
      else { f = fe - dir * (a - A0 - ro * 1.5708); x = side(f, y); }
      return [s * x, y, f];
    }
    function nosePt(a, y) { if (y <= o.noseY) return round(a, y, fF(y), 1, bowF, crF, rxF); var p = round(a, o.noseY, fF(o.noseY), 1, bowF, crF, rxF), f = p[2] - (y - o.noseY) * 2, x = p[0] * (1 - (y - o.noseY)); return [x, deckY(x, f), f]; }   /* above the edge of the nose it carries on over the bonnet */
    function tailPt(a, y) { return round(a, y, rF(y), -1, bowR, crR, rxR); }
    /* bonnet and boot: height at (x, f), gently crowned, the bonnet with a raised middle */
    function deckY(x, f) { var u = Math.min(1, Math.abs(x) / (w - 0.1)), y0 = Y0(f), e = Y(f) - y0; return y0 + e * sstep(0.35, 1, u) + ((1 - u * u) * 0.032 + (f > o.cowlF - 0.1 && !o.flatHood ? 0.018 * (1 - sstep(0.52, 0.76, u)) : 0)) * sstep(-0.02, 0.45, fT - o.nose - f) * sstep(-0.02, 0.2, f - rT - tailIn); }
    /* arch opening above a wheel: a circle, or a squared one on the boxy SUVs */
    function archY(d) { var q = Math.min(1, Math.abs(d) / ra); return trap ? r + ra * Math.pow(1 - Math.pow(q, 3.4), 1 / 2.6) : r + ra * Math.sqrt(1 - q * q); }
    /* stations round the car, from the middle of the nose to the middle of the tail: [kind, value, bottom edge] */
    var st = [], A = trap ? [0.995, 0.96, 0.86, 0.66, 0.36, 0, -0.36, -0.66, -0.86, -0.96, -0.995] : [0.985, 0.9, 0.74, 0.53, 0.28, 0, -0.28, -0.53, -0.74, -0.9, -0.985], lift = 0.035, dif = o.dif === undefined ? 0.05 : o.dif;
    [0, 0.34, 0.68, 1].forEach(function (u) { st.push(['f', u, gc + 0.01]); });
    [0.25, 0.5, 0.75, 1].forEach(function (u) { st.push(['fc', u, gc + 0.01 + lift * u]); });
    function wheelSt(fw, before, after) {
      st.push(['s', fw + ra + before, gc + (fw === fr ? 0 : lift)], ['s', fw + ra, gc + (fw === fr ? 0 : lift)]);
      A.forEach(function (c) { st.push(['s', fw + ra * c, archY(ra * c), fw]); });
      st.push(['s', fw - ra, gc + (fw === fr ? lift * 2.4 : 0)], ['s', fw - ra - after, gc + (fw === fr ? lift * 2.4 : 0)]);
    }
    wheelSt(ff, Math.min(0.13, avF * 0.12 + 0.02), 0.14);
    var a0 = ff - ra - 0.14, a1 = fr + ra + 0.14;
    [0.25, 0.5, 0.75].forEach(function (t) { st.push(['s', lerp(a0, a1, t), gc, 0, 1]); });
    if (bed) { st = st.filter(function (q) { return !q[4] || Math.abs(q[1] - o.rearBaseF) > 0.12; }); }
    wheelSt(fr, 0.14, Math.min(0.13, avR * 0.12 + 0.02));
    [1, 0.75, 0.5, 0.25].forEach(function (u) { st.push(['rc', u, gc + 0.03 + lift * 1.6 * u]); });
    [1, 0.68, 0.34, 0].forEach(function (u) { st.push(['r', u, gc + 0.03]); });
    if (bed) { [o.rearBaseF + 0.004, o.rearBaseF - 0.03].forEach(function (f) { var d = f - fr; st.push(['s', f, Math.abs(d) < ra ? archY(d) : gc, Math.abs(d) < ra ? fr : 0]); }); st = order(st); }
    function order(l) { var a = l.filter(function (q) { return q[0][0] === 'f'; }), b = l.filter(function (q) { return q[0] === 's'; }), c = l.filter(function (q) { return q[0][0] === 'r'; }); b.sort(function (p, q) { return q[1] - p[1]; }); return a.concat(b, c); }
    var NW = 9, NR = 13, nS = st.length, edgeF0 = nosePt(9e-9, gc + 0.2)[2] - bowF - crF, edgeR0 = tailPt(0, gc + 0.2)[2] + bowR + crR;
    function endA(y, u, corner, nose) { var F0 = nose ? fF(y) : rF(y), dir = nose ? 1 : -1, bow = nose ? bowF : bowR, cr = nose ? crF : crR, rx = nose ? rxF : rxR, hw = side(F0 - dir * (bow + cr), y), A0 = hw - rx; return corner ? A0 + (rx + cr) / 2 * 1.5708 * u : A0 * u; }
    var pts = st.map(function (q) {
      var col = [], kd = q[0], yb = q[2], yt, yc, l, fe, nose = kd[0] === 'f', end = nose || kd[0] === 'r', c = kd.length > 1, fx;
      if (end) { fe = nose ? fT - o.nose : rT + tailIn; if (c) fe += (nose ? -1 : 1) * (1 - Math.cos(q[1] * 1.5708)) * (nose ? crF : crR); yt = Y(fe); yc = crease(fe); }
      else { yt = Y(q[1]); yc = crease(q[1]); }
      if (bed && !end && q[1] < o.rearBaseF - 0.01) yt = bed.wallY;
      l = levels(yb, yc, yt);
      for (j = 0; j < NW; j++) {
        if (end) col.push((nose ? nosePt : tailPt)(endA(l[j], q[1], c, nose), l[j]));
        else {   /* where the nose or tail slopes, the stations beside it lean along with it, more so higher up */
          fx = q[1]; var v = (l[j] - l[0]) / (l[8] - l[0]), eF = fF(l[j]) - bowF - crF, eR = rF(l[j]) + bowR + crR, lo = ff - ra - 0.14, hi = fr + ra + 0.14;
          if (fx > lo) fx += v * (lo + (fx - lo) * (eF - lo) / (edgeF0 - lo) - fx); else if (fx < hi) fx += v * (hi + (fx - hi) * (eR - hi) / (edgeR0 - hi) - fx);
          col.push([side(fx, l[j]), l[j], fx]);
        }
      }
      return col;
    });
    /* the lid: from the edge of the flank to a spine down the middle */
    var i1 = 7, i2 = nS - 8, eA = pts[i1][8][2], eB = pts[i2][8][2], spF = pts[0][8][2] - 0.02, spR = pts[nS - 1][8][2] + 0.02, dF = Math.min(0.35, (spF - o.cowlF) * 0.5), dR = Math.min(0.3, Math.max(0.02, (o.rearBaseF - spR) * 0.5));
    pts.forEach(function (col, i) {
      var e = col[8], sp = i <= i1 ? spF - dF * i / i1 : (i >= i2 ? spR + dR * (nS - 1 - i) / (nS - 1 - i2) : (bed ? (e[2] > o.rearBaseF ? lerp(spF - dF, o.rearBaseF, (eA - e[2]) / (eA - o.rearBaseF)) : e[2]) : lerp(spF - dF, spR + dR, (eA - e[2]) / (eA - eB || 1)))), inBed = bed && e[2] < o.rearBaseF - 0.012;
      [0.24, 0.5, 0.76, 1].forEach(function (q, z) {
        if (inBed) {
          var xi = Math.max(0, Math.abs(e[0]) - 0.055), fi = Math.max(e[2], rT + 0.16);
          col.push(z === 0 ? [Math.min(xi, w - 0.16), bed.wallY, fi - (e[2] < rT + 0.16 ? 0.02 : 0)] : (z === 1 ? [Math.min(xi, w - 0.175), bed.floorY, fi] : [Math.min(xi, w - 0.175) * (z === 2 ? 0.5 : 0), bed.floorY, lerp(fi, clamp(sp, rT + 0.18, o.rearBaseF - 0.03), z === 2 ? 0.5 : 1)]));
        } else { var x = e[0] * (1 - q), f = lerp(e[2], sp, q); col.push([x, deckY(x, f), f]); }
      });
    });
    var m = k.mark();
    k.grid(nS, NR, function (i, j) { return pts[i][j]; }, function (i, j) {
      var a = st[i], b = st[i + 1], f = (pts[i][8][2] + pts[i + 1][8][2]) / 2;
      if (j < 8) { if (j === 0 || (clad && j === 1)) return a[0][0] === 'r' || a[0][0] === 'f' || clad || (a[0] === 's' && !a[3]) ? low : P; return P; }
      if (bed && f < o.rearBaseF - 0.015) return j === 8 ? P : (j === 9 ? P : VF.blk);
      if (j > 9 && f < o.cowlF - 0.16 && f > o.rearBaseF + 0.16) return null;   /* under the cabin */
      return P;
    }, { c: [0, 0.6, 0], mid: true });
    /* wheel arches: the lip turned inward and the dark well behind it; plastic-clad cars wear a moulding round it */
    [ff, fr].forEach(function (fw) {
      var ring = [[1, gc + (fw === fr ? 0 : lift)]].concat(A.map(function (c) { return [c, archY(ra * c)]; }), [[-1, gc + (fw === fr ? lift * 2.4 : 0)]]), n = ring.length;
      k.grid(n, 4, function (i, j) { var q = ring[i], f = fw + ra * q[0], x = side(f, q[1]), sq = j === 3 ? 0.94 : 1; return [x - [0, 0.03, 0.05, 0.34][j], r + (q[1] - r) * (q[1] > r ? sq : 1) + (j === 1 ? 0.0 : 0), fw + ra * q[0] * sq]; }, function (i, j) { return j === 0 ? (clad ? VF.blk : P) : VF.under; }, { c: [w - 0.1, 9, fw] });
      if (clad) k.grid(n, 4, function (i, j) {
        var q = ring[i], e = [0, 0.012, 0.05, 0.062][j] * (o.lipW || (trap ? 1.25 : 1)), dx = q[0], dy = Math.max(0, (q[1] - r) / ra), l = Math.sqrt(dx * dx + dy * dy) || 1, f = fw + ra * dx + e * dx / l, y = q[1] + e * dy / l;
        return [side(f, y) + [0.002, 0.016, 0.014, -0.006][j], y, f];
      }, VF.blk, { dir: [1, 0, 0] });
    });
    k.mirror(m);
    /* the dark belly between the wheels: what shows through the arches and under the bumpers */
    k.box(W - 0.6, 0.34, L - 0.5, VF.under, 0, gc + 0.23, 0, { b: 0.04 }); [ff, fr].forEach(function (f) { var h = Math.min(archT, Y0(f + (f > 0 ? ra + 0.1 : -ra)) - 0.13) - gc; k.box(W - 0.62, h, ra * 2 + 0.2, VF.under, 0, gc + h / 2 - 0.01, f, { b: 0.04 }); });

    /* ---- cabin ---- */
    var Wg = W - (o.tumble || 0.3), g0 = w - Math.max(0.1, (o.tumble || 0.3) / 2 - 0.025), g1 = Wg / 2 * (bed ? 0.92 : (o.top || 0.875)), bwA = Math.min(o.bowA || 0.13, 0.2), bwC = bed ? 0.03 : 0.07, len = o.roofF1 - o.roofF2, crown = 0.036;
    function roofC(f) { var u = clamp((o.roofF1 - f) / len, 0, 1); return H - 0.034 * Math.pow(1 - Math.min(1, u / 0.45), 2) - (H - o.roofY2) * Math.pow(u, 1.6); }
    function roofPt(x, f) { var u = Math.min(1, Math.abs(x) / g1); return roofC(f) - crown * u * u; }
    function gwid(t, f) { var u = clamp((o.cowlF - 0.5 - f) / (o.cowlF - o.rearBaseF), 0, 1); return (lerp(g0, g1, t) + 0.022 * Math.sin(t * 3.1416)) * (1 - (o.taperR === undefined ? 0.05 : o.taperR) * u * u); }
    function scr(t) { return lerp(o.cowlF, o.roofF1, t) + 0.03 * Math.sin(t * 3.1416); }
    function bak(t) { return lerp(o.rearBaseF, o.roofF2, t) - 0.03 * Math.sin(t * 3.1416); }
    var cT = o.cT === undefined ? 0.2 : o.cT, aw = 0.055, CS = [['a', 0], ['a', 0.36], ['a', 0.68], ['a', 0.915], ['a', 0.965], ['a', 1], ['g']], pil = (o.pillars || []).slice().sort(function (a, b) { return b - a; });
    pil.forEach(function (p) { CS.push(['p', p + 0.048], ['p', p - 0.048]); });
    CS.push(['h'], ['c', 1], ['c', 0.955], ['c', 0.89], ['c', 0.6], ['c', 0.3], ['c', 0]);
    var TT = [0, 0.075, 0.36, 0.64, 0.9, 1], NC = TT.length + 4, nC = CS.length;
    function cabF(q, t) {
      var a = scr(t) - bwA - 0.07, c = bak(t) + bwC + 0.07, v = q[1];
      if (q[0] === 'a') return scr(t) - bwA * Math.min(1, v * v * 1.04) - (v > 0.96 ? (v === 1 ? 0.07 : 0.018) : 0);
      if (q[0] === 'c') return bak(t) + bwC * Math.min(1, v * v * 1.05) + (v > 0.95 ? (v === 1 ? 0.07 : 0.016) : 0);
      var gC = Math.max(c + 0.03, bak(t) + cT), gA = a - aw;
      if (gC > gA - 0.12) gC = Math.max(c + 0.02, gA - 0.12);
      if (q[0] === 'g') return gA; if (q[0] === 'h') return gC;
      return clamp(v, gC + 0.004, gA - 0.004);
    }
    function cabPt(q, t) {
      var f = cabF(q, t), x = gwid(t, f) * (q[0] === 'a' || q[0] === 'c' ? q[1] : 1), f0 = cabF(q, 0), f1 = cabF(q, 1), x0 = gwid(0, f0) * (q[0] === 'a' || q[0] === 'c' ? q[1] : 1), y0 = deckY(x0, f0) - 0.028, y1 = roofPt(x0 * g1 / g0, f1);
      return [x, lerp(y0, y1, t), f];
    }
    var cab = CS.map(function (q) { return TT.map(function (t) { return cabPt(q, t); }); }), cab6 = cab[6][5][2], cabN = cab[nC - 7][5][2], s0 = o.roofF1 - 0.03, s1 = o.roofF2 + 0.03, sd = len * 0.24;
    cab.forEach(function (col, i) {   /* over the roof to a spine down its middle */
      var e = col[5], sp = i < 7 ? s0 - sd * i / 6 : (i > nC - 8 ? s1 + sd * (nC - 1 - i) / 7 : lerp(s0 - sd, s1 + sd, clamp((cab6 - e[2]) / (cab6 - cabN || 1), 0, 1)));
      [0.09, 0.36, 0.68, 1].forEach(function (u) { var x = e[0] * (1 - u), f = lerp(e[2], sp, u); col.push([x, roofPt(x, f) + (u < 0.1 ? 0.004 : 0), f]); });
    });
    var PM = o.pillarFin || VF.gloss, blank = o.blank;
    m = k.mark();
    k.grid(nC, NC, function (i, j) { return cab[i][j]; }, function (i, j) {
      var a = CS[i], b = CS[i + 1], gl = a[0] === 'a' ? i < 3 : (a[0] === 'c' ? a[1] < 0.9 && !o.blankRear : true), f;
      if (a[0] === 'h' || (a[0] === 'p' && b[0] === 'p' && a[1] - b[1] < 0.1)) gl = false;
      if (j >= 5) { if (o.glassRoof && j > 5) { f = (cab[i][7][2] + cab[i + 1][7][2]) / 2; if (f < o.glassRoof[0] && f > o.glassRoof[1]) return VF.gloss; } return R; }
      if (blank && a[0] !== 'a' && a[0] !== 'c') { f = (cabF(a, 0.5) + cabF(b, 0.5)) / 2; if (f < blank[0] && f > blank[1]) gl = false; if (!gl && f < blank[0]) return P; }
      if (!gl) return a[0] === 'p' ? PM : (a[0] === 'h' || a[0] === 'c' ? (o.cFin || R) : (o.aFin || R));
      if (j === 0) return a[0] === 'a' ? VF.blk : (a[0] === 'c' ? VF.gloss : VF.gloss);
      return j === 4 ? (a[0] === 'a' || a[0] === 'c' ? R : R) : VF.glass;
    }, { c: [0, H * 0.7, (o.roofF1 + o.roofF2) / 2], mid: true, sh: function (i, j, f) { return f === VF.glass ? [1, 2.3, 1.5, 0.95, 0.7, 1][j] : 1; } });   /* the glass is lighter at the foot, where it mirrors the horizon */
    k.mirror(m);
    var S = {
      F: surfOf(nosePt, -1), Fm: surfOf(function (a, y) { return nosePt(-a, y); }, 1), R: surfOf(tailPt, 1), T: surfOf(function (x, f) { return [x, deckY(x, f), f]; }, 1), H: surfOf(function (x, f) { return [x, roofPt(x, f), f]; }, 1),
      S: function (s) { return surfOf(function (f, y) { return [s * side(f, y), y, f]; }, s); },
      G: function (s) { return surfOf(function (f, y) { var y0 = Y(f) - 0.028, t = clamp((y - y0) / (roofC(f) - crown - y0), 0, 1.05); return [s * gwid(t, f), y, f]; }, s); },
      W: surfOf(function (x, t) { var u = Math.min(1, Math.abs(x) / gwid(t, scr(t))), f = scr(t) - bwA * u * u; return [x, lerp(deckY(x, o.cowlF) - 0.028, roofPt(x, o.roofF1), t), f]; }, -1),
      B: surfOf(function (x, t) { var u = Math.min(1, Math.abs(x) / gwid(t, bak(t))), f = bak(t) + bwC * u * u; return [x, lerp(deckY(x, o.rearBaseF) - 0.028, roofPt(x, o.roofF2), t), f]; }, 1)
    };
    function over(f) { var y = 0; [ff, fr].forEach(function (fw) { if (Math.abs(f - fw) < ra) y = archY(f - fw) + (clad ? 0.075 : 0.02); }); return y; }
    return { k: k, S: S, over: over, side: side, fF: fF, rF: rF, Y: Y, crease: crease, deckY: deckY, roofPt: roofPt, roofC: roofC, gwid: gwid, scr: scr, bak: bak, cabF: cabF, w: w, Wg: Wg, ff: ff, fr: fr, ra: ra, fT: fT, rT: rT, lF: lF, lR: lR, g1: g1, P: P, Ro: R, bwA: bwA };
  }
  function both(fn) { fn(-1); fn(1); }
  /* a finish of its own colour in car paint: roofs and stripes that do not follow the body colour */
  function paintFin(m) { return m.userData.pfin || (m.userData.pfin = vfin(m.color, 0.36, 0.15, 0.72, 0)); }
  /* lays trim on one end of the car. Lamps get a housing (dark red behind tail lamps, black behind the others) unless they already sit in a black panel;
     headlamps get a clear cover with projectors behind it; large black areas at the front get slats, at the back they become the lower valance */
  function onFace(k, S, front, gc, low) {
    var panels = [];
    return function (wd, h, x, y, mat, d, op) {
      if (front && low.top && y + h / 2 > low.top) y = low.top - h / 2;   /* nothing on the nose reaches over its edge onto the bonnet */
      var f = finOf(mat), lamp = f.k === 64 || f.k === 96, dark = mat === M.dark || mat === M.gloss, z = 0.009 + Math.max(0, (d || 0.05) - 0.05) * 0.6, i, n, mn = Math.min(wd, h), tall = h > wd * 1.3, H0;
      var over = panels.some(function (p) { return Math.abs(x - p[0]) + wd / 2 < p[2] / 2 + 0.03 && Math.abs(y - p[1]) + h / 2 < p[3] / 2 + 0.03; });
      if (dark && !front && y < gc + 0.34 && wd > 0.9) { low.h = Math.max(low.h, h); return; }
      if (dark) {
        k.plate(S, x, y, wd, h, mat === M.dark && front ? VF.gloss : f, z, Object.assign({ r: Math.min(0.06, h * 0.35), tz: front && y < gc + 0.3 && wd > 0.8 ? -0.1 : 0 }, op)); panels.push([x, y, wd, h]);
        if (front && mat === M.dark && h > 0.11 && wd > 0.6) for (n = Math.round(h / 0.055), i = 1; i < n; i++) { H0 = y - h / 2 + h * i / n; k.seam(S, [[x - wd * 0.44, H0], [x + wd * 0.44, H0]], 0.014, VF.rimD, z + 0.004); }
        return;
      }
      if (lamp && !over && mn > 0.03) { k.plate(S, x, y, wd + 0.036, h + 0.036, f.k === 96 ? VF.lens : VF.gloss, z, { r: Math.min(mn * 0.5, 0.05) }); z += 0.007; }
      if (mat === M.head && mn > 0.05) {   /* cover, then round projectors */
        if (over) k.plate(S, x, y, wd, h, VF.lensW, z, { r: mn * 0.35 }); z += 0.006;
        n = clamp(Math.round((tall ? h / wd : wd / h) * 0.8), 1, 3); H0 = Math.min(mn * 0.66, (tall ? h : wd) / n * 0.72);
        for (i = 0; i < n; i++) { var o = ((i + 0.5) / n - 0.5) * (tall ? h : wd) * 0.94, a = x + (tall ? 0 : o), b = y + (tall ? o : 0); k.plate(S, a, b, H0 + 0.02, H0 + 0.02, VF.silver, z, { r: 1, seg: 1 }); k.plate(S, a, b, H0, H0, f, z + 0.005, { r: 1, seg: 1 }); }
        return;
      }
      k.plate(S, x, y, wd, h, f, z, op);
      if (f === finOf(M.chrome) || f === finOf(M.gloss)) return;
    };
  }
  /* passenger cars, SUVs, vans and pickups share one builder: a body from a few real proportions, then each car's own lamps, grille and trim */
  function mkCar(key, o) {
    var car = CARS[key], s = car.spec, L = s.L, W = s.W, H = o.H || s.H, g = new T.Group(), wh = [], skin = skinMat(o.mat.color), ev = o.plate === M.plateEV, gc = o.gc, r = o.r;
    o.paintFin = VF.paint; if (o.roofMat && o.roofMat !== o.mat) o.roofFin = o.roofMat === M.gloss ? VF.gloss : paintFin(o.roofMat);
    if (o.pillarMat === M.gloss || !o.pillarMat) o.pillarFin = VF.gloss;
    var c = carShell(o, L, W, H, s.wb), k = c.k, S = c.S, low = { h: 0, top: o.keepF ? o.noseY - 0.012 : 0 }, trimF = ev ? VF.gloss : VF.chrome, w = c.w, bed = o.bed, ff = c.ff, fr = c.fr;
    Object.assign(c, {
      g: g, W: W, L: L, H: H, B: VF.paint, R: c.Ro, gc: gc, r: r, fTip: L / 2, rTip: -L / 2, o: o, skin: skin, beltY: c.Y, roofY: c.roofC, F: onFace(k, S.F, true, gc, low), Rr: onFace(k, S.R, false, gc, low),
      /* on the flanks and on the glass-house: length, height, side, forward, up */
      Sd: function (l, h, sd, f, y, mat, rot, d, op) {
        if (mat === M.gloss && h <= 0.02) { var ca = Math.cos(rot || 0) * l / 2, sa = Math.sin(rot || 0) * l / 2; k.seam(S.S(sd), [[f - ca, y - sa], [f + ca, y + sa]], 0.02, creaseF, 0.006); return; }   /* a crease pressed into the panel: a soft shadow, not a drawn line */
        k.plate(S.S(sd), f, y, l, h, finOf(mat), d || (l > 1 ? 0.011 : 0.007), Object.assign({ rot: rot || 0, seg: l > 1 && h > 0.08 ? 0.08 : 0.17 }, op)); },
      Gl: function (l, h, sd, f, y, mat, rot, d, op) {
        var y0 = c.Y(f), lo = c.cabF(['c', 1], clamp((y - y0) / (c.roofC(f) - y0), 0, 1)) + 0.02, a = Math.max(lo, f - l / 2), b = f + l / 2; if (b - a < 0.06) return; l = b - a; f = (a + b) / 2;
        k.plate(S.G(sd), f, y, l, h, finOf(mat), d || 0.007, Object.assign({ rot: rot || 0 }, op)); },
      Tp: function (wd, l, x, f, mat, d, op) { k.plate(S.T, x, f, wd, l, finOf(mat), d || 0.006, Object.assign({ r: 0.02 }, op)); },
      Rf: function (wd, l, x, f, mat, d, op) { k.plate(S.H, x, f, wd, l, finOf(mat), d || 0.006, Object.assign({ r: 0.02 }, op)); },
      box: function (a, b, l, mat, x, y, f, op) { k.box(a, b, l, mat, x, y, f, op); },
      ring: function (x, y, tail) { var q = tail ? S.R : S.F, d = 0.018, l = tail ? M.tail : M.drl; [[0.25, VF.gloss, 0], [0.225, l, 0.006], [0.165, tail ? VF.lens : VF.gloss, 0.012], [tail ? 0.09 : 0.11, tail ? M.tailHot : M.head, 0.018]].forEach(function (e) { k.plate(q, x, y, e[0], e[0], e[1], d + e[2], { r: 1, seg: 1 }); }); }
    });
    if (o.detail) o.detail(c);
    /* lower valance: a dark insert that widens toward the road, with fins, reflectors and pipes */
    var vy = gc + (o.clad ? 0.16 : 0.13), vh = o.clad ? 0.2 : 0.16, vw = W * 0.62, i;
    k.plate(S.R, 0, vy, vw, vh, VF.blk, 0.008, { r: 0.045, tz: -0.16 });
    for (i = -1; i <= 1; i++) k.box(0.02, vh * 0.62, 0.07, VF.gloss, i * vw * 0.2, vy - 0.03, c.rF(vy) + 0.012, { b: 0.008 });
    if (!bed) { var by = gc + (o.clad ? 0.36 : 0.33), bx0 = w * 0.8, bt = o.tailY - 0.05; k.seam(S.R, [[-bx0, bt], [-bx0, by + 0.02], [-bx0 + 0.05, by], [bx0 - 0.05, by], [bx0, by + 0.02], [bx0, bt]], 0.012, VF.under, 0.007); }
    k.plate(S.R, 0, (o.plateRY || gc + 0.42) + 0.004, 0.74, 0.19, VF.paint, 0.0035, { r: 0.05, sh: 0.5 }); k.box(0.34, 0.016, 0.02, VF.gloss, 0, (o.plateRY || gc + 0.42) + 0.088, c.rF((o.plateRY || gc + 0.42) + 0.088) - 0.01, { b: 0.005 });
    both(function (sd) {
      k.plate(S.R, sd * (w - 0.27), gc + (o.clad ? 0.31 : 0.27), 0.16, 0.028, VF.lens, 0.007, { r: 0.012 });
      if (!ev && !bed && !o.noPipe) { k.lathe([[0.03, 0.1], [0.03, -0.05], [0.044, -0.06], [0.044, 0.1]], 12, VF.chrome, sd * vw * 0.42, gc + 0.085, c.rF(gc + 0.1) + 0.0, 'z'); }
      /* shut lines, handles, the line under the side glass */
      var dr = o.doors || [], Q = S.S(sd), q = S.G(sd);
      dr.forEach(function (f, di) {
        k.seam(Q, [[f, Math.max(gc + 0.17, c.over(f))], [f, c.Y(f) - 0.03]], 0.012, VF.under, 0.007);
        if (di + 1 < dr.length) { var hf = dr[di + 1] + 0.17, hy = c.crease(hf) - 0.05; k.plate(Q, hf, hy, 0.19, 0.05, VF.gloss, 0.0015, { r: 0.022 }); k.plate(Q, hf, hy + 0.006, 0.165, 0.024, o.handle ? finOf(o.handle) : (ev ? VF.paint : VF.chrome), 0.017, { r: 0.012 }); }
      });
      if (dr.length > 1) k.seam(Q, [[Math.min(dr[0], ff - c.ra - 0.03), gc + 0.17], [Math.max(dr[dr.length - 1], fr + c.ra + 0.03), gc + 0.17]], 0.012, VF.under, 0.007);
      if (!o.blank) { var a0 = c.cabF(['g'], 0.03), a1 = c.cabF(['h'], 0.03), n = 5, line = []; for (i = 0; i <= n; i++) { var f = lerp(a0 + 0.03, a1 - 0.02, i / n); line.push([f, c.Y(f) + 0.012]); } k.seam(q, line, 0.02, trimF, 0.011); }
      /* mirrors: a rounded shell on an arm, black below, the glass facing back */
      var mf = c.cabF(['g'], 0.12) - 0.09, my = c.Y(mf) + (o.mirY || 0.085), mx = sd * (c.gwid(0.1, mf) + 0.165);
      k.ball(0.105, 0.066, 0.062, function (i, j) { return j < 3 ? VF.gloss : (o.mirrorMat ? finOf(o.mirrorMat) : (o.mirBlk ? VF.gloss : VF.paint)); }, mx, my, mf, { nu: 12, nv: 7, pow: 0.72 });
      k.plate(flatS(mx, my, mf - 0.056, -1), 0, 0, 0.17, 0.1, VF.mir, 0.004, { r: 0.035, seg: 0.3 });
      k.box(0.13, 0.03, 0.05, VF.gloss, mx - sd * 0.1, my - 0.052, mf + 0.005, { rz: sd * 0.25 });
      /* bonnet shut line, wipers */
      if (!o.noHood) k.seam(S.T, [[sd * w * 0.74, L / 2 - o.nose - 0.12], [sd * w * 0.79, o.cowlF + 0.02]], 0.011, VF.under, 0.004);
      if (o.rails) { var rx = sd * c.g1 * 0.86, path = []; for (i = 0; i <= 6; i++) { var f0 = lerp(o.rails[0], o.rails[1], i / 6); path.push([rx, c.roofPt(rx, f0) + (i === 0 || i === 6 ? 0.03 : 0.055), f0]); } k.sweep(path, 0.022, 0.017, finOf(o.railMat || M.gloss), { seg: 7 }); [0.02, 0.5, 0.98].forEach(function (t) { var f = lerp(o.rails[0], o.rails[1], t); k.box(0.042, 0.06, 0.12, finOf(o.railMat || M.gloss), rx, c.roofPt(rx, f) + 0.024, f, { tl: 0.7 }); }); }
    });
    if (!o.noHood) k.seam(S.T, [[-w * 0.74, L / 2 - o.nose - 0.12], [w * 0.74, L / 2 - o.nose - 0.12]], 0.011, VF.under, 0.004);
    [[-0.52, 0.1], [0.08, 0.7]].forEach(function (a) { k.seam(S.W, [[a[0] * w, 0.05], [a[1] * w, 0.1]], 0.022, VF.blk, 0.014); });
    /* what shows through the rear glass: the head rests */
    if (!o.blankRear && !bed && o.roofF2 - o.rearBaseF < 0.75) { both(function (sd) { k.plate(S.B, sd * c.gwid(0.4, o.rearBaseF) * 0.5, 0.27, 0.27, 0.4, HEADR, 0.0012, { r: 0.09, seg: 0.3 }); }); }
    if (o.fin !== undefined || !(o.rails || bed || o.glassRoof)) { var ff0 = o.fin === undefined ? o.roofF2 + 0.32 : o.fin; k.box(0.05, 0.075, 0.2, VF.gloss, 0, c.roofPt(0, ff0) + 0.03, ff0, { tl: 0.35, tw: 0.5, tf: -0.06, b: 0.01 }); }
    if (o.spoiler) {   /* a lip carried back from the roof, with the third brake lamp under its edge */
      var sw = c.g1 * 2 * 0.95, sy = c.roofPt(0, o.roofF2) - 0.012, sf = o.spoilerMat ? finOf(o.spoilerMat) : c.Ro, tip = o.roofF2 - (o.spoiler > 0 && o.spoiler !== true ? o.spoiler : 0.22);
      k.grid(9, 8, function (i, j) { var u = i / 4 - 1, a = Math.abs(u), x = u * sw / 2, f0 = o.roofF2 + 0.1, f1 = tip + 0.07 * a * a, yy = [0.004, 0.012, 0.012, 0, -0.024, -0.03, -0.036, -0.036][j], t = [0, 0.3, 0.75, 0.97, 1, 0.94, 0.5, 0][j]; return [x, sy - 0.034 * a * a + yy - (a === 1 ? 0.012 * (j < 4 ? 1 : 0) : 0), lerp(f0, f1, t)]; }, sf, { c: [0, sy - 0.01, o.roofF2] });
      k.box(0.3, 0.016, 0.02, M.tail, 0, sy - 0.018, tip + 0.012, { b: 0.004, sky: 1 });
    } else if (!bed && !o.noThird) k.plate(S.B, 0, 0.93, 0.28, 0.035, M.tail, 0.006, { seg: 0.3 });
    if (o.ducktail) { var tf = -L / 2 + o.tailIn; k.grid(11, 7, function (i, j) { var u = i / 5 - 1, a = Math.abs(u), t = [0, 0.4, 0.85, 1, 0.97, 0.6, 0][j], f = tf + 0.2 - t * 0.21 + 0.09 * a * a * a, x = u * W * 0.42; return [x, c.deckY(x, tf + 0.1) + [0.0, 0.02, 0.046, 0.044, 0.026, 0.0, -0.03][j] * (a === 1 ? 0.3 : 1), f]; }, o.duckMat ? finOf(o.duckMat) : VF.paint, { c: [0, c.deckY(0, tf + 0.1), tf + 0.1] }); }
    plateOn(k, S.Fm, 0, gc + (o.plateFY || 0.2), ev, 0.022); plateOn(k, S.R, 0, o.plateRY || gc + 0.42, ev, 0.008);
    var ww = r * 0.62;
    [ff, fr].forEach(function (f) { axle(g, wh, skin, r, ww, w - 0.012 - ww / 2, f, o.wheel); });
    var roofF = o.roofSlot === undefined ? (o.roofF1 + o.roofF2) / 2 : o.roofSlot, an = { front: [0, gc + 0.28, L / 2 + 0.04], roof: [0, c.roofC(roofF) + 0.005, roofF] }, bm = (o.rearBaseF - L / 2) / 2;
    if (o.slots.indexOf('side') >= 0) an.side = [w + 0.08, gc + 0.72, (ff + fr) / 2];
    if (o.slots.indexOf('rear') >= 0) an.rear = bed ? [o.slots.indexOf('rear2') >= 0 ? -0.42 : 0, bed.floorY + 0.01, bm] : (o.rearSlot ? [0, o.rearSlot[2] > o.roofF2 - 0.05 ? c.roofC(o.rearSlot[2]) + 0.005 : c.deckY(0, o.rearSlot[2]) + 0.005, o.rearSlot[2]] : [0, c.roofC(o.roofF2 + 0.3) + 0.005, o.roofF2 + 0.3]);
    if (o.slots.indexOf('rear2') >= 0) an.rear2 = [0.42, bed.floorY + 0.01, bm];
    car.anchors = an; car.seatF = o.cowlF - 0.95; car.hoodLen = L / 2 - o.cowlF; car.paint = o.mat; car.skin = skin;
    var ly = o.lampY, ty = o.tailLampY, hx = W * 0.35, hp = S.F(hx, ly), tp = S.R(W * 0.36, ty);
    g.add(k.mesh(skin));
    finishCar(key, g, wh, { head: [[-hx, ly, hp[2]], [hx, ly, hp[2]]],
      tail: o.tailBar ? [[-W * 0.3, ty, c.rF(ty), 1.25], [W * 0.3, ty, c.rF(ty), 1.25], [0, ty, c.rF(ty), 1.25]] : [[-tp[0], ty, tp[2]], [tp[0], ty, tp[2]]] });
  }
  var creaseF = vfin(0xcfcfcf, 0.4, 0.15, 0.4, 1), HEADR = vfin(0x0c1420, 0.08, 0.25, 0.9);
  /* rims, one per kind of wheel */
  var RIM_AERO = { rim: VF.silver, spoke: VF.silver, hub: VF.rimD, n: 5, kind: 'aero' }, RIM_DARK = { rim: VF.rimD, spoke: VF.rimD, hub: VF.rimD, n: 5, kind: 'twin', low: 1 }, RIM_STEEL = { rim: VF.silver, spoke: VF.silver, n: 6, kind: 'steel' }, RIM_ALLOY = { rim: VF.silver, spoke: VF.silver, n: 5, kind: 'twin' }, RIM_TRUCK = { rim: VF.silver, spoke: VF.silver, n: 8, kind: 'steel' };

  /* 레이저: upright kei box. Vertical lamps at the corners joined by a centre band; vertical tail lamps; sliding-door rail on the kerb side */
  mkCar('laser', { mat: M.mint, gc: 0.16, fo: 0.62, r: 0.277, nose: 0.08, noseY: 0.95, hoodY: 1.05, cowlF: 1.25, roofF1: 0.72, roofF2: -1.62, roofY2: 1.68, rearBaseF: -1.74, deckY: 1.05, tailIn: 0.03, tailY: 1.05, tumble: 0.14, cT: 0.16,
    pillars: [0.15, -0.85], doors: [0.2, -0.82], wheel: RIM_STEEL, slots: ['front', 'roof'], lampY: 0.78, tailLampY: 1.0,
    detail: function (c) {
      c.F(1.02, 0.1, 0, 0.8, M.gloss); c.F(1.0, 0.16, 0, 0.44, M.dark); c.F(0.8, 0.05, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.13, 0.4, s * 0.66, 0.76, M.head); c.F(0.22, 0.04, s * 0.5, 0.95, M.drl);
        c.Rr(0.09, 0.5, s * 0.7, 1.0, M.tail); c.Rr(0.17, 0.05, s * 0.62, 1.22, M.tail); c.Rr(0.17, 0.05, s * 0.62, 0.78, M.tail);
      });
      c.Rr(1.2, 0.045, 0, 0.88, M.gloss); c.Rr(1.3, 0.14, 0, 0.36, M.dark);
      c.Sd(1.0, 0.03, 1, -1.15, 1.0, M.gloss);
    } });
  /* 돌고래: short one-box hatch, two-tone roof, U-shaped running lamps, full-width tail lamp */
  mkCar('dolphin', { mat: M.coral, roofMat: M.carWhite, plate: M.plateEV, gc: 0.17, fo: 0.85, r: 0.318, nose: 0.18, noseY: 0.88, hoodY: 1.02, cowlF: 1.28, roofF1: 0.55, roofF2: -1.45, roofY2: 1.52, rearBaseF: -1.98, deckY: 1.08, tailIn: 0.1, tailY: 1.0,
    pillars: [-0.25], doors: [0.5, -0.3, -1.1], wheel: RIM_AERO, slots: ['front', 'roof'], spoiler: true, lampY: 0.82, tailLampY: 0.98, tailBar: true,
    detail: function (c) {
      c.F(1.1, 0.1, 0, 0.78, M.gloss); c.F(1.0, 0.14, 0, 0.42, M.dark);
      both(function (s) { c.F(0.34, 0.045, s * 0.6, 0.84, M.drl); c.F(0.045, 0.14, s * 0.77, 0.79, M.drl); c.F(0.2, 0.07, s * 0.58, 0.77, M.head); c.Rr(0.1, 0.13, s * 0.68, 0.96, M.tail); });
      c.Rr(1.5, 0.06, 0, 1.0, M.tail); c.Rr(1.3, 0.14, 0, 0.38, M.dark);
    } });
  /* 그랜절: five-metre three-box sedan. One thin running lamp across the whole nose over a full-width grille; thin full-width tail lamp; opera window */
  mkCar('grand', { mat: M.nocturne, gc: 0.16, fo: 0.93, r: 0.35, nose: 0.1, noseY: 0.82, hoodY: 0.98, cowlF: 1.15, roofF1: 0.25, roofF2: -1.0, roofY2: 1.42, rearBaseF: -1.85, deckY: 1.02, tailIn: 0.08, tailY: 0.98, cT: 0.34,
    pillars: [-0.3], doors: [0.55, -0.32, -1.2], wheel: RIM_ALLOY, slots: ['front', 'roof', 'rear'], rearSlot: [0, 1.01, -2.1], fin: -0.85, lampY: 0.6, tailLampY: 0.92, tailBar: true,
    detail: function (c) {
      c.F(1.74, 0.04, 0, 0.8, M.drl); c.F(1.5, 0.3, 0, 0.56, M.dark);
      [0.48, 0.56, 0.64].forEach(function (y) { c.F(1.36, 0.014, 0, y, M.chrome, 0.06); });
      both(function (s) { c.F(0.15, 0.2, s * 0.8, 0.58, M.head); c.Gl(0.2, 0.13, s, -1.38, 1.2, M.glass); });
      c.Rr(1.76, 0.04, 0, 0.93, M.tail); c.Rr(1.5, 0.018, 0, 0.985, M.chrome); c.Rr(1.5, 0.14, 0, 0.36, M.dark);
    } });
  /* 이클래식: long bonnet, cabin set back. Gloss panel joining slim lamps to a rounded grille with a round badge; tail lamps with bright star points */
  mkCar('eclass', { mat: M.obsidian, gc: 0.16, fo: 0.84, r: 0.35, nose: 0.15, noseY: 0.8, hoodY: 0.98, cowlF: 0.95, roofF1: 0.1, roofF2: -1.05, roofY2: 1.43, rearBaseF: -1.85, deckY: 1.02, tailIn: 0.1, tailY: 0.97, cT: 0.3,
    pillars: [-0.42], doors: [0.4, -0.45, -1.3], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], glassRoof: [-0.05, -0.8], lampY: 0.72, tailLampY: 0.9,
    detail: function (c) {
      c.F(1.62, 0.18, 0, 0.72, M.gloss); c.F(0.8, 0.26, 0, 0.64, M.dark); c.F(0.84, 0.02, 0, 0.78, M.chrome, 0.06); c.F(0.84, 0.02, 0, 0.5, M.chrome, 0.06);
      c.F(0.2, 0.2, 0, 0.64, M.chrome, 0.08, { r: 1 }); c.F(0.15, 0.15, 0, 0.64, M.gloss, 0.09, { r: 1 });
      c.F(1.2, 0.12, 0, 0.36, M.dark);
      both(function (s) {
        c.F(0.36, 0.09, s * 0.64, 0.74, M.head); c.F(0.3, 0.016, s * 0.64, 0.8, M.drl, 0.06); c.F(0.3, 0.016, s * 0.64, 0.685, M.drl, 0.06);
        c.Rr(0.52, 0.12, s * 0.58, 0.9, M.tail); c.Rr(0.07, 0.07, s * 0.48, 0.9, M.tailHot, 0.06); c.Rr(0.07, 0.07, s * 0.68, 0.9, M.tailHot, 0.06);
        c.Gl(3.4, 0.02, s, -0.45, c.beltY(-0.4) + 0.02, M.chrome);
      });
      c.Rr(0.6, 0.02, 0, 0.9, M.chrome); c.Rr(1.4, 0.13, 0, 0.36, M.dark);
    } });
  /* 아또 3: rounded compact SUV. Silver bar joining slim lamps, scale-pattern D-pillar garnish, roof rails, full-width tail lamp */
  mkCar('atto', { mat: M.carWhite, plate: M.plateEV, gc: 0.18, fo: 0.88, r: 0.347, nose: 0.2, noseY: 0.9, hoodY: 1.06, cowlF: 1.2, roofF1: 0.4, roofF2: -1.4, roofY2: 1.58, rearBaseF: -2.05, deckY: 1.12, tailIn: 0.12, tailY: 1.05, clad: true,
    pillars: [-0.35], doors: [0.5, -0.38, -1.2], wheel: RIM_ALLOY, slots: ['front', 'roof', 'rear'], rails: [0.2, -1.3], railMat: M.metal, glassRoof: [0.2, -0.5], spoiler: true, lampY: 0.86, tailLampY: 1.0, tailBar: true,
    detail: function (c) {
      c.F(1.3, 0.055, 0, 0.86, M.chrome); c.F(0.8, 0.02, 0, 0.79, M.drl); c.F(1.3, 0.26, 0, 0.46, M.dark);
      both(function (s) { c.F(0.4, 0.09, s * 0.66, 0.86, M.head); c.Gl(0.36, 0.3, s, -1.72, 1.34, M.metal); });
      c.Rr(1.62, 0.07, 0, 1.0, M.tail); c.Rr(1.5, 0.2, 0, 0.4, M.dark);
    } });
  /* 아이고닉: sharp-edged hatch on a three-metre wheelbase. Square pixel lamps, clamshell bonnet, diagonal door crease, pixel tail band */
  mkCar('ionic', { mat: M.sage, plate: M.plateEV, gc: 0.16, fo: 0.845, r: 0.37, nose: 0.1, noseY: 0.88, hoodY: 1.04, cowlF: 1.3, roofF1: 0.5, roofF2: -1.5, roofY2: 1.57, rearBaseF: -2.12, deckY: 1.12, tailIn: 0.1, tailY: 1.02, clad: true, cT: 0.34,
    pillars: [-0.3], doors: [0.6, -0.32, -1.25], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], spoiler: true, lampY: 0.84, tailLampY: 0.98, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.62, 0.14, 0, 0.84, M.gloss); c.F(1.3, 0.2, 0, 0.44, M.dark); c.F(1.0, 0.05, 0, 0.3, M.metal);
      both(function (s) { for (i = 0; i < 4; i++) c.F(0.085, 0.085, s * (0.44 + i * 0.105), 0.84, M.head, 0.06); });
      
      c.Rr(1.66, 0.2, 0, 0.98, M.gloss);
      for (i = 0; i < 12; i++) { c.Rr(0.075, 0.055, -0.715 + i * 0.13, 1.025, M.tail, 0.06); c.Rr(0.075, 0.055, -0.715 + i * 0.13, 0.94, M.tail, 0.06); }
      c.Rr(1.4, 0.18, 0, 0.4, M.dark);
      both(function (s) { c.Sd(2.3, 0.016, s, 0, 0.8, M.gloss, -0.14); });
    } });
  /* 물개: low four-door fastback. Wedge nose with double-U lamps and ripple lines, glass roof, ducktail, dotted full-width tail lamp */
  mkCar('seal', { mat: M.arctic, plate: M.plateEV, gc: 0.14, fo: 0.9, r: 0.347, nose: 0.25, noseY: 0.74, hoodY: 0.94, cowlF: 1.15, roofF1: 0.2, roofF2: -0.75, roofY2: 1.42, rearBaseF: -1.95, deckY: 1.05, tailIn: 0.12, tailY: 1.0, cT: 0.42,
    doors: [0.5, -0.35, -1.15], wheel: RIM_AERO, slots: ['front', 'roof'], roofSlot: -0.2, glassRoof: [0.1, -0.65], ducktail: true, lampY: 0.7, tailLampY: 0.95, tailBar: true,
    detail: function (c) {
      c.F(0.9, 0.12, 0, 0.32, M.dark);
      both(function (s) {
        c.F(0.36, 0.05, s * 0.62, 0.7, M.head); c.F(0.3, 0.03, s * 0.64, 0.63, M.drl);
        [0.5, 0.45, 0.4].forEach(function (y, i) { c.F(0.18 - i * 0.03, 0.018, s * 0.74, y, M.drl, 0.06); });
        [0.62, 0.7, 0.78].forEach(function (x) { c.Rr(0.045, 0.045, s * x, 0.87, M.tail, 0.06); });
      });
      c.Rr(1.62, 0.045, 0, 0.95, M.tail); c.Rr(1.3, 0.16, 0, 0.34, M.dark);
    } });
  /* 바다사자 7: coupe-SUV. C-shaped lamps, roofline falling to a ducktail under a roof spoiler, full-width tail lamp */
  mkCar('sealion', { mat: M.sea, plate: M.plateEV, gc: 0.18, fo: 0.92, r: 0.36, nose: 0.22, noseY: 0.9, hoodY: 1.06, cowlF: 1.22, roofF1: 0.3, roofF2: -0.75, roofY2: 1.58, rearBaseF: -2.1, deckY: 1.22, tailIn: 0.12, tailY: 1.12, clad: true, cT: 0.45,
    pillars: [-0.38], doors: [0.5, -0.4, -1.25], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], roofSlot: -0.2, rearSlot: [0, 1.36, -1.6], glassRoof: [0.15, -0.65], spoiler: true, ducktail: true, lampY: 0.84, tailLampY: 1.08, tailBar: true,
    detail: function (c) {
      c.F(1.3, 0.24, 0, 0.44, M.dark);
      both(function (s) { c.F(0.42, 0.045, s * 0.62, 0.88, M.drl); c.F(0.045, 0.17, s * 0.82, 0.81, M.drl); c.F(0.3, 0.06, s * 0.66, 0.78, M.head); });
      c.Rr(1.72, 0.055, 0, 1.08, M.tail); c.Rr(1.5, 0.22, 0, 0.42, M.dark);
    } });
  /* 모델 왜: smooth grille-less nose with one thin light bar and split lamps below, black glass roof, recessed full-width tail bar */
  mkCar('modely', { mat: M.deepBlue, plate: M.plateEV, gc: 0.17, fo: 0.9, r: 0.356, nose: 0.28, noseY: 0.88, hoodY: 1.05, cowlF: 1.2, roofF1: 0.3, roofF2: -0.6, roofY2: 1.6, rearBaseF: -2.0, deckY: 1.25, tailIn: 0.12, tailY: 1.15, clad: true, cT: 0.4,
    pillars: [-0.35], pillarMat: M.gloss, doors: [0.5, -0.36, -1.2], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], roofSlot: 0.0, rearSlot: [0, 1.4, -1.55], glassRoof: [0.22, -0.55], ducktail: true, lampY: 0.84, tailLampY: 1.12, tailBar: true,
    detail: function (c) {
      c.F(1.62, 0.032, 0, 0.86, M.drl); c.F(1.0, 0.12, 0, 0.34, M.dark);
      both(function (s) { c.F(0.26, 0.07, s * 0.72, 0.62, M.head); });
      c.Rr(1.62, 0.12, 0, 1.12, M.gloss); c.Rr(1.5, 0.03, 0, 1.12, M.tail, 0.07); c.Rr(1.4, 0.2, 0, 0.4, M.dark);
    } });
  /* 티볼링: short, upright small SUV. Blade garnish between the lamps, two-tone floating roof, thick C-pillar */
  mkCar('tivoli', { mat: M.dandy, roofMat: M.carWhite, gc: 0.18, fo: 0.87, r: 0.334, nose: 0.12, noseY: 0.95, hoodY: 1.06, cowlF: 1.15, roofF1: 0.45, roofF2: -1.45, roofY2: 1.58, rearBaseF: -1.95, deckY: 1.12, tailIn: 0.08, tailY: 1.05, clad: true, cT: 0.36,
    pillars: [-0.3], doors: [0.45, -0.35, -1.1], wheel: RIM_ALLOY, slots: ['front', 'roof'], rails: [0.2, -1.3], spoiler: true, lampY: 0.86, tailLampY: 1.0,
    detail: function (c) {
      c.F(0.9, 0.045, 0, 0.88, M.gloss); c.F(1.0, 0.22, 0, 0.56, M.dark); c.F(0.9, 0.05, 0, 0.32, M.metal);
      both(function (s) { c.F(0.36, 0.12, s * 0.6, 0.86, M.head); c.F(0.3, 0.02, s * 0.6, 0.94, M.drl, 0.06); c.Rr(0.4, 0.14, s * 0.6, 1.0, M.tail); });
      c.Rr(0.3, 0.05, 0, 0.5, M.gloss); c.Rr(1.4, 0.2, 0, 0.4, M.dark);
    } });
  /* 도로스: boxy mid-size SUV. Six vertical grille slots, grab-handle garnishes on the bonnet, thick C-pillar garnish, roof rack, hexagonal spare-wheel garnish on the tailgate, split vertical tail lamps */
  function torresBody(key, ev) {
    mkCar(key, { mat: ev ? M.latte : M.forest, plate: ev ? M.plateEV : M.plate, gc: 0.2, fo: 0.9, r: 0.364, nose: 0.1, noseY: 1.02, hoodY: 1.12, cowlF: 1.25, roofF1: 0.55, roofF2: -1.8, roofY2: SPECS[key].H - 0.02, rearBaseF: -2.18, deckY: 1.18, tailIn: 0.06, tailY: 1.12, clad: true, cT: 0.42, tumble: 0.26,
      pillars: [-0.25, -1.2], doors: [0.55, -0.3, -1.15], wheel: ev ? RIM_AERO : RIM_ALLOY, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rails: [0.3, -1.7], spoiler: true, lampY: ev ? 0.56 : 0.86, tailLampY: 1.15,
      detail: function (c) {
        var i;
        if (ev) {
          for (i = -5; i <= 5; i++) c.F(0.1, 0.035, i * 0.14, 0.92, M.drl, 0.06);
          both(function (s) { c.F(0.2, 0.14, s * 0.74, 0.56, M.head); });
          c.F(1.4, 0.2, 0, 0.46, M.dark);
        } else {
          c.F(1.34, 0.26, 0, 0.86, M.gloss);
          for (i = 0; i < 6; i++) c.F(0.09, 0.2, (i - 2.5) * 0.2, 0.86, c.B, 0.07);
          both(function (s) { c.F(0.3, 0.16, s * 0.76, 0.86, M.head); });
          c.F(1.5, 0.22, 0, 0.5, M.dark);
        }
        c.F(0.9, 0.09, 0, 0.33, M.metal);
        both(function (s) {
          c.Tp(0.07, 0.3, s * 0.64, 1.62, M.gloss, 0.03);
          c.Gl(0.34, 0.4, s, -1.72, 1.45, M.gloss);
          c.Rr(0.1, 0.17, s * 0.84, 1.27, M.tail); c.Rr(0.1, 0.17, s * 0.84, 1.05, M.tail);
        });
        c.Rr(0.56, 0.5, 0, 0.88, M.gloss, 0.05, { r: 0.17 }); c.Rr(0.44, 0.38, 0, 0.88, c.B, 0.07, { r: 0.13 });
        c.Rr(1.6, 0.2, 0, 0.47, M.dark); c.Rr(1.0, 0.06, 0, 0.34, M.metal);
      } });
  }
  torresBody('torres', false);
  torresBody('torresevx', true);
  /* 액숀: coupe-SUV, lower and wider than 도로스. Thin running lamp with broken-line ends over low-set lamps, black floating roof, thin full-width tail lamp */
  mkCar('actyon', { mat: M.pearl, roofMat: M.gloss, gc: 0.2, fo: 0.92, r: 0.364, nose: 0.12, noseY: 1.0, hoodY: 1.1, cowlF: 1.25, roofF1: 0.5, roofF2: -1.1, roofY2: 1.64, rearBaseF: -2.15, deckY: 1.22, tailIn: 0.1, tailY: 1.14, clad: true, cT: 0.5,
    pillars: [-0.3], doors: [0.55, -0.32, -1.15], wheel: RIM_DARK, slots: ['front', 'roof'], roofSlot: -0.3, spoiler: true, lampY: 0.74, tailLampY: 1.12, tailBar: true,
    detail: function (c) {
      c.F(1.1, 0.03, 0, 0.94, M.drl); c.F(1.2, 0.22, 0, 0.6, M.dark); c.F(0.9, 0.08, 0, 0.34, M.metal);
      both(function (s) {
        c.F(0.12, 0.03, s * 0.66, 0.94, M.drl); c.F(0.07, 0.03, s * 0.8, 0.94, M.drl); c.F(0.24, 0.12, s * 0.74, 0.74, M.head);
        c.Tp(0.07, 0.3, s * 0.66, 1.62, M.gloss, 0.03);
      });
      c.Rr(1.72, 0.035, 0, 1.12, M.tail); c.Rr(1.6, 0.22, 0, 0.44, M.dark); c.Rr(1.0, 0.06, 0, 0.32, M.metal);
    } });
  /* 렉스톤: tall three-row body-on-frame SUV. Large diamond-pattern grille, four-beam lamps, T-shaped tail lamps, twin exhaust garnishes */
  mkCar('rexton', { noPipe: true, mat: M.obsidian, gc: 0.22, fo: 0.9, r: 0.385, nose: 0.08, noseY: 1.1, hoodY: 1.2, cowlF: 1.2, roofF1: 0.5, roofF2: -2.0, roofY2: 1.8, rearBaseF: -2.3, deckY: 1.22, tailIn: 0.05, tailY: 1.15, clad: true, cT: 0.3, tumble: 0.26,
    pillars: [-0.3, -1.3], doors: [0.5, -0.35, -1.25], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], rails: [0.3, -1.9], railMat: M.metal, spoiler: true, lampY: 0.98, tailLampY: 1.12,
    detail: function (c) {
      c.F(1.1, 0.42, 0, 0.86, M.dark); c.F(1.14, 0.03, 0, 1.08, M.chrome, 0.06); c.F(1.14, 0.03, 0, 0.64, M.chrome, 0.06);
      [-0.3, 0, 0.3].forEach(function (x) { [0.76, 0.96].forEach(function (y) { c.F(0.14, 0.14, x, y, M.chrome, 0.07, { rot: Math.PI / 4 }); }); });
      c.F(1.2, 0.08, 0, 0.36, M.metal);
      both(function (s) {
        c.F(0.4, 0.15, s * 0.77, 0.98, M.head); c.F(0.3, 0.02, s * 0.77, 0.88, M.amber, 0.06);
        c.Rr(0.5, 0.08, s * 0.62, 1.12, M.tail); c.Rr(0.08, 0.26, s * 0.83, 1.03, M.tail); c.Rr(0.2, 0.07, s * 0.6, 0.38, M.chrome);
      });
      c.Rr(0.7, 0.03, 0, 1.12, M.chrome); c.Rr(1.6, 0.18, 0, 0.5, M.dark);
    } });
  /* 무쏴: double-cab diesel pickup. Square bumper and large upright grille under a five-segment lamp strip, trapezoid arches with cladding, sport bar, open deck */
  mkCar('musso', { mat: M.marble, gc: 0.24, fo: 0.9, r: 0.38, nose: 0.08, noseY: 1.12, hoodY: 1.22, cowlF: 1.35, roofF1: 0.7, roofF2: -0.62, roofY2: 1.84, rearBaseF: -0.75, deckY: 1.25, tailIn: 0, tailY: 1.3, bed: { floorY: 0.86, wallY: 1.3 }, clad: true, arch: 'trap', cT: 0.12, tumble: 0.24,
    pillars: [0.02], doors: [0.6, -0.05], wheel: RIM_DARK, slots: ['front', 'roof', 'rear', 'rear2'], rails: [0.5, -0.5], lampY: 0.92, tailLampY: 1.0,
    detail: function (c) {
      var i;
      c.F(1.2, 0.4, 0, 0.9, M.gloss);
      [0.78, 0.9, 1.02].forEach(function (y) { c.F(1.1, 0.03, 0, y, M.metal, 0.06); });
      for (i = -2; i <= 2; i++) c.F(0.2, 0.03, i * 0.24, 1.14, M.drl, 0.06);
      c.F(1.92, 0.26, 0, 0.5, M.dark, 0.1); c.F(0.9, 0.07, 0, 0.36, M.metal, 0.12);
      both(function (s) {
        c.F(0.26, 0.2, s * 0.8, 0.92, M.head); c.F(0.04, 0.2, s * 0.94, 0.92, M.drl, 0.06);
        c.Rr(0.1, 0.42, s * 0.9, 1.0, M.tail);
        c.box(0.07, 0.42, 0.07, M.gloss, s * (c.W / 2 - 0.14), 1.5, -0.95); c.box(0.07, 0.07, 0.5, M.gloss, s * (c.W / 2 - 0.14), 1.68, -1.16);
        c.box(0.14, 0.05, 1.5, M.dark, s * (c.W / 2 - 0.03), c.gc + 0.04, 0.15);
      });
      c.box(c.W - 0.28, 0.07, 0.07, M.gloss, 0, 1.68, -0.95);
      c.Rr(0.5, 0.05, 0, 1.2, M.gloss); c.Rr(1.86, 0.16, 0, 0.5, M.dark, 0.12);
    } });
  /* 무쏴 EV: one-piece electric pickup. Dotted running-lamp band, thick C-pillar flowing into the deck with a vertical garnish, deck-top protector, side steps, tool-shaped tail lamps */
  mkCar('mussoev', { mat: M.blaze, plate: M.plateEV, gc: 0.2, fo: 0.93, r: 0.363, nose: 0.1, noseY: 1.02, hoodY: 1.12, cowlF: 1.55, roofF1: 0.85, roofF2: -0.45, roofY2: 1.72, rearBaseF: -1.0, deckY: 1.22, tailIn: 0, tailY: 1.22, bed: { floorY: 0.82, wallY: 1.22 }, clad: true, cT: 0.5,
    pillars: [0.2], doors: [0.85, 0.15, -0.6], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], rails: [0.6, -0.4], lampY: 0.6, tailLampY: 1.0,
    detail: function (c) {
      var i;
      for (i = -5; i <= 5; i++) c.F(0.1, 0.035, i * 0.14, 0.92, M.drl, 0.06);
      c.F(1.4, 0.22, 0, 0.5, M.gloss); c.F(0.9, 0.08, 0, 0.33, M.metal);
      both(function (s) {
        c.F(0.2, 0.14, s * 0.76, 0.6, M.head);
        c.Gl(0.12, 0.42, s, -0.86, 1.42, M.gloss);
        c.box(0.07, 0.03, 1.2, M.gloss, s * (c.W / 2 - 0.135), 1.225, -1.7);
        c.box(0.14, 0.05, 1.7, M.dark, s * (c.W / 2 - 0.03), c.gc + 0.04, 0.1);
        c.Rr(0.1, 0.36, s * 0.88, 1.0, M.tail); c.Rr(0.17, 0.07, s * 0.8, 1.14, M.tail);
      });
      c.Rr(1.86, 0.16, 0, 0.46, M.dark, 0.1);
    } });
  /* 캐논발: long flat-roofed minivan. Upright lamps with angled running lamps around a wide grille, C-pillar fin garnish, roof rack, sliding-door rail, vertical tail lamps joined by a bar */
  mkCar('cannonball', { mat: M.ivory, gc: 0.17, fo: 0.94, r: 0.37, nose: 0.1, noseY: 1.0, hoodY: 1.12, cowlF: 1.55, roofF1: 0.8, roofF2: -2.3, roofY2: 1.76, rearBaseF: -2.5, deckY: 1.15, tailIn: 0.05, tailY: 1.12, clad: true, cT: 0.2, tumble: 0.26,
    pillars: [-0.2, -1.42], doors: [0.75, -0.25, -1.5], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.6, rails: [0.5, -2.1], railMat: M.metal, spoiler: true, lampY: 0.8, tailLampY: 1.05, tailBar: true,
    detail: function (c) {
      c.F(1.5, 0.36, 0, 0.78, M.dark);
      [0.68, 0.78, 0.88].forEach(function (y) { c.F(1.4, 0.02, 0, y, M.chrome, 0.06); });
      c.F(1.2, 0.08, 0, 0.32, M.metal);
      both(function (s) {
        c.F(0.13, 0.36, s * 0.86, 0.8, M.head); c.F(0.3, 0.035, s * 0.72, 0.99, M.drl, 0.06); c.F(0.035, 0.3, s * 0.95, 0.84, M.drl, 0.06);
        c.Rr(0.1, 0.4, s * 0.88, 1.05, M.tail);
        c.Gl(0.2, 0.36, s, -1.42, 1.46, M.chrome);
        c.Sd(1.2, 0.03, s, -1.7, 1.1, M.gloss);
      });
      c.Rr(1.72, 0.04, 0, 1.22, M.tail); c.Rr(1.7, 0.2, 0, 0.42, M.dark); c.Rr(1.1, 0.06, 0, 0.3, M.metal);
    } });

  /* text on a car's flank, readable from both sides: a sheet that follows the bodywork */
  function sideText(c, text, fg, bg, w, h, y, f) {
    var mat = textMat(text, fg, bg, Math.round(w * 180), Math.round(h * 180));
    both(function (s) {
      var g = new T.PlaneGeometry(w, h, 8, 3), P = g.attributes.position, i, p, S = c.S.S(s);
      for (i = 0; i < P.count; i++) { p = S(f + s * P.getX(i), y + P.getY(i)); P.setXYZ(i, p[0] + p[3] * 0.008, p[1] + p[4] * 0.008, -(p[2] + p[5] * 0.008)); }
      g.computeVertexNormals(); c.g.add(new T.Mesh(g, mat));
    });
  }
  /* roof light bar: two halves that flash in turn */
  function lightBar(c, key, f, y, colA, colB, wd) {
    var half = (wd || 1.2) / 2;
    c.box((wd || 1.2) + 0.04, 0.06, 0.3, M.gloss, 0, y + 0.03, f, { b: 0.02 });
    var a = bx(half - 0.03, 0.11, 0.26, colA, -half / 2, y + 0.1, f), b = bx(half - 0.03, 0.11, 0.26, colB, half / 2, y + 0.1, f);
    a.castShadow = false; b.castShadow = false; c.g.add(a); c.g.add(b);
    var ga = glowSprite(colA.color.getHex(), 2.6, 0.8); ga.position.set(0, 0.1, 0); a.add(ga);
    var gb = glowSprite(colB.color.getHex(), 2.6, 0.8); gb.position.set(0, 0.1, 0); b.add(gb);
    CARS[key].blink = [a, b];
  }
  /* 아방떼: low wedge sedan with a fastback roofline. Slim lamps joined by a thin garnish over a wide black grille, sharp door creases, H-shaped full-width tail lamp, ducktail */
  mkCar('avante', { mat: M.avRed, gc: 0.15, fo: 0.88, r: 0.318, nose: 0.2, noseY: 0.72, hoodY: 0.92, cowlF: 1.0, roofF1: 0.12, roofF2: -0.92, roofY2: 1.37, rearBaseF: -1.8, deckY: 1.02, tailIn: 0.1, tailY: 0.98, cT: 0.4,
    pillars: [-0.35], doors: [0.45, -0.35, -1.18], wheel: RIM_ALLOY, slots: ['front', 'roof', 'rear'], rearSlot: [0, 1.01, -2.02], ducktail: true, lampY: 0.7, tailLampY: 0.94, tailBar: true,
    detail: function (c) {
      c.F(1.2, 0.018, 0, 0.71, M.chrome, 0.06); c.F(1.5, 0.3, 0, 0.47, M.dark); c.F(1.1, 0.05, 0, 0.3, M.gloss);
      both(function (s) {
        c.F(0.42, 0.07, s * 0.66, 0.7, M.head); c.F(0.36, 0.018, s * 0.68, 0.75, M.drl, 0.06);
        c.Rr(0.05, 0.2, s * 0.84, 0.9, M.tail);
        c.Sd(1.25, 0.014, s, 0.35, 0.74, M.gloss, 0.1);
        c.Sd(1.25, 0.014, s, -0.75, 0.62, M.gloss, -0.12);
      });
      c.Rr(1.7, 0.035, 0, 0.95, M.tail); c.Rr(1.5, 0.17, 0, 0.36, M.gloss);
    } });
  /* 지팔공: long bonnet with the cabin set back. Shield-shaped crest grille, two-line lamps repeated on the wings and at the tail, roofline sloping like a coupe */
  mkCar('g80', { noPipe: true, mat: M.g80Green, gc: 0.16, fo: 0.86, r: 0.36, nose: 0.1, noseY: 0.84, hoodY: 1.0, cowlF: 0.85, roofF1: 0.0, roofF2: -1.1, roofY2: 1.4, rearBaseF: -2.0, deckY: 1.04, tailIn: 0.12, tailY: 0.98, cT: 0.42,
    pillars: [-0.5], doors: [0.3, -0.5, -1.35], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.5, ducktail: true, lampY: 0.76, tailLampY: 0.92,
    detail: function (c) {
      c.F(0.86, 0.3, 0, 0.7, M.dark); c.F(0.9, 0.024, 0, 0.86, M.chrome, 0.06);
      both(function (s) {
        c.F(0.5, 0.024, s * 0.22, 0.47, M.chrome, 0.07, { rot: s * 0.52 });
        c.F(0.024, 0.3, s * 0.44, 0.71, M.chrome, 0.07);
        c.F(0.46, 0.022, s * 0.72, 0.8, M.drl, 0.06); c.F(0.46, 0.022, s * 0.72, 0.72, M.drl, 0.06);
        c.Sd(0.34, 0.018, s, c.ff - 0.62, 0.8, M.drl); c.Sd(0.34, 0.018, s, c.ff - 0.62, 0.73, M.drl);
        c.Rr(0.62, 0.026, s * 0.6, 0.96, M.tail, 0.06); c.Rr(0.62, 0.026, s * 0.6, 0.88, M.tail, 0.06);
        c.Rr(0.36, 0.035, s * 0.52, 0.34, M.chrome);
        c.Gl(3.3, 0.02, s, -0.55, c.beltY(-0.5) + 0.02, M.chrome);
      });
      c.F(1.3, 0.12, 0, 0.36, M.dark); c.Rr(1.4, 0.13, 0, 0.36, M.dark);
    } });
  /* 아이고닉 N: the pixel-lamp hatch made low and wide. Black bumpers with an orange line round the bottom, widened arches, big roof wing, rear diffuser */
  mkCar('ionicn', { mat: M.nBlue, plate: M.plateEV, gc: 0.14, fo: 0.875, r: 0.375, nose: 0.1, noseY: 0.86, hoodY: 1.02, cowlF: 1.33, roofF1: 0.52, roofF2: -1.5, roofY2: 1.55, rearBaseF: -2.14, deckY: 1.1, tailIn: 0.1, tailY: 1.0, clad: true, cT: 0.34,
    pillars: [-0.3], doors: [0.6, -0.32, -1.25], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], lampY: 0.82, tailLampY: 0.96, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.66, 0.13, 0, 0.82, M.gloss); c.F(1.74, 0.3, 0, 0.46, M.gloss); c.F(1.7, 0.03, 0, 0.27, M.nOrange, 0.07);
      both(function (s) {
        for (i = 0; i < 4; i++) c.F(0.085, 0.085, s * (0.44 + i * 0.105), 0.82, M.head, 0.06);
        c.F(0.22, 0.2, s * 0.68, 0.46, M.dark, 0.07);
        c.Sd(c.ff - c.fr - 2 * c.r - 0.2, 0.03, s, (c.ff + c.fr) / 2, c.gc + 0.035, M.nOrange);
        c.Sd(2.3, 0.016, s, 0, 0.78, M.gloss, -0.14);
        c.Gl(0.5, 0.16, s, -1.72, 1.6, M.gloss);
      });
      c.box(c.Wg * 1.0, 0.045, 0.46, M.gloss, 0, 1.68, -1.78); c.box(0.2, 0.035, 0.03, M.tail, 0, 1.66, -2.02);
      c.Rr(1.66, 0.2, 0, 0.96, M.gloss);
      for (i = 0; i < 12; i++) { c.Rr(0.075, 0.055, -0.715 + i * 0.13, 1.005, M.tail, 0.06); c.Rr(0.075, 0.055, -0.715 + i * 0.13, 0.92, M.tail, 0.06); }
      c.Rr(1.7, 0.28, 0, 0.42, M.gloss); c.Rr(1.6, 0.03, 0, 0.26, M.nOrange, 0.07);
      [-0.45, -0.15, 0.15, 0.45].forEach(function (x) { c.Rr(0.03, 0.14, x, 0.36, M.dark, 0.08); });
    } });
  /* 이브 3: short boxy SUV. Closed nose with L-shaped running lamps at the outer corners, squared arches, black rear pillar under a floating roof, L-shaped tail lamps beside the glass */
  mkCar('ev3', { mat: M.terra, plate: M.plateEV, gc: 0.19, fo: 0.85, r: 0.35, nose: 0.08, noseY: 0.95, hoodY: 1.06, cowlF: 1.15, roofF1: 0.4, roofF2: -1.55, roofY2: 1.5, rearBaseF: -1.98, deckY: 1.12, tailIn: 0.08, tailY: 1.08, clad: true, arch: 'trap', cT: 0.3,
    pillars: [-0.3], doors: [0.45, -0.35, -1.15], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], spoiler: true, spoilerMat: M.gloss, lampY: 0.88, tailLampY: 1.1,
    detail: function (c) {
      c.F(1.3, 0.2, 0, 0.44, M.dark); c.F(1.0, 0.06, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.045, 0.3, s * 0.84, 0.9, M.drl, 0.06); c.F(0.3, 0.04, s * 0.71, 1.03, M.drl, 0.06); c.F(0.1, 0.16, s * 0.72, 0.86, M.head);
        c.Gl(0.52, 0.36, s, -1.62, 1.3, M.gloss);
        c.Rr(0.05, 0.3, s * 0.86, 0.94, M.tail); c.Rr(0.26, 0.045, s * 0.74, 0.81, M.tail);
      });
      c.Rr(1.6, 0.22, 0, 0.44, M.dark); c.Rr(1.0, 0.06, 0, 0.31, M.metal);
    } });
  /* 이브 9: very large upright three-row box. Closed nose with stacked cube lamps and angular running lamps, squared arches, thin vertical tail lamps down the tailgate edges */
  mkCar('ev9', { mat: M.iceberg, plate: M.plateEV, gc: 0.2, fo: 0.87, r: 0.39, nose: 0.07, noseY: 1.08, hoodY: 1.18, cowlF: 1.35, roofF1: 0.65, roofF2: -2.15, roofY2: 1.74, rearBaseF: -2.4, deckY: 1.24, tailIn: 0.05, tailY: 1.18, clad: true, arch: 'trap', cT: 0.25, tumble: 0.26,
    pillars: [-0.2, -1.35], pillarMat: M.gloss, doors: [0.6, -0.3, -1.4], wheel: RIM_AERO, slots: ['front', 'roof', 'side', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.76, -1.7], rails: [0.4, -2.0], spoiler: true, lampY: 0.98, tailLampY: 1.2,
    detail: function (c) {
      c.F(1.74, 0.26, 0, 0.48, M.gloss); c.F(1.1, 0.07, 0, 0.32, M.metal);
      both(function (s) {
        [0.9, 1.0].forEach(function (y) { c.F(0.085, 0.085, s * 0.8, y, M.head, 0.06); c.F(0.085, 0.085, s * 0.69, y, M.head, 0.06); });
        c.F(0.04, 0.34, s * 0.93, 0.97, M.drl, 0.06); c.F(0.24, 0.035, s * 0.83, 1.13, M.drl, 0.06);
        c.Rr(0.045, 0.42, s * 0.93, 1.0, M.tail); c.Rr(0.2, 0.04, s * 0.84, 0.81, M.tail);
        c.Gl(0.05, 0.4, s, -2.33, 1.5, M.tail);
      });
      c.Rr(1.74, 0.26, 0, 0.48, M.gloss); c.Rr(1.1, 0.07, 0, 0.32, M.metal);
    } });
  /* 산타패: boxy two-box SUV with a long flat roof. H-shaped lamps front and rear, H motif in the bumper, squared arches, very upright wide tailgate with the lamps set low */
  mkCar('santafe', { mat: M.khaki, gc: 0.2, fo: 0.9, r: 0.37, nose: 0.06, noseY: 1.06, hoodY: 1.16, cowlF: 1.3, roofF1: 0.6, roofF2: -2.2, roofY2: 1.7, rearBaseF: -2.36, deckY: 1.2, tailIn: 0.03, tailY: 1.14, clad: true, arch: 'trap', cT: 0.6, tumble: 0.22,
    pillars: [-0.2, -1.3], doors: [0.55, -0.3, -1.35], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.72, -1.7], rails: [0.45, -2.05], spoiler: true, lampY: 0.98, tailLampY: 0.82,
    detail: function (c) {
      c.F(1.84, 0.2, 0, 0.98, M.gloss); c.F(0.9, 0.025, 0, 0.98, M.drl, 0.06); c.F(1.4, 0.2, 0, 0.72, M.dark);
      c.F(1.5, 0.2, 0, 0.44, M.dark); c.F(0.06, 0.2, -0.5, 0.44, M.metal, 0.07); c.F(0.06, 0.2, 0.5, 0.44, M.metal, 0.07); c.F(1.0, 0.05, 0, 0.44, M.metal, 0.07);
      both(function (s) {
        c.F(0.035, 0.16, s * 0.6, 0.98, M.drl, 0.07); c.F(0.035, 0.16, s * 0.86, 0.98, M.drl, 0.07); c.F(0.26, 0.035, s * 0.73, 0.98, M.drl, 0.07);
        c.Rr(0.035, 0.15, s * 0.56, 0.82, M.tail, 0.07); c.Rr(0.035, 0.15, s * 0.86, 0.82, M.tail, 0.07); c.Rr(0.3, 0.035, s * 0.71, 0.82, M.tail, 0.07);
        c.Gl(0.08, 0.2, s, -1.72, 1.48, M.gloss);
      });
      c.Rr(1.84, 0.22, 0, 0.82, M.gloss, 0.03); c.Rr(1.6, 0.2, 0, 0.44, M.dark); c.Rr(1.0, 0.06, 0, 0.31, M.metal);
    } });
  /* 소나기 순찰차: low fastback sedan in patrol livery. Full-width running lamp over a wide black grille, blue band with a yellow line along the flanks, red and blue light bar */
  mkCar('police', { mat: M.carWhite, gc: 0.15, fo: 0.94, r: 0.33, nose: 0.22, noseY: 0.74, hoodY: 0.94, cowlF: 1.05, roofF1: 0.15, roofF2: -0.95, roofY2: 1.4, rearBaseF: -1.95, deckY: 1.04, tailIn: 0.1, tailY: 1.0, cT: 0.42,
    pillars: [-0.35], doors: [0.5, -0.35, -1.22], wheel: RIM_STEEL, slots: ['front', 'roof', 'rear'], roofSlot: -0.72, rearSlot: [0, 1.03, -2.12], ducktail: true, lampY: 0.56, tailLampY: 0.95, tailBar: true,
    detail: function (c) {
      c.F(1.72, 0.03, 0, 0.75, M.drl); c.F(1.6, 0.3, 0, 0.5, M.dark); c.F(1.2, 0.05, 0, 0.3, M.gloss);
      both(function (s) {
        c.F(0.2, 0.1, s * 0.7, 0.56, M.head); c.Rr(0.05, 0.2, s * 0.84, 0.9, M.tail);
        c.Sd(3.5, 0.2, s, -0.1, 0.6, M.polBlue); c.Sd(3.5, 0.04, s, -0.1, 0.73, M.polYellow);
      });
      c.Tp(0.46, 0.8, 0, 1.55, M.polBlue);
      c.Tp(0.5, 0.26, 0, -2.12, M.polBlue);
      sideText(c, '경찰', '#1a3f9a', '#f1f1ee', 0.62, 0.26, 0.9, -0.1);
      lightBar(c, 'police', -0.12, c.roofY(-0.12), M.barRed, M.barBlue, 1.25);
      c.Rr(1.7, 0.035, 0, 0.96, M.tail); c.Rr(1.5, 0.16, 0, 0.36, M.dark);
    } });
  /* 스타리오 구급차: one-box van with a short sloping nose and very large windows. Thin full-width running lamp over a wide low grille, lime band edged in red, red light bar, tall vertical tail lamps */
  mkCar('ambul', { mat: M.carWhite, H: 2.0, gc: 0.18, fo: 0.94, r: 0.36, nose: 0.28, noseY: 0.96, hoodY: 1.14, cowlF: 2.02, roofF1: 0.95, roofF2: -2.53, roofY2: 1.98, rearBaseF: -2.6, deckY: 1.14, tailIn: 0.04, tailY: 1.2, cT: 0.2, tumble: 0.22,
    pillars: [0.55, -0.6, -1.6], doors: [0.95, -0.2, -1.5], wheel: RIM_STEEL, slots: ['front', 'roof', 'side'], roofSlot: -1.1, lampY: 0.62, tailLampY: 1.3,
    detail: function (c) {
      c.F(1.84, 0.03, 0, 1.0, M.drl); c.F(1.74, 0.42, 0, 0.6, M.dark); c.F(1.2, 0.06, 0, 0.31, M.metal);
      [0.5, 0.6, 0.7].forEach(function (y) { c.F(1.3, 0.016, 0, y, M.metal, 0.06); });
      both(function (s) {
        c.F(0.2, 0.22, s * 0.82, 0.62, M.head);
        c.Rr(0.09, 0.9, s * 0.9, 1.3, M.tail);
        c.Sd(4.5, 0.26, s, -0.15, 0.62, M.lime); c.Sd(4.5, 0.045, s, -0.15, 0.78, M.sosRed);
        c.Sd(1.5, 0.03, s, -1.3, 1.06, M.gloss);
        c.box(0.3, 0.1, 0.16, M.barRed, s * 0.7, c.roofY(-2.3) + 0.05, -2.3);
      });
      sideText(c, '119 구급대', '#d81e1e', '#f1f1ee', 1.3, 0.24, 0.95, -1.3);
      c.Rr(1.5, 0.24, 0, 0.72, M.lime, 0.03); c.Rr(1.7, 0.2, 0, 0.42, M.dark);
      c.Tp(0.9, 0.2, 0, 2.16, M.sosRed);
      lightBar(c, 'ambul', 0.55, c.roofY(0.55), M.barRed, M.barRed, 1.5);
    } });

  /* 쏘렌타: boxy two-box SUV. Stacked vertical lamps at the outer corners with T-shaped running lamps, wide upright grille, vertical tail lamps */
  mkCar('sorento', { mat: M.sandBrown, gc: 0.19, fo: 0.92, r: 0.36, nose: 0.08, noseY: 1.02, hoodY: 1.12, cowlF: 1.3, roofF1: 0.55, roofF2: -2.05, roofY2: 1.66, rearBaseF: -2.3, deckY: 1.18, tailIn: 0.05, tailY: 1.12, clad: true, cT: 0.3, tumble: 0.24,
    pillars: [-0.25, -1.3], doors: [0.55, -0.3, -1.3], wheel: RIM_ALLOY, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.68, -1.6], rails: [0.4, -1.9], railMat: M.metal, spoiler: true, lampY: 0.9, tailLampY: 1.0,
    detail: function (c) {
      c.F(1.36, 0.4, 0, 0.82, M.dark); [0.72, 0.82, 0.92].forEach(function (y) { c.F(1.26, 0.018, 0, y, M.chrome, 0.06); }); c.F(1.1, 0.07, 0, 0.32, M.metal);
      both(function (s) {
        c.F(0.1, 0.3, s * 0.82, 0.88, M.head); c.F(0.035, 0.34, s * 0.92, 0.9, M.drl, 0.06); c.F(0.22, 0.035, s * 0.82, 1.06, M.drl, 0.06);
        c.Rr(0.08, 0.36, s * 0.86, 0.94, M.tail); c.Rr(0.22, 0.04, s * 0.76, 1.1, M.tail);
        c.Gl(0.14, 0.3, s, -1.3, 1.4, M.chrome);
      });
      c.Rr(1.6, 0.2, 0, 0.44, M.dark); c.Rr(1.0, 0.06, 0, 0.31, M.metal);
    } });
  /* 팰리세이브: very large upright SUV. Tall running-lamp columns merged into a wide block-pattern grille, squared arches, layered vertical tail lamps at the outer edges */
  mkCar('palisade', { mat: M.navy, gc: 0.21, fo: 0.9, r: 0.39, nose: 0.05, noseY: 1.12, hoodY: 1.22, cowlF: 1.35, roofF1: 0.65, roofF2: -2.2, roofY2: 1.78, rearBaseF: -2.45, deckY: 1.26, tailIn: 0.04, tailY: 1.2, clad: true, arch: 'trap', cT: 0.3, tumble: 0.24,
    pillars: [-0.2, -1.35], doors: [0.6, -0.3, -1.4], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.3, rails: [0.45, -2.05], railMat: M.metal, spoiler: true, lampY: 0.8, tailLampY: 1.0,
    detail: function (c) {
      var i, j;
      c.F(1.72, 0.52, 0, 0.88, M.dark);
      for (i = -5; i <= 5; i++) for (j = 0; j < 3; j++) c.F(0.09, 0.07, i * 0.135 + (j % 2 ? 0.067 : 0), 0.74 + j * 0.14, M.chrome, 0.06);
      c.F(1.2, 0.08, 0, 0.36, M.metal);
      both(function (s) {
        c.F(0.05, 0.5, s * 0.92, 0.9, M.drl, 0.07); c.F(0.05, 0.5, s * 0.8, 0.9, M.drl, 0.07); c.F(0.08, 0.2, s * 0.86, 0.8, M.head, 0.07);
        c.Rr(0.06, 0.5, s * 0.93, 1.0, M.tail); c.Rr(0.06, 0.4, s * 0.83, 1.0, M.tail);
      });
      c.Rr(1.7, 0.22, 0, 0.46, M.dark); c.Rr(1.1, 0.07, 0, 0.32, M.metal);
    } });
  /* 캐스터 EV: tiny tall box. Round running-lamp rings, pixel turn signals in a black panel, bulging arches, pixel tail band */
  mkCar('casper', { mat: M.sienna, plate: M.plateEV, gc: 0.17, fo: 0.66, r: 0.3, nose: 0.1, noseY: 0.92, hoodY: 1.02, cowlF: 1.15, roofF1: 0.55, roofF2: -1.5, roofY2: 1.55, rearBaseF: -1.72, deckY: 1.05, tailIn: 0.05, tailY: 1.02, clad: true, cT: 0.22, tumble: 0.16,
    pillars: [-0.05], doors: [0.25, -0.6], wheel: RIM_AERO, slots: ['front', 'roof'], rails: [0.3, -1.3], lampY: 0.66, tailLampY: 0.72,
    detail: function (c) {
      var i;
      c.F(1.2, 0.16, 0, 0.9, M.gloss); c.F(1.0, 0.2, 0, 0.4, M.dark); c.F(0.7, 0.05, 0, 0.29, M.metal);
      both(function (s) {
        c.ring(s * 0.5, 0.66);
        for (i = 0; i < 3; i++) c.F(0.05, 0.05, s * (0.36 + i * 0.075), 0.9, M.drl, 0.06);
        c.ring(s * 0.52, 0.72, true);
        for (i = 0; i < 3; i++) c.Rr(0.05, 0.05, s * (0.36 + i * 0.075), 0.98, M.tail, 0.06);
      });
      c.Rr(1.2, 0.14, 0, 0.98, M.gloss, 0.03); c.Rr(1.1, 0.18, 0, 0.4, M.dark);
    } });
  /* 오시리얼: long rear-drive sedan. Twin kidney grille with a lit outline, slim upturned lamps, fastback-like roofline, slim horizontal tail lamps */
  mkCar('bmw5', { noPipe: true, mat: M.silverGrey, gc: 0.16, fo: 0.84, r: 0.35, nose: 0.12, noseY: 0.84, hoodY: 1.0, cowlF: 0.9, roofF1: 0.05, roofF2: -1.1, roofY2: 1.46, rearBaseF: -1.95, deckY: 1.05, tailIn: 0.1, tailY: 1.0, cT: 0.34,
    pillars: [-0.45], doors: [0.35, -0.45, -1.3], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.5, glassRoof: [-0.1, -0.85], lampY: 0.76, tailLampY: 0.94,
    detail: function (c) {
      both(function (s) {
        c.k.plate(c.S.F, s * 0.235, 0.64, 0.44, 0.34, M.drl, 0.012, { r: 0.07 }); c.F(0.405, 0.305, s * 0.235, 0.64, M.dark, 0.07);
        c.F(0.42, 0.07, s * 0.72, 0.77, M.head);
        c.F(0.16, 0.02, s * 0.64, 0.79, M.drl, 0.07, { rot: s * 0.5 });
        c.F(0.16, 0.02, s * 0.8, 0.79, M.drl, 0.07, { rot: s * 0.5 });
        c.Rr(0.62, 0.05, s * 0.58, 0.94, M.tail); c.Rr(0.2, 0.07, s * 0.5, 0.34, M.chrome);
        c.Gl(3.3, 0.02, s, -0.55, c.beltY(-0.5) + 0.02, M.chrome);
      });
      c.F(1.4, 0.14, 0, 0.36, M.dark); c.Rr(1.4, 0.13, 0, 0.36, M.dark);
    } });
  /* 지브이팔공: large rear-drive-based SUV. Pentagonal crest grille, two-line lamps at the front and tail, long bonnet, roofline falling gently to the rear */
  mkCar('gv80', { noPipe: true, mat: M.burgundy, gc: 0.2, fo: 0.86, r: 0.4, nose: 0.1, noseY: 1.02, hoodY: 1.16, cowlF: 1.0, roofF1: 0.3, roofF2: -1.75, roofY2: 1.62, rearBaseF: -2.3, deckY: 1.22, tailIn: 0.1, tailY: 1.14, cT: 0.42,
    pillars: [-0.4, -1.4], doors: [0.4, -0.45, -1.35], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.5, spoiler: true, lampY: 0.94, tailLampY: 1.06,
    detail: function (c) {
      c.F(1.0, 0.36, 0, 0.86, M.dark); c.F(1.04, 0.026, 0, 1.05, M.chrome, 0.06);
      both(function (s) {
        c.F(0.56, 0.026, s * 0.26, 0.6, M.chrome, 0.07, { rot: s * 0.5 });
        c.F(0.026, 0.34, s * 0.51, 0.87, M.chrome, 0.07);
        c.F(0.42, 0.024, s * 0.76, 0.98, M.drl, 0.06); c.F(0.42, 0.024, s * 0.76, 0.9, M.drl, 0.06);
        c.Sd(0.34, 0.018, s, c.ff - 0.66, 0.96, M.drl); c.Sd(0.34, 0.018, s, c.ff - 0.66, 0.89, M.drl);
        c.Rr(0.6, 0.028, s * 0.62, 1.1, M.tail, 0.06); c.Rr(0.6, 0.028, s * 0.62, 1.02, M.tail, 0.06);
        c.Gl(3.2, 0.02, s, -0.6, c.beltY(-0.5) + 0.02, M.chrome);
      });
      c.F(1.4, 0.16, 0, 0.4, M.dark); c.Rr(1.5, 0.18, 0, 0.42, M.dark); c.Rr(0.9, 0.05, 0, 0.31, M.chrome);
    } });
  /* 타스만두: upright double-cab pickup. Slab front with a massive grille, small vertical lamps set into black wing flares, upright windscreen, C-shaped tail lamps, corner steps */
  mkCar('tasman', { lipW: 2.1, mat: M.tan, gc: 0.25, fo: 0.9, r: 0.39, nose: 0.06, noseY: 1.14, hoodY: 1.24, cowlF: 1.5, roofF1: 1.0, roofF2: -0.45, roofY2: 1.84, rearBaseF: -0.6, deckY: 1.27, tailIn: 0, tailY: 1.3, bed: { floorY: 0.88, wallY: 1.3 }, clad: true, arch: 'trap', cT: 0.12, tumble: 0.22,
    pillars: [0.25], doors: [0.85, 0.2], wheel: RIM_DARK, slots: ['front', 'roof', 'rear', 'rear2'], rails: [0.7, -0.3], lampY: 1.0, tailLampY: 1.05,
    detail: function (c) {
      c.F(1.3, 0.5, 0, 0.92, M.dark); [0.78, 0.92, 1.06].forEach(function (y) { c.F(1.2, 0.035, 0, y, M.gloss, 0.06); });
      c.Tp(1.4, 0.16, 0, c.fTip - 0.28, M.gloss);
      c.F(1.9, 0.26, 0, 0.5, M.dark, 0.1); c.F(0.9, 0.07, 0, 0.36, M.metal, 0.12);
      both(function (s) {
         
        c.F(0.1, 0.26, s * 0.84, 1.0, M.head); c.F(0.03, 0.3, s * 0.93, 1.0, M.drl, 0.06);
        c.Rr(0.07, 0.3, s * 0.91, 1.05, M.tail); c.Rr(0.14, 0.04, s * 0.85, 1.19, M.tail); c.Rr(0.14, 0.04, s * 0.85, 0.91, M.tail);
        c.Rr(0.3, 0.1, s * 0.8, 0.52, M.dark, 0.16);
        c.box(0.14, 0.05, 1.7, M.dark, s * (c.W / 2 - 0.03), c.gc + 0.04, 0.4);
      });
      c.Rr(1.3, 0.14, 0, 0.5, M.dark, 0.1);
    } });
  /* 피부이 택배: one-box electric cargo van. Black upper mask with thin running lamps, headlamps low in the bumper, blank cargo sides, twin rear doors */
  mkCar('pv5', { keepF: true, blank: [0.3, -2.4], blankRear: true, mat: M.parcel, plate: M.plateEV, gc: 0.18, fo: 0.82, r: 0.36, nose: 0.22, noseY: 1.0, hoodY: 1.16, cowlF: 1.82, roofF1: 0.95, roofF2: -2.28, roofY2: 1.89, rearBaseF: -2.32, deckY: 1.16, tailIn: 0.02, tailY: 1.2, clad: true, cT: 0.1, tumble: 0.14,
    pillars: [0.35], doors: [0.95, -0.1], wheel: RIM_STEEL, slots: ['front', 'roof', 'rear'], roofSlot: -0.4, rearSlot: [0, 1.91, -1.7], lampY: 0.5, tailLampY: 0.9,
    detail: function (c) {
      c.F(1.72, 0.14, 0, 1.06, M.gloss); c.F(1.7, 0.36, 0, 0.46, M.dark); c.F(1.1, 0.06, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.3, 0.03, s * 0.72, 1.06, M.drl, 0.07); c.F(0.03, 0.2, s * 0.9, 0.98, M.drl, 0.07); c.F(0.2, 0.1, s * 0.72, 0.5, M.head, 0.07);
        
        c.Rr(0.07, 0.5, s * 0.9, 0.9, M.tail);
        c.Sd(1.4, 0.03, s, -0.9, 1.08, M.gloss);
      });
      
      sideText(c, '전설 택배', '#ffffff', '#e8862a', 1.1, 0.32, 0.9, -0.4);
      c.k.seam(c.S.R, [[0, 0.5], [0, 1.18]], 0.014, VF.under, 0.007); c.k.seam(c.S.B, [[0, 0.02], [0, 0.93]], 0.014, VF.under, 0.004); both(function (s) { c.k.plate(c.S.B, s * 0.4, 0.55, 0.56, 0.42, VF.glass, 0.006, { r: 0.05 }); c.F && c.Rr(0.05, 0.16, s * 0.07, 1.05, M.gloss); }); c.Rr(1.8, 0.26, 0, 0.42, M.dark);
    } });
  /* 구일일: low rear-engined coupe. Round lamps on raised wings, long sloping nose, roofline running straight down to the tail, wide rear haunches, full-width light strip */
  mkCar('p911', { hip: 0.05, noPipe: true, noHood: true, mat: M.racing, gc: 0.12, fo: 1.0, r: 0.34, nose: 0.5, noseY: 0.62, hoodY: 0.86, cowlF: 0.75, roofF1: -0.1, roofF2: -0.6, roofY2: 1.26, rearBaseF: -1.95, deckY: 0.98, tailIn: 0.15, tailY: 0.9, cT: 0.5, tumble: 0.42,
    doors: [0.4, -0.55], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], roofSlot: -0.35, rearSlot: [0, 1.0, -1.85], lampY: 0.54, tailLampY: 0.88, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.5, 0.2, 0, 0.34, M.dark); c.F(0.5, 0.02, -0.5, 0.36, M.gloss, 0.07); c.F(0.5, 0.02, 0.5, 0.36, M.gloss, 0.07); c.F(0.5, 0.02, -0.5, 0.3, M.gloss, 0.07); c.F(0.5, 0.02, 0.5, 0.3, M.gloss, 0.07);
      both(function (s) {
        [[0.29, 0.17, VF.paint, 0.008], [0.262, 0.15, VF.gloss, 0.014], [0.225, 0.125, VF.lensW, 0.02]].forEach(function (e) { c.k.plate(c.S.F, s * 0.61, 0.54, e[0], e[1], e[2], e[3], { r: 1, seg: 1 }); });   /* round lamps lying back on the wings */
        [[-0.045, 0.024], [0.045, 0.024], [-0.045, -0.024], [0.045, -0.024]].forEach(function (p) { c.k.plate(c.S.F, s * 0.61 + p[0], 0.54 + p[1], 0.055, 0.03, M.drl, 0.026, { r: 1, seg: 1 }); });
        c.Rr(0.14, 0.08, s * 0.3, 0.3, M.chrome);
      });
      for (i = -4; i <= 4; i++) c.k.plate(c.S.B, i * 0.1, 0.17, 0.045, 0.24, VF.gloss, 0.01, { r: 0.015 });
      c.Rr(1.74, 0.04, 0, 0.88, M.tail); c.Rr(1.5, 0.2, 0, 0.36, M.dark);
    } });

  /* ---- v13: ten more ---- */
  /* 케이오: fastback sedan. Slim grille between zigzag running lamps at the corners, chrome strip along the window line, full-width tail lamp with dashed ends */
  mkCar('k5', { mat: M.wolfGrey, gc: 0.15, fo: 0.91, r: 0.34, nose: 0.16, noseY: 0.76, hoodY: 0.94, cowlF: 1.1, roofF1: 0.15, roofF2: -0.8, roofY2: 1.37, rearBaseF: -1.95, deckY: 1.04, tailIn: 0.1, tailY: 0.98, cT: 0.46,
    pillars: [-0.35], doors: [0.48, -0.36, -1.2], wheel: RIM_ALLOY, slots: ['front', 'roof'], roofSlot: -0.3, ducktail: true, lampY: 0.68, tailLampY: 0.95, tailBar: true,
    detail: function (c) {
      c.F(1.24, 0.13, 0, 0.67, M.dark); c.F(1.5, 0.2, 0, 0.42, M.dark); c.F(1.0, 0.04, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.035, 0.26, s * 0.86, 0.66, M.drl, 0.06); c.F(0.2, 0.03, s * 0.77, 0.78, M.drl, 0.06); c.F(0.12, 0.03, s * 0.8, 0.54, M.drl, 0.06); c.F(0.2, 0.07, s * 0.7, 0.68, M.head);
        c.Rr(0.035, 0.16, s * 0.85, 0.87, M.tail, 0.06); c.Rr(0.035, 0.07, s * 0.78, 0.86, M.tail, 0.06);
        c.Gl(3.0, 0.02, s, -0.5, c.beltY(-0.5) + 0.02, M.chrome);
      });
      c.Rr(1.7, 0.035, 0, 0.95, M.tail); c.Rr(1.4, 0.16, 0, 0.36, M.dark);
    } });
  /* 쏘나티네 N: low wide sedan. One light bar across the whole nose with the lamps hidden beneath it, wide low grille with a red line, H-shaped tail lamp, twin exhausts */
  mkCar('sonata', { noPipe: true, mat: M.flame, gc: 0.15, fo: 0.93, r: 0.345, nose: 0.14, noseY: 0.76, hoodY: 0.95, cowlF: 1.08, roofF1: 0.18, roofF2: -0.85, roofY2: 1.38, rearBaseF: -1.88, deckY: 1.03, tailIn: 0.1, tailY: 0.98, cT: 0.44,
    pillars: [-0.35], doors: [0.48, -0.36, -1.2], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.03, -2.1], ducktail: true, fin: -0.7, lampY: 0.62, tailLampY: 0.93, tailBar: true,
    detail: function (c) {
      c.F(1.72, 0.035, 0, 0.8, M.drl); c.F(1.5, 0.28, 0, 0.5, M.dark); c.F(1.3, 0.02, 0, 0.34, M.sosRed, 0.06);
      [0.44, 0.52, 0.6].forEach(function (y) { c.F(1.3, 0.012, 0, y, M.gloss, 0.06); });
      both(function (s) {
        c.F(0.2, 0.1, s * 0.74, 0.66, M.head); c.Rr(0.045, 0.2, s * 0.85, 0.9, M.tail, 0.06);
        c.Rr(0.16, 0.07, s * 0.52, 0.3, M.chrome); c.Rr(0.16, 0.07, s * 0.7, 0.3, M.chrome);
        c.Sd(1.9, 0.03, s, 0.1, c.gc + 0.1, M.gloss);
      });
      c.Rr(1.72, 0.04, 0, 0.93, M.tail); c.Rr(1.5, 0.18, 0, 0.36, M.dark);
    } });
  /* 무스탕: long bonnet, short deck, fastback. Blunt nose with a big hexagonal grille, three-bar lamps front and rear, twin white stripes nose to tail, four exhausts */
  mkCar('mustang', { hip: 0.035, noPipe: true, mat: M.grabber, gc: 0.14, fo: 0.88, r: 0.36, nose: 0.12, noseY: 0.78, hoodY: 0.98, cowlF: 0.6, roofF1: -0.15, roofF2: -0.75, roofY2: 1.3, rearBaseF: -1.9, deckY: 1.02, tailIn: 0.08, tailY: 0.96, cT: 0.5, tumble: 0.36,
    doors: [0.3, -0.6], wheel: RIM_DARK, slots: ['front', 'roof', 'side'], roofSlot: -0.42, ducktail: true, lampY: 0.68, tailLampY: 0.9,
    detail: function (c) {
      var i;
      c.F(1.3, 0.24, 0, 0.6, M.dark); c.F(1.5, 0.13, 0, 0.34, M.dark); c.F(0.16, 0.07, 0, 0.6, M.chrome, 0.07);
      c.Rr(1.62, 0.26, 0, 0.9, M.gloss); c.Rr(1.4, 0.16, 0, 0.34, M.dark);
      both(function (s) {
        c.F(0.3, 0.08, s * 0.74, 0.7, M.head);
        for (i = 0; i < 3; i++) { c.F(0.03, 0.09, s * (0.64 + i * 0.07), 0.7, M.drl, 0.07); c.Rr(0.075, 0.2, s * (0.5 + i * 0.13), 0.9, M.tail, 0.07); }
        c.Rr(0.1, 0.08, s * 0.5, 0.3, M.chrome); c.Rr(0.1, 0.08, s * 0.64, 0.3, M.chrome);
        c.Tp(0.17, 1.5, s * 0.15, 1.42, M.carWhite);
        c.Rf(0.17, 0.56, s * 0.15, -0.45, M.carWhite);
        c.Tp(0.17, 0.3, s * 0.15, -2.1, M.carWhite);
        c.Sd(0.26, 0.14, s, c.ff - 0.62, 0.62, M.gloss);
      });
      c.Tp(0.2, 0.4, 0, 1.0, M.gloss, 0.02);
    } });
  /* 이브 6: low crossover. Thin lamp band across the nose, roofline falling to a ducktail, one tail-lamp arc that runs over the tail and down onto the flanks */
  mkCar('ev6', { mat: M.yacht, plate: M.plateEV, gc: 0.17, fo: 0.845, r: 0.37, nose: 0.2, noseY: 0.86, hoodY: 1.0, cowlF: 1.2, roofF1: 0.35, roofF2: -1.05, roofY2: 1.47, rearBaseF: -1.98, deckY: 1.18, tailIn: 0.1, tailY: 1.1, clad: true, cT: 0.44,
    pillars: [-0.35], doors: [0.55, -0.35, -1.25], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], roofSlot: -0.2, rearSlot: [0, 1.34, -1.55], spoiler: true, spoilerMat: M.gloss, ducktail: true, lampY: 0.8, tailLampY: 1.08, tailBar: true,
    detail: function (c) {
      c.F(1.3, 0.06, 0, 0.85, M.gloss); c.F(1.4, 0.18, 0, 0.42, M.dark); c.F(1.0, 0.04, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.34, 0.1, s * 0.68, 0.8, M.head); c.F(0.36, 0.025, s * 0.68, 0.875, M.drl, 0.06); c.F(0.03, 0.1, s * 0.86, 0.8, M.drl, 0.06);
        c.Sd(0.62, 0.045, s, c.rTip + 0.42, 0.98, M.tail, -0.38);
        c.Sd(1.9, 0.03, s, 0.05, c.gc + 0.2, M.metal);
      });
      c.Rr(1.78, 0.045, 0, 1.1, M.tail); c.Rr(1.3, 0.035, 0, 0.52, M.chrome); c.Rr(1.5, 0.2, 0, 0.38, M.dark);
    } });
  /* 아이고닉 6: streamliner. One curve from nose to tail, pixel lamps in a low nose, glass roof, pixel bar across a boat tail under a deck wing with its own row of pixels */
  mkCar('ioniq6', { keepF: true, mat: M.orchid, plate: M.plateEV, gc: 0.14, fo: 0.9, r: 0.355, nose: 0.3, noseY: 0.7, hoodY: 0.92, cowlF: 1.2, roofF1: 0.15, roofF2: -0.7, roofY2: 1.44, rearBaseF: -2.1, deckY: 1.04, tailIn: 0.14, tailY: 0.96, cT: 0.46,
    doors: [0.5, -0.38, -1.2], wheel: RIM_AERO, slots: ['front', 'roof'], roofSlot: -0.25, glassRoof: [0.05, -0.6], ducktail: true, lampY: 0.6, tailLampY: 0.92, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.5, 0.16, 0, 0.36, M.dark); c.Rr(1.62, 0.1, 0, 0.92, M.gloss); c.Rr(1.4, 0.2, 0, 0.38, M.dark);
      for (i = -3; i <= 3; i++) c.F(0.05, 0.05, i * 0.17, 0.36, M.drl, 0.07);
      for (i = 0; i < 14; i++) c.Rr(0.07, 0.05, -0.748 + i * 0.115, 0.92, M.tail, 0.07);
      both(function (s) {
        for (i = 0; i < 3; i++) { c.F(0.075, 0.075, s * (0.58 + i * 0.105), 0.6, M.head, 0.06); c.Rr(0.045, 0.045, s * 0.72, 0.3 + i * 0.07, M.tail, 0.07); }
        c.box(0.05, 0.1, 0.1, M.gloss, s * 0.6, 1.1, -2.2);
      });
      c.box(c.W * 0.8, 0.035, 0.24, M.gloss, 0, 1.16, -2.22);
      for (i = -5; i <= 5; i++) c.box(0.06, 0.02, 0.02, M.tail, i * 0.1, 1.16, -2.345);
    } });
  /* 모델 쓰리고: smooth grille-less nose with slim lamps, black glass roof, C-shaped tail lamps set into the boot lid */
  mkCar('model3', { mat: M.carWhite, plate: M.plateEV, gc: 0.14, fo: 0.84, r: 0.345, nose: 0.28, noseY: 0.72, hoodY: 0.93, cowlF: 1.1, roofF1: 0.2, roofF2: -0.75, roofY2: 1.4, rearBaseF: -1.9, deckY: 1.06, tailIn: 0.1, tailY: 1.0, cT: 0.44,
    doors: [0.5, -0.36, -1.15], wheel: RIM_AERO, slots: ['front', 'roof', 'rear'], roofSlot: -0.25, rearSlot: [0, 1.06, -2.1], glassRoof: [0.12, -0.68], ducktail: true, lampY: 0.65, tailLampY: 0.96,
    detail: function (c) {
      c.F(1.2, 0.12, 0, 0.34, M.dark); c.Rr(1.3, 0.16, 0, 0.36, M.dark);
      both(function (s) {
        c.F(0.4, 0.075, s * 0.62, 0.65, M.head); c.F(0.34, 0.018, s * 0.64, 0.69, M.drl, 0.07);
        c.Rr(0.4, 0.035, s * 0.62, 1.0, M.tail, 0.06); c.Rr(0.4, 0.035, s * 0.62, 0.9, M.tail, 0.06); c.Rr(0.035, 0.135, s * 0.805, 0.95, M.tail, 0.06);
        c.Sd(0.16, 0.03, s, -0.2, 0.86, M.gloss); c.Sd(0.16, 0.03, s, -0.98, 0.88, M.gloss);
      });
    } });
  /* 스포츠지: compact SUV. Black panel across the whole face with boomerang running lamps either side of the grille, blade tail lamps joined by a thin bar */
  mkCar('sportage', { mat: M.jungle, gc: 0.19, fo: 0.9, r: 0.355, nose: 0.1, noseY: 0.98, hoodY: 1.08, cowlF: 1.25, roofF1: 0.5, roofF2: -1.85, roofY2: 1.6, rearBaseF: -2.2, deckY: 1.16, tailIn: 0.06, tailY: 1.1, clad: true, cT: 0.34, tumble: 0.26,
    pillars: [-0.3, -1.25], doors: [0.5, -0.32, -1.25], wheel: RIM_ALLOY, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.62, -1.45], rails: [0.35, -1.7], railMat: M.metal, spoiler: true, lampY: 0.84, tailLampY: 1.04, tailBar: true,
    detail: function (c) {
      c.F(1.62, 0.36, 0, 0.8, M.gloss); c.F(1.3, 0.14, 0, 0.4, M.dark); c.F(1.0, 0.06, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.035, 0.34, s * 0.58, 0.81, M.drl, 0.07); c.F(0.24, 0.035, s * 0.69, 0.965, M.drl, 0.07); c.F(0.14, 0.035, s * 0.64, 0.655, M.drl, 0.07); c.F(0.14, 0.2, s * 0.8, 0.8, M.head, 0.06);
        c.Rr(0.3, 0.1, s * 0.72, 1.0, M.tail); c.Gl(0.14, 0.26, s, -1.25, 1.36, M.chrome);
      });
      c.Rr(1.6, 0.03, 0, 1.08, M.tail); c.Rr(1.6, 0.24, 0, 0.44, M.dark); c.Rr(0.9, 0.06, 0, 0.31, M.metal);
    } });
  /* 투싼타: compact SUV. Grille whose outer cells light up as wing-shaped running lamps, creased flanks, tail bar with two fang lamps hanging from each end */
  mkCar('tucson', { mat: M.teal, gc: 0.19, fo: 0.91, r: 0.355, nose: 0.1, noseY: 1.0, hoodY: 1.1, cowlF: 1.24, roofF1: 0.5, roofF2: -1.8, roofY2: 1.58, rearBaseF: -2.18, deckY: 1.17, tailIn: 0.07, tailY: 1.1, clad: true, cT: 0.36, tumble: 0.26,
    pillars: [-0.3, -1.22], doors: [0.5, -0.32, -1.22], wheel: RIM_DARK, slots: ['front', 'roof', 'rear'], roofSlot: -0.3, rearSlot: [0, 1.6, -1.42], rails: [0.35, -1.65], railMat: M.metal, spoiler: true, lampY: 0.84, tailLampY: 1.06, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.56, 0.36, 0, 0.82, M.dark); c.F(1.2, 0.12, 0, 0.42, M.dark); c.F(1.0, 0.07, 0, 0.31, M.metal);
      both(function (s) {
        for (i = 0; i < 4; i++) c.F(0.1, 0.075, s * (0.4 + i * 0.12), 0.92 - i * 0.012, M.drl, 0.07);
        for (i = 0; i < 3; i++) c.F(0.1, 0.075, s * (0.46 + i * 0.12), 0.82, M.drl, 0.07);
        c.F(0.16, 0.13, s * 0.82, 0.64, M.head, 0.06);
        c.Rr(0.05, 0.2, s * 0.6, 0.99, M.tail, 0.07); c.Rr(0.05, 0.2, s * 0.74, 0.99, M.tail, 0.07);
        c.Sd(1.5, 0.02, s, -0.2, 0.86, M.gloss, 0.1);
      });
      c.Rr(1.62, 0.035, 0, 1.1, M.tail); c.Rr(1.6, 0.26, 0, 0.44, M.dark); c.Rr(1.0, 0.07, 0, 0.32, M.metal);
    } });
  /* 지브이칠공: sporty luxury SUV. Crest grille and two-line lamps on a long bonnet, arched chrome window line, roof falling to a short tail, two-line tail lamps, oval exhausts */
  mkCar('gv70', { noPipe: true, mat: M.copper, gc: 0.19, fo: 0.82, r: 0.38, nose: 0.1, noseY: 0.98, hoodY: 1.1, cowlF: 0.95, roofF1: 0.2, roofF2: -1.35, roofY2: 1.5, rearBaseF: -2.1, deckY: 1.18, tailIn: 0.12, tailY: 1.1, cT: 0.46,
    pillars: [-0.45], doors: [0.38, -0.45, -1.3], wheel: RIM_ALLOY, slots: ['front', 'roof', 'side'], roofSlot: -0.45, spoiler: true, lampY: 0.9, tailLampY: 1.02,
    detail: function (c) {
      c.F(0.92, 0.34, 0, 0.82, M.dark); c.F(0.96, 0.024, 0, 1.0, M.chrome, 0.06);
      both(function (s) {
        c.F(0.52, 0.024, s * 0.24, 0.58, M.chrome, 0.07, { rot: s * 0.5 });
        c.F(0.024, 0.3, s * 0.47, 0.83, M.chrome, 0.07);
        c.F(0.4, 0.022, s * 0.72, 0.94, M.drl, 0.06); c.F(0.4, 0.022, s * 0.72, 0.87, M.drl, 0.06);
        c.Sd(0.3, 0.018, s, c.ff - 0.62, 0.93, M.drl); c.Sd(0.3, 0.018, s, c.ff - 0.62, 0.87, M.drl);
        c.Rr(0.56, 0.026, s * 0.6, 1.06, M.tail, 0.06); c.Rr(0.56, 0.026, s * 0.6, 0.98, M.tail, 0.06);
        c.Rr(0.22, 0.1, s * 0.56, 0.36, M.chrome, 0.06);
        c.Gl(2.5, 0.02, s, -0.55, c.beltY(-0.5) + 0.02, M.chrome);
        c.Gl(0.62, 0.02, s, -1.78, 1.33, M.chrome, -0.46);
      });
      c.F(1.4, 0.15, 0, 0.4, M.dark); c.Rr(1.5, 0.2, 0, 0.42, M.dark);
    } });
  /* 카니발레: large minivan. Wide patterned grille running into the lamps, sliding-door rails, full-width tail lamp; roof box and a rolled awning for car camping */
  mkCar('carni', { mat: M.graphite, gc: 0.17, fo: 0.94, r: 0.37, nose: 0.1, noseY: 1.0, hoodY: 1.12, cowlF: 1.55, roofF1: 0.8, roofF2: -2.3, roofY2: 1.75, rearBaseF: -2.5, deckY: 1.15, tailIn: 0.05, tailY: 1.12, clad: true, cT: 0.2, tumble: 0.26,
    pillars: [-0.2, -1.42], doors: [0.75, -0.25, -1.5], wheel: RIM_DARK, slots: ['front', 'roof', 'side'], roofSlot: 0.35, rails: [0.5, -2.1], railMat: M.metal, spoiler: true, lampY: 0.86, tailLampY: 1.05, tailBar: true,
    detail: function (c) {
      var i;
      c.F(1.74, 0.28, 0, 0.84, M.gloss); c.F(1.4, 0.16, 0, 0.42, M.dark); c.F(1.1, 0.07, 0, 0.3, M.metal);
      for (i = -5; i <= 5; i++) { c.F(0.05, 0.05, i * 0.105, 0.88, M.chrome, 0.07); c.F(0.05, 0.05, i * 0.105 + 0.05, 0.79, M.chrome, 0.07); }
      both(function (s) {
        c.F(0.24, 0.12, s * 0.8, 0.87, M.head, 0.07); c.F(0.3, 0.03, s * 0.78, 0.965, M.drl, 0.07);
        c.Rr(0.09, 0.3, s * 0.9, 1.0, M.tail);
        c.Gl(0.2, 0.36, s, -1.42, 1.46, M.chrome);
        c.Sd(1.2, 0.03, s, -1.7, 1.1, M.gloss);
      });
      c.Rr(1.8, 0.05, 0, 1.05, M.tail); c.Rr(1.5, 0.025, 0, 0.98, M.chrome); c.Rr(1.6, 0.2, 0, 0.42, M.dark);
      [-0.35, -1.85].forEach(function (f) { c.box(c.Wg - 0.1, 0.04, 0.07, M.metal, 0, c.roofY(f) + 0.09, f); });
      c.k.ball(0.46, 0.17, 0.98, M.gloss, 0, c.roofY(-1.1) + 0.27, -1.1, { pow: 0.45, nu: 20, nv: 9 });
      
      c.k.rod(0.075, 0.075, 2.3, 10, M.carWhite, c.g1 + 0.05, c.roofY(-0.9) + 0.03, -0.9, 'z');
    } });

  /* ---- v14: kei cars ---- */
  /* 모닝콜: low kei hatch. Slim grille between vertical running lamps at the corners, big lower intake, full-width tail lamp with vertical ends */
  mkCar('morning', { mat: M.advGreen, gc: 0.15, fo: 0.7, r: 0.28, nose: 0.14, noseY: 0.78, hoodY: 0.92, cowlF: 1.0, roofF1: 0.42, roofF2: -1.3, roofY2: 1.44, rearBaseF: -1.62, deckY: 1.02, tailIn: 0.05, tailY: 0.98, cT: 0.2, tumble: 0.18,
    pillars: [-0.15], doors: [0.25, -0.62], wheel: RIM_ALLOY, slots: ['front', 'roof'], spoiler: true, lampY: 0.72, tailLampY: 0.95, tailBar: true,
    detail: function (c) {
      c.F(0.9, 0.07, 0, 0.8, M.gloss); c.F(1.1, 0.22, 0, 0.42, M.dark); c.F(0.7, 0.04, 0, 0.29, M.metal);
      both(function (s) {
        c.F(0.035, 0.24, s * 0.7, 0.72, M.drl, 0.06); c.F(0.14, 0.14, s * 0.58, 0.74, M.head);
        c.Rr(0.04, 0.22, s * 0.68, 0.87, M.tail, 0.06);
      });
      c.Rr(1.3, 0.035, 0, 0.95, M.tail); c.Rr(1.1, 0.16, 0, 0.36, M.dark);
    } });
  /* 스파클: low kei hatch with a sloping nose. Two-part grille split by a chrome bar, swept-back lamps, rear door handles hidden in the pillar, tall tail lamps */
  mkCar('spark', { mat: M.carib, gc: 0.15, fo: 0.69, r: 0.28, nose: 0.2, noseY: 0.74, hoodY: 0.9, cowlF: 0.98, roofF1: 0.38, roofF2: -1.25, roofY2: 1.43, rearBaseF: -1.6, deckY: 1.04, tailIn: 0.06, tailY: 1.0, cT: 0.26, tumble: 0.2,
    pillars: [-0.15], doors: [0.25, -0.6], wheel: RIM_ALLOY, slots: ['front', 'roof'], spoiler: true, lampY: 0.74, tailLampY: 0.96,
    detail: function (c) {
      c.F(0.8, 0.08, 0, 0.7, M.dark); c.F(0.84, 0.02, 0, 0.64, M.chrome, 0.06); c.F(1.0, 0.22, 0, 0.44, M.dark); c.F(0.16, 0.05, 0, 0.64, M.polYellow, 0.07);
      both(function (s) {
        c.F(0.3, 0.1, s * 0.56, 0.76, M.head); c.F(0.2, 0.025, s * 0.58, 0.69, M.drl, 0.06); c.F(0.08, 0.08, s * 0.62, 0.42, M.drl, 0.06);
        c.Rr(0.18, 0.24, s * 0.62, 0.96, M.tail);
        c.Gl(0.14, 0.1, s, -1.02, 1.2, M.gloss);
      });
      c.Rr(1.0, 0.14, 0, 0.36, M.dark);
    } });
  /* 캐스터 터보: upright kei SUV. Round lamps and two round intakes set into a wide grille, separate turn lamps above, roof rails, round tail lamps */
  mkCar('caspert', { mat: M.butter, gc: 0.17, fo: 0.64, r: 0.29, nose: 0.1, noseY: 0.92, hoodY: 1.02, cowlF: 1.05, roofF1: 0.48, roofF2: -1.42, roofY2: 1.55, rearBaseF: -1.62, deckY: 1.05, tailIn: 0.05, tailY: 1.02, clad: true, cT: 0.22, tumble: 0.16,
    pillars: [-0.1], doors: [0.2, -0.62], wheel: RIM_ALLOY, slots: ['front', 'roof'], rails: [0.25, -1.25], lampY: 0.64, tailLampY: 0.72,
    detail: function (c) {
      var i;
      c.F(1.24, 0.3, 0, 0.62, M.dark); c.F(1.0, 0.12, 0, 0.36, M.dark); c.F(0.7, 0.05, 0, 0.28, M.metal);
      both(function (s) {
        c.ring(s * 0.46, 0.64);
        c.F(0.12, 0.12, s * 0.2, 0.6, M.chrome, 0.07, { r: 1 }); c.F(0.095, 0.095, s * 0.2, 0.6, M.gloss, 0.08, { r: 1 });
        c.F(0.26, 0.045, s * 0.44, 0.9, M.amber, 0.06);
        c.ring(s * 0.5, 0.72, true);
        for (i = 0; i < 3; i++) c.Rr(0.05, 0.05, s * (0.34 + i * 0.075), 0.98, M.tail, 0.06);
      });
      c.Rr(1.1, 0.18, 0, 0.4, M.dark);
    } });
  /* 레이저 EV: the kei box with a closed nose. Charge door in the middle of the nose, aero wheels, blue plate */
  mkCar('rayev', { mat: M.smokeBlue, plate: M.plateEV, gc: 0.16, fo: 0.62, r: 0.277, nose: 0.08, noseY: 0.95, hoodY: 1.05, cowlF: 1.25, roofF1: 0.72, roofF2: -1.62, roofY2: 1.69, rearBaseF: -1.74, deckY: 1.05, tailIn: 0.03, tailY: 1.05, tumble: 0.14, cT: 0.16,
    pillars: [0.15, -0.85], doors: [0.2, -0.82], wheel: RIM_AERO, slots: ['front', 'roof'], lampY: 0.78, tailLampY: 1.0,
    detail: function (c) {
      c.F(1.02, 0.1, 0, 0.8, M.gloss); c.F(0.3, 0.2, 0, 0.6, M.gloss, 0.04); c.F(0.24, 0.14, 0, 0.6, c.B, 0.06); c.F(0.9, 0.1, 0, 0.38, M.dark); c.F(0.8, 0.05, 0, 0.3, M.metal);
      both(function (s) {
        c.F(0.13, 0.4, s * 0.66, 0.76, M.head); c.F(0.22, 0.04, s * 0.5, 0.95, M.drl);
        c.Rr(0.09, 0.5, s * 0.7, 1.0, M.tail); c.Rr(0.17, 0.05, s * 0.62, 1.22, M.tail); c.Rr(0.17, 0.05, s * 0.62, 0.78, M.tail);
      });
      c.Rr(1.2, 0.045, 0, 0.88, M.gloss); c.Rr(1.3, 0.14, 0, 0.36, M.dark); c.Rr(0.4, 0.03, 0, 0.62, M.plateEV, 0.06);
      c.Sd(1.0, 0.03, 1, -1.15, 1.0, M.gloss);
    } });

  /* ---------- trucks, buses and vans with a box body: a pod is a rounded box whose width, front and back are given at a few heights ----------
     o.rows: [height, half width, front, back] from the sill up; o.side: stations along the flank; o.arch: [forward, radius, axle height] openings;
     o.fin(part, row, forward) names the finish: part f front, c front corner, s flank, d rear corner, r back, t roof. Gives back the surfaces trim is laid on */
  function podIn(k, o) {
    var R = o.rows, nr = R.length, cf = o.cf || 0.14, cr = o.cr || 0.08, bow = o.bow || 0.03, st = [], sd, A = [0.985, 0.87, 0.64, 0.34, 0, -0.34, -0.64, -0.87, -0.985], m = k.mark(), top = R[nr - 1], tt = R.map(function (r) { return [r[0], r[1]]; }), tf = R.map(function (r) { return [r[0], r[2]]; }), tb = R.map(function (r) { return [r[0], r[3]]; });
    [0, 0.5, 1].forEach(function (u) { st.push(['f', u]); }); [0.25, 0.5, 0.75, 1].forEach(function (u) { st.push(['c', u]); });
    sd = o.side.map(function (f) { return ['s', f]; });
    (o.arch || []).forEach(function (a) {
      sd = sd.filter(function (q) { return q[2] || Math.abs(q[1] - a[0]) > a[1] + 0.02; }); sd.push(['s', a[0] + a[1]], ['s', a[0] - a[1]]);
      A.forEach(function (c) { sd.push(['s', a[0] + a[1] * c, a[2] + a[1] * Math.sqrt(1 - c * c)]); });
    });
    sd.sort(function (a, b) { return b[1] - a[1]; }); st = st.concat(sd); [1, 0.66, 0.33].forEach(function (u) { st.push(['d', u]); }); [1, 0.5, 0].forEach(function (u) { st.push(['r', u]); });
    var n = st.length, pts = st.map(function (q) {
      var ys = R.map(function (r) { return r[0]; }), i, mi, ya = q[2], col;
      if (ya) { mi = 0; while (mi < nr - 1 && ys[mi] < ya + 0.04) mi++; for (i = 0; i < mi; i++) ys[i] = ya + (R[mi][0] - ya) * i / mi; }
      col = ys.map(function (y) {
        var hw = lin(tt, y), ff = lin(tf, y), fb = lin(tb, y), u = q[1], t = u * 1.5708;
        if (q[0] === 'f') return [u * (hw - cf), y, ff - bow * u * u]; if (q[0] === 'c') return [hw - cf + cf * Math.sin(t), y, ff - bow - cf * (1 - Math.cos(t))];
        if (q[0] === 'd') return [hw - cr + cr * Math.sin(t), y, fb + cr * (1 - Math.cos(t))]; if (q[0] === 'r') return [u * (hw - cr), y, fb];
        return [hw, y, clamp(u, fb + cr + 0.004, ff - bow - cf - 0.004)];
      });
      return col;
    }), eA = pts[6][nr - 1][2], eB = pts[n - 6][nr - 1][2], L0 = (top[2] - top[3]) * 0.12;
    if (!o.open) pts.forEach(function (col, i) {
      var e = col[nr - 1], sp = i < 7 ? top[2] - 0.03 - L0 * i / 6 : (i > n - 7 ? top[3] + 0.03 + L0 * (n - 1 - i) / 6 : lerp(top[2] - 0.03 - L0, top[3] + 0.03 + L0, clamp((eA - e[2]) / (eA - eB || 1), 0, 1)));
      [0.45, 1].forEach(function (u) { var x = e[0] * (1 - u), v = x / top[1]; col.push([x, top[0] + (o.crown || 0.03) * (1 - v * v), lerp(e[2], sp, u)]); });
    });
    var g0 = o.gl || [0, 1];
    k.grid(n, nr + (o.open ? 0 : 2), function (i, j) { return pts[i][j]; }, function (i, j) { return o.fin(j >= nr - 1 ? 't' : st[i][0] === 'f' && st[i + 1][0] === 'c' ? 'f' : st[i][0], j, (pts[i][Math.min(j, nr - 1)][2] + pts[i + 1][Math.min(j, nr - 1)][2]) / 2); },
      { c: [0, (R[0][0] + top[0]) / 2, (top[2] + top[3]) / 2], mid: true, sh: function (i, j, f) { return f === VF.glass ? 2.2 - 1.5 * clamp((pts[i][j][1] - g0[0]) / (g0[1] - g0[0]), 0, 1) : 1; } });
    (o.arch || []).forEach(function (a) {
      var ring = [[1, o.rows[0][0]]].concat(A.map(function (c) { return [c, a[2] + a[1] * Math.sqrt(1 - c * c)]; }), [[-1, o.rows[0][0]]]);
      k.grid(ring.length, 4, function (i, j) { var q = ring[i], s = [1.0, 0.985, 0.96, 0.93][j]; return [lin(tt, q[1]) - [0, 0.02, 0.05, 0.4][j], q[1] > a[2] ? a[2] + (q[1] - a[2]) * s : q[1], a[0] + a[1] * q[0] * s]; }, function (i, j) { return j < 1 ? (o.lip || VF.paint) : VF.under; }, { c: [top[1], 9, a[0]] });
      if (o.lip) k.grid(ring.length, 3, function (i, j) { var q = ring[i], e = [0, 0.03, 0.055][j], d = Math.max(0, (q[1] - a[2]) / a[1]); return [lin(tt, q[1]) + [0.004, 0.02, -0.004][j], q[1] + e * d, a[0] + a[1] * q[0] + e * q[0]]; }, o.lip, { dir: [1, 0, 0] });
    });
    k.mirror(m);
    function end(front) { return surfOf(function (a, y) {
      var s = a < 0 ? -1 : 1, hw = lin(tt, y), c = front ? cf : cr, F = lin(front ? tf : tb, y), dr = front ? 1 : -1, b = front ? bow : 0, A0 = hw - c, t; a = Math.abs(a);
      if (a < A0) return [s * a, y, F - dr * b * a * a / (A0 * A0)]; t = (a - A0) / c; if (t < 1.5708) return [s * (A0 + c * Math.sin(t)), y, F - dr * (b + c * (1 - Math.cos(t)))]; return [s * hw, y, F - dr * (b + c + a - A0 - c * 1.5708)];
    }, front ? -1 : 1); }
    var fr = end(true); return { F: fr, Fm: function (a, y) { return fr(-a, y); }, R: end(false), S: function (s) { return surfOf(function (f, y) { return [s * lin(tt, y), y, f]; }, s); } };
  }
  /* a big side mirror on a bracket, as trucks and buses carry */
  function truckMirror(k, x, y, f, h) { k.ball(0.06, h / 2, 0.09, VF.blk, x, y, f, { nu: 10, nv: 7, pow: 0.5 }); k.plate(flatS(x, y, f - 0.085, -1), 0, 0, 0.09, h * 0.8, VF.mir, 0.005, { r: 0.02, seg: 0.4 }); k.box(0.2, 0.03, 0.03, VF.blk, x - (x > 0 ? 0.1 : -0.1), y + h * 0.36, f + 0.03, { b: 0.01 }); }
  function wedge(k, a, b, mat, c) { k.grid(2, 2, function (i, j) { return i ? [0, b[j * 3 + 1], b[j * 3 + 2]] : a.slice(j * 3, j * 3 + 3); }, mat, { c: c, mid: true }); }   /* half of a flat sheet: its outer edge a (upper point, lower point) and its middle b */
  function newCar(key, hex, gc) { var skin = skinMat(hex), k = new Kit(function (x, y, z, nx, ny) { return clamp(0.42 + (y - gc) * 0.9, 0.35, 1) * (ny < -0.2 ? 1 + ny * 0.5 : 1); }); CARS[key].skin = skin; return { g: new T.Group(), w: [], k: k, skin: skin, low: { h: 0 } }; }
  function doneCar(key, q, lights) { q.g.add(q.k.mesh(q.skin)); finishCar(key, q.g, q.w, lights); }

  (function () { /* 사이다트럭: unpainted stainless wedge, all flat sheets. Apex over the front seats, full-width light bars front and rear, trapezoid black arches, one large wiper, tonneau cover */
    var q = newCar('cyber', 0xa9b2bc, 0.42), k = q.k, ST = vfin(0xa7b0ba, 0.36, 0.62, 0.8), C0 = [0, 0.9, 0], m, W = 1.0, ra = 0.55, wy = 0.44, i;
    /* half the car: rows of points along each fold line, forward to back */
    function top(f) { return lin([[-2.83, 1.42], [0.5, 1.79], [2.66, 1.1]], f); }
    var gR = [2.62, 2.2, 1.6, 1.0, 0.5, 0, -0.8, -1.6, -2.4, -2.78];
    m = k.mark();
    /* roof sheet: windscreen, glass roof, tonneau */
    k.grid(2, 2, function (i, j) { return [j ? 0 : lerp(0.94, 0.8, i), lerp(1.12, 1.79, i), lerp(2.62, 0.5, i)]; }, VF.glass, { dir: [0, 1, 0], mid: true, sh: function (i) { return i ? 0.8 : 2.2; } });
    k.grid(2, 2, function (i, j) { return [j ? 0 : lerp(0.8, 0.84, i), lerp(1.79, 1.655, i), lerp(0.5, -0.72, i)]; }, VF.glass, { dir: [0, 1, 0], mid: true });
    k.grid(2, 2, function (i, j) { return [j ? 0 : lerp(0.84, 0.92, i), lerp(1.655, 1.42, i), lerp(-0.72, -2.83, i)]; }, VF.blk, { dir: [0, 1, 0], mid: true });
    /* upper flank leaning in to the roof edge */
    k.grid(gR.length, 2, function (i, j) { var f = gR[i]; return j ? [lin([[-2.83, 0.92], [-0.72, 0.84], [0.5, 0.8], [2.62, 0.94]], f), top(f), f] : [W, lin([[-2.83, 1.16], [2.66, 1.04]], f), f + (f > 2.5 ? 0.06 : 0)]; }, ST, { dir: [1, 0.3, 0] });
    k.grid(6, 2, function (i, j) { var f = [1.86, 1.3, 0.5, -0.1, -0.7, -1.05][i], y0 = lin([[-2.83, 1.16], [2.66, 1.04]], f), t = j ? [0.2, 0.8, 0.86, 0.86, 0.84, 0.72][i] : 0.12, xt = lin([[-2.83, 0.92], [-0.72, 0.84], [0.5, 0.8], [2.62, 0.94]], f); return [lerp(W, xt, t) + 0.004, lerp(y0, top(f), t), f]; }, VF.glass, { dir: [1, 0.3, 0], sh: function (i, j) { return j ? 0.8 : 2; } });
    /* lower flank with trapezoid openings */
    var AR = [[1, 0], [0.98, 0.15], [0.66, 0.92], [0.55, 1], [-0.55, 1], [-0.66, 0.92], [-0.98, 0.15], [-1, 0]], low = [[2.74, 0.5]], ring;
    [1.835, -1.8].forEach(function (fw) { low.push([fw + ra + 0.02, 0.42]); AR.forEach(function (a) { low.push([fw + ra * a[0], wy - 0.02 + (ra - 0.02) * a[1]]); }); low.push([fw - ra - 0.02, 0.42]); }); low.push([-2.8, 0.5]);
    k.grid(low.length, 3, function (i, j) { var f = low[i][0], y1 = lin([[-2.83, 1.16], [2.66, 1.04]], f); return [j === 2 ? W : (j ? W - 0.012 : W - 0.05), j === 2 ? y1 : lerp(low[i][1], y1, j ? 0.35 : 0), f]; }, ST, { dir: [1, 0, 0] });
    [1.835, -1.8].forEach(function (fw) {
      k.grid(8, 4, function (i, j) { var a = AR[i], e = [1, 1.02, 1.17, 1.2][j]; return [W + [-0.04, 0.03, 0.03, -0.02][j], Math.max(0.4, wy - 0.02 + (ra - 0.02) * a[1] * e), fw + ra * a[0] * e]; }, VF.blk, { dir: [1, 0, 0] });
      k.grid(8, 2, function (i, j) { var a = AR[i]; return [j ? W - 0.42 : W - 0.03, wy - 0.02 + (ra - 0.02) * a[1], fw + ra * a[0]]; }, VF.under, { c: [W, 9, fw] });
      k.seam(sideS(1, W - 0.002), [[fw - (fw > 0 ? 0.62 : -0.62), 0.5], [fw - (fw > 0 ? 0.7 : -0.7), 1.08]], 0.012, VF.under, 0.007);
    });
    k.seam(sideS(1, W - 0.002), [[0.12, 0.5], [0.12, 1.09]], 0.012, VF.under, 0.007);
    /* nose and tail sheets */
    [[[W, 1.04, 2.72, W - 0.03, 0.5, 2.7], [0, 1.04, 2.83, 0, 0.5, 2.8], ST], [[0.94, 1.12, 2.62, W, 1.04, 2.72], [0, 1.12, 2.7, 0, 1.04, 2.83], VF.gloss], [[0.92, 1.42, -2.83, W, 1.16, -2.84], [0, 1.42, -2.83, 0, 1.16, -2.86], VF.gloss], [[W, 1.16, -2.84, W - 0.04, 0.5, -2.8], [0, 1.16, -2.86, 0, 0.5, -2.82], ST]].forEach(function (e) { wedge(k, e[0], e[1], e[2], C0); });
    k.mirror(m);
    k.box(1.94, 0.24, 0.16, VF.blk, 0, 0.56, 2.76, { b: 0.05 }); k.box(1.94, 0.26, 0.16, VF.blk, 0, 0.58, -2.8, { b: 0.05 });
    k.box(1.86, 0.035, 0.05, M.drl, 0, 1.085, 2.7, { b: 0.012, sky: 1 }); k.box(1.86, 0.05, 0.04, M.tail, 0, 1.33, -2.85, { b: 0.012, sky: 1 });
    k.box(1.4, 0.4, 5.0, VF.under, 0, 0.58, 0); k.seam(surfOf(function (x, t) { return [x, lerp(1.12, 1.79, t), lerp(2.62, 0.5, t)]; }, -1), [[-0.72, 0.12], [-0.5, 0.86]], 0.035, VF.blk, 0.016);
    plateOn(k, flatS(0, 0.8, -2.85, -1), 0, 0, true, 0.01); plateOn(k, flatS(0, 0.6, 2.85, 1), 0, 0, true, 0.004);
    both(function (s) { k.ball(0.11, 0.07, 0.06, VF.gloss, s * 1.1, 1.3, 1.45, { nu: 10, nv: 7, pow: 0.6 }); k.plate(flatS(s * 1.1, 1.3, 1.395, -1), 0, 0, 0.17, 0.1, VF.mir, 0.004, { r: 0.03 }); k.box(0.24, 0.05, 0.05, M.head, s * 0.72, 0.74, 2.79, { b: 0.012, sky: 1 }); k.box(0.14, 0.05, 0.03, VF.lens, s * 0.8, 0.62, -2.88, { b: 0.01 }); });
    axle(q.g, q.w, q.skin, 0.44, 0.3, 0.86, 1.835, RIM_DARK); axle(q.g, q.w, q.skin, 0.44, 0.3, 0.86, -1.8, RIM_DARK);
    CARS.cyber.anchors = { front: [0, 0.62, 2.92], side: [1.1, 1.0, 0.25] };
    doneCar('cyber', q, { head: [[-0.8, 1.08, 2.76], [0.8, 1.08, 2.76]], tail: [[-0.75, 1.33, -2.86, 1.3], [0.75, 1.33, -2.86, 1.3], [0, 1.33, -2.86, 1.3]] });
  })();
  /* the cab of a cab-over truck: flat face, big windscreen, a step under each door. x half width, f0 back, f1 face, y sill and roof, yb the foot of the glass */
  function truckCab(k, x, f0, f1, y0, yb, y1, wheel, sideGlass, band) {
    var gt = y1 - (y1 - yb) * 0.2, h = y1 - y0;
    var P = { gl: [yb, gt], cf: 0.2, cr: 0.05, bow: 0.06, side: [f1 - 0.36].concat(sideGlass.reduce(function (a, g) { return a.concat(g); }, []), [f0 + 0.05]), arch: wheel ? [wheel] : [], lip: VF.blk, crown: 0.05,
      rows: [[y0, x - 0.05, f1 - 0.06, f0], [y0 + 0.05, x - 0.012, f1 - 0.01, f0], [y0 + h * 0.3, x, f1, f0], [yb - 0.09, x, f1 - 0.015, f0], [yb, x - 0.015, f1 - 0.045, f0], [lerp(yb, gt, 0.5), x - 0.035, lerp(f1 - 0.045, f1 - 0.23, 0.46), f0], [gt, x - 0.065, f1 - 0.23, f0], [y1 - 0.1, x - 0.08, f1 - 0.28, f0], [y1 - 0.03, x - 0.11, f1 - 0.33, f0 + 0.02], [y1, x - 0.19, f1 - 0.43, f0 + 0.05]],
      fin: function (p, j, f) { if (band && (j === 2) && p !== 't') return band; if (j === 4 || j === 5) { if (p === 'f') return VF.glass; if (p === 'c') return VF.gloss; if (p === 's') return sideGlass.some(function (g) { return f < g[0] && f > g[1]; }) ? VF.glass : VF.paint; } return j === 0 ? VF.blk : VF.paint; } };
    return podIn(k, P);
  }
  (function () { /* 포터블: cab-over one-ton truck. Rounded lamps in black bezels, small grille, super-cab quarter window, drop-side bed, small twin rear wheels */
    var q = newCar('porter', 0x2f63a8, 0.4), k = q.k, S, F, i;
    S = truckCab(k, 0.87, 0.56, 2.56, 0.42, 1.24, 1.95, [1.75, 0.42, 0.327], [[2.2, 1.14], [0.98, 0.68]]); F = onFace(k, S.F, true, 0.2, q.low);
    F(0.62, 0.1, 0, 0.84, M.gloss); k.box(1.7, 0.2, 0.14, VF.blk, 0, 0.5, 2.53, { b: 0.05 }); plateOn(k, S.Fm, 0, 0.68, false, 0.012);
    k.seam(S.F, [[-0.66, 1.3], [-0.05, 1.33]], 0.022, VF.blk, 0.02); k.seam(S.F, [[0.02, 1.3], [0.62, 1.33]], 0.022, VF.blk, 0.02);
    k.box(1.05, 0.26, 4.7, VF.blk, 0, 0.6, -0.1, { b: 0.03 });
    /* drop-side bed: ribbed boards between steel posts */
    k.box(1.72, 0.09, 3.06, VF.paint, 0, 0.86, -0.98, { b: 0.02 }); k.box(1.6, 0.012, 2.94, VF.blk, 0, 0.911, -0.98, { b: 0.003 }); k.box(1.72, 0.4, 0.055, VF.paint, 0, 1.1, -2.49, { b: 0.018 });
    k.box(1.66, 0.7, 0.05, VF.gloss, 0, 1.45, 0.5, { b: 0.015 }); for (i = 0; i < 4; i++) k.box(1.5, 0.03, 0.03, VF.silver, 0, 1.24 + i * 0.16, 0.46, { b: 0.01 });
    for (i = 0; i < 2; i++) k.box(1.6, 0.03, 0.03, VF.paint, 0, 1.0 + i * 0.16, -2.525, { b: 0.012, sh: 0.72 });
    k.box(1.5, 0.1, 0.05, VF.blk, 0, 0.72, -2.46, { b: 0.015 }); plateOn(k, flatS(0, 0.72, -2.49, -1), 0, 0, false, 0.006);
    both(function (s) {
      F(0.36, 0.24, s * 0.6, 0.84, M.gloss); F(0.28, 0.17, s * 0.6, 0.84, M.head, 0.07); F(0.07, 0.17, s * 0.79, 0.84, M.amber, 0.07);
      truckMirror(k, s * 1.06, 1.42, 2.22, 0.34);
      k.box(0.05, 0.4, 3.0, VF.paint, s * 0.84, 1.1, -0.98, { b: 0.018 }); for (i = 0; i < 2; i++) k.box(0.02, 0.03, 2.9, VF.paint, s * 0.868, 1.0 + i * 0.16, -0.98, { b: 0.008, sh: 0.72 });
      [0.5, -0.5, -1.5, -2.46].forEach(function (f) { k.box(0.06, 0.42, 0.05, VF.silver, s * 0.85, 1.1, f, { b: 0.012 }); });
      k.box(0.24, 0.12, 0.05, VF.lens, s * 0.68, 0.72, -2.5, { b: 0.015 }); k.box(0.12, 0.09, 0.02, M.tail, s * 0.73, 0.72, -2.525, { b: 0.008, sky: 1 }); k.box(0.07, 0.09, 0.02, M.amber, s * 0.62, 0.72, -2.525, { b: 0.008, sky: 1 });
      k.seam(S.S(s), [[1.2, 0.5], [1.2, 1.86]], 0.012, VF.under, 0.002); k.plate(S.S(s), 1.34, 1.13, 0.16, 0.035, VF.gloss, 0.012, { r: 0.012 }); k.box(0.06, 0.24, 0.7, VF.blk, s * 0.72, 0.56, 0.15, { b: 0.02 });
      k.box(0.04, 0.2, 0.05, VF.blk, s * 0.66, 0.36, -1.5, { b: 0.01 });
    });
    axle(q.g, q.w, q.skin, 0.327, 0.2, 0.745, 1.75, RIM_STEEL); axle(q.g, q.w, q.skin, 0.284, 0.14, 0.78, -1.06, RIM_STEEL, 0.62);
    CARS.porter.anchors = { front: [0, 0.52, 2.66], roof: [0, 1.99, 1.4], rear: [-0.42, 0.92, -0.9], rear2: [0.42, 0.92, -0.9] };
    doneCar('porter', q, { head: [[-0.6, 0.84, 2.56], [0.6, 0.84, 2.56]], tail: [[-0.7, 0.72, -2.52], [0.7, 0.72, -2.52]] });
  })();
  (function () { /* 번개렉카: medium cab-over truck with a flat deck, slanted boom and under-lift; amber light bar */
    var q = newCar('tow', 0xd99a10, 0.5), k = q.k, S, F, i, CHK = vfin(0x23262b, 0.4, 0, 0.6);
    S = truckCab(k, 1.09, 1.46, 3.36, 0.5, 1.42, 2.34, [2.25, 0.5, 0.376], [[2.92, 1.75]]); F = onFace(k, S.F, true, 0.2, q.low);
    F(1.3, 0.24, 0, 1.12, M.dark); F(1.34, 0.03, 0, 1.25, M.chrome, 0.08); k.box(2.1, 0.26, 0.18, VF.blk, 0, 0.6, 3.3, { b: 0.06 }); plateOn(k, flatS(0, 0.62, 3.39, 1), 0, 0, false, 0.004);
    k.seam(S.F, [[-0.8, 1.5], [-0.05, 1.54]], 0.024, VF.blk, 0.022); k.seam(S.F, [[0.05, 1.5], [0.8, 1.54]], 0.024, VF.blk, 0.022);
    k.box(1.2, 0.34, 6.0, VF.blk, 0, 0.66, -0.15, { b: 0.04 });
    k.box(1.3, 0.05, 0.3, VF.gloss, 0, 2.4, 2.1, { b: 0.02 }); k.box(1.24, 0.1, 0.24, M.amber, 0, 2.46, 2.1, { b: 0.045, sky: 1 }); k.box(0.2, 0.11, 0.25, VF.white, 0, 2.46, 2.1, { b: 0.04 });
    /* deck with tool lockers, chequered edge */
    k.box(2.16, 0.28, 4.5, VF.paint, 0, 1.02, -1.05, { b: 0.04 }); k.box(1.96, 0.02, 4.34, VF.skid, 0, 1.165, -1.05, { b: 0.005 }); for (i = 0; i < 9; i++) both(function (s) { if (i % 2 === 0) k.box(0.02, 0.1, 0.24, CHK, s * 1.082, 0.96, 0.95 - i * 0.5, { b: 0.004, rx: 0 }); });
    both(function (s) { k.box(0.17, 0.17, 3.2, VF.gloss, s * 0.4, 1.98, -1.9, { rx: -0.42, b: 0.04 }); k.box(0.19, 0.06, 0.5, VF.paint, s * 0.4, 2.12, -2.0, { rx: -0.42, b: 0.02 }); });
    k.box(1.0, 0.16, 0.16, VF.gloss, 0, 2.66, -3.32, { b: 0.05 }); k.rod(0.09, 0.09, 0.5, 14, VF.silver, 0, 2.64, -3.42, 'x'); k.rod(0.018, 0.018, 0.95, 6, VF.blk, 0, 2.16, -3.46, 'y'); k.ball(0.06, 0.09, 0.04, VF.skid, 0, 1.66, -3.46, { nu: 8, nv: 6 });
    k.box(0.56, 0.36, 0.5, VF.gloss, 0, 1.36, -0.2, { b: 0.05 }); k.rod(0.15, 0.15, 0.46, 14, VF.skid, 0, 1.5, 0.1, 'x'); k.box(0.18, 0.13, 1.4, VF.gloss, 0, 0.48, -3.7, { b: 0.03 }); k.box(1.5, 0.12, 0.16, VF.gloss, 0, 0.48, -4.38, { b: 0.04 });
    both(function (s) {
      F(0.3, 0.18, s * 0.8, 0.92, M.gloss); F(0.24, 0.13, s * 0.8, 0.92, M.head, 0.07); F(0.08, 0.13, s * 1.02, 0.92, M.amber, 0.07); k.box(0.16, 0.12, 0.3, VF.blk, s * 0.62, 0.52, -4.36, { b: 0.03 });
      k.box(0.34, 0.16, 0.05, VF.lens, s * 0.84, 0.99, -3.3, { b: 0.02 }); k.box(0.2, 0.1, 0.02, M.tail, s * 0.9, 0.99, -3.33, { b: 0.008, sky: 1 }); k.box(0.07, 0.1, 0.02, M.amber, s * 0.72, 0.99, -3.33, { b: 0.008, sky: 1 });
      truckMirror(k, s * 1.29, 1.75, 2.98, 0.42); k.seam(S.S(s), [[1.64, 0.62], [1.64, 2.2]], 0.014, VF.under, 0.002); k.plate(S.S(s), 1.82, 1.26, 0.18, 0.04, VF.gloss, 0.012, { r: 0.014 }); k.plate(S.S(s), 1.99, 1.12, 1.0, 0.07, VF.gloss, 0.005, { r: 0.01 });
      k.box(0.3, 0.4, 1.5, VF.paint, s * 0.92, 0.7, 0.35, { b: 0.04 }); k.box(0.02, 0.28, 0.62, VF.skid, s * 1.072, 0.7, 0.72, { b: 0.006 }); k.box(0.02, 0.28, 0.62, VF.skid, s * 1.072, 0.7, 0.0, { b: 0.006 });
      k.box(0.42, 0.04, 1.0, VF.blk, s * 0.86, 0.84, -1.6, { b: 0.015 }); k.box(0.36, 0.3, 0.03, VF.blk, s * 0.86, 0.46, -2.12, { b: 0.01 });
    });
    axle(q.g, q.w, q.skin, 0.376, 0.24, 0.95, 2.25, RIM_TRUCK); axle(q.g, q.w, q.skin, 0.376, 0.18, 0.97, -1.6, RIM_TRUCK, 0.76);
    CARS.tow.anchors = { front: [0, 0.58, 3.44], roof: [0, 2.4, 1.72], rear: [0, 1.2, 0.9] };
    doneCar('tow', q, { head: [[-0.8, 0.92, 3.36], [0.8, 0.92, 3.36]], tail: [[-0.88, 0.99, -3.33], [0.88, 0.99, -3.33]] });
  })();
  (function () { /* 불끄미: double-cab pumper. Red body with a white reflective band, shutter lockers, roof ladder and hose reel, red light bar, 119 lettering */
    var q = newCar('fire', 0xc2201c, 0.6), k = q.k, i, S, F, B2, m119 = textMat('119', '#ffffff', '#c2201c', 128, 64), WB = vfin(0xf0f0ea, 0.45, 0, 0.4, 4), SH = vfin(0xb4bcc4, 0.4, 0.5, 0.6);
    S = truckCab(k, 1.21, 1.32, 3.84, 0.6, 1.58, 2.74, [2.75, 0.55, 0.42], [[3.4, 2.72], [2.52, 1.56]]); F = onFace(k, S.F, true, 0.2, q.low);
    F(1.5, 0.34, 0, 1.22, M.dark); F(1.54, 0.03, 0, 1.4, M.chrome, 0.08); k.box(2.36, 0.34, 0.24, VF.silver, 0, 0.72, 3.8, { b: 0.07 }); plateOn(k, flatS(0, 0.74, 3.92, 1), 0, 0, false, 0.004);
    k.seam(S.F, [[-0.85, 1.68], [-0.05, 1.72]], 0.026, VF.blk, 0.022); k.seam(S.F, [[0.05, 1.68], [0.85, 1.72]], 0.026, VF.blk, 0.022);
    k.box(1.5, 0.4, 7.2, VF.blk, 0, 0.7, 0, { b: 0.04 });
    B2 = podIn(k, { rows: [[0.66, 1.17, 1.24, -3.8], [0.7, 1.21, 1.24, -3.82], [1.12, 1.21, 1.24, -3.82], [1.32, 1.21, 1.24, -3.82], [2.5, 1.21, 1.24, -3.82], [2.56, 1.19, 1.22, -3.8], [2.58, 1.15, 1.18, -3.77]], side: [1.1, -0.2, -1.55, -3.0], cf: 0.05, cr: 0.07, bow: 0.001, crown: 0.01, arch: [[-1.55, 0.56, 0.42]], lip: VF.blk, fin: function (p, j) { return j === 2 ? WB : (p === 't' && j > 6 ? VF.skid : VF.paint); } });
    [[0.52, 1.1], [-0.72, 1.1], [-2.72, 1.6]].forEach(function (a) { both(function (s) { k.plate(B2.S(s), a[0], 1.94, a[1], 0.96, SH, 0.012, { r: 0.03, seg: 2 }); for (i = 0; i < 6; i++) k.dot(B2.S(s), a[0], 1.55 + i * 0.155, a[1] - 0.06, 0.012, VF.skid, 0.015); k.box(0.02, 0.03, 0.3, VF.gloss, s * 1.228, 1.49, a[0], { b: 0.006 }); }); });
    k.plate(B2.R, 0, 1.9, 1.5, 0.8, SH, 0.012, { r: 0.03 }); for (i = 0; i < 5; i++) k.dot(B2.R, 0, 1.6 + i * 0.15, 1.44, 0.012, VF.skid, 0.015); k.box(2.2, 0.08, 0.3, VF.skid, 0, 0.72, -3.9, { b: 0.02 });
    /* ladder, hose reel, monitor base */
    [-0.36, 0.36].forEach(function (x) { k.box(0.06, 0.1, 4.4, VF.silver, x, 2.72, -1.3, { b: 0.02 }); }); for (i = 0; i < 10; i++) k.rod(0.024, 0.024, 0.7, 6, VF.silver, 0, 2.72, 0.7 - i * 0.45, 'x');
    k.rod(0.22, 0.22, 0.42, 18, vfin(0xd8b23c, 0.7, 0, 0.2), 0.76, 2.82, -3.1, 'x'); both(function (s) { k.rod(0.28, 0.28, 0.04, 18, VF.gloss, 0.76 + s * 0.23, 2.82, -3.1, 'x'); });
    k.box(1.7, 0.06, 0.36, VF.gloss, 0, 2.8, 2.9, { b: 0.02 }); both(function (s) { k.box(0.72, 0.13, 0.3, M.tail, s * 0.46, 2.88, 2.9, { b: 0.05, sky: 1 }); }); k.box(0.2, 0.14, 0.31, VF.white, 0, 2.88, 2.9, { b: 0.04 });
    q.g.add(bx(0.9, 0.42, 0.02, m119, 0, 2.36, -3.85)); plateOn(k, B2.R, 0, 1.0, false, 0.01);
    both(function (s) {
      F(0.42, 0.24, s * 0.86, 1.06, M.gloss); F(0.34, 0.17, s * 0.86, 1.06, M.head, 0.07); F(0.1, 0.17, s * 1.14, 1.06, M.amber, 0.07); k.ball(0.12, 0.12, 0.05, VF.silver, s * 0.62, 0.74, 3.92, { nu: 12, nv: 7 }); k.ball(0.085, 0.085, 0.05, M.barRed, s * 0.62, 0.74, 3.94, { nu: 10, nv: 7 });
      k.plate(B2.R, s * 0.98, 1.08, 0.22, 0.3, VF.lens, 0.01, { r: 0.04 }); k.plate(B2.R, s * 0.98, 1.14, 0.16, 0.12, M.tail, 0.018, { r: 0.03 }); k.plate(B2.R, s * 0.98, 1.0, 0.16, 0.08, M.amber, 0.018, { r: 0.03 });
      truckMirror(k, s * 1.42, 2.02, 3.44, 0.46); [2.62, 1.5].forEach(function (f) { k.seam(S.S(s), [[f, 0.72], [f, 2.5]], 0.014, VF.under, 0.002); }); [2.78, 1.66].forEach(function (f) { k.plate(S.S(s), f, 1.44, 0.2, 0.045, VF.chrome, 0.014, { r: 0.015 }); });
      k.plate(S.S(s), 2.55, 1.21, 2.0, 0.2, WB, 0.004, { r: 0.01 });
      q.g.add(bx(0.012, 0.36, 0.72, m119, s * 1.222, 0.92, 1.72));
    });
    axle(q.g, q.w, q.skin, 0.42, 0.28, 1.05, 2.75, RIM_TRUCK); axle(q.g, q.w, q.skin, 0.42, 0.21, 1.07, -1.55, RIM_TRUCK, 0.83);
    CARS.fire.anchors = { front: [0, 2.78, 3.1], roof: [0, 2.62, -2.2], side: [1.25, 1.3, 0.3] };
    doneCar('fire', q, { head: [[-0.86, 1.06, 3.85], [0.86, 1.06, 3.85]], tail: [[-1.0, 1.12, -3.84], [1.0, 1.12, -3.84]] });
  })();
  /* a city bus: used by 만원버스 and by the buses in traffic. ps: the flank's window posts; doors on the kerb side */
  function busBody(k, L, W, y0, y1, o) {
    var h = L / 2, x = W / 2, WH = vfin(0xe9ece8, 0.38, 0.05, 0.9), gb = o.gb || 1.42, gt = y1 - 0.44, posts = o.posts, sd = [];
    posts.forEach(function (p) { sd.push(p + 0.05, p - 0.05); });
    var S = podIn(k, { gl: [gb, gt], cf: 0.22, cr: 0.16, bow: 0.07, crown: 0.05, side: sd, arch: o.arch, lip: VF.blk,
      rows: [[y0, x - 0.04, h - 0.06, -h + 0.05], [y0 + 0.07, x - 0.006, h - 0.01, -h], [y0 + 0.34, x, h, -h], [gb - 0.2, x, h - 0.004, -h], [gb - 0.07, x - 0.004, h - 0.01, -h], [gb, x - 0.006, h - 0.014, -h], [lerp(gb, gt, 0.5), x - 0.02, h - 0.04, -h + 0.01], [gt, x - 0.034, h - 0.08, -h + 0.03], [y1 - 0.12, x - 0.05, h - 0.13, -h + 0.05], [y1 - 0.03, x - 0.09, h - 0.2, -h + 0.09], [y1, x - 0.17, h - 0.3, -h + 0.17]],
      fin: function (p, j, f) { if (j === 5 || j === 6) { if (p === 's') return posts.some(function (q) { return Math.abs(f - q) < 0.049; }) ? VF.gloss : VF.glass; if (p === 'r') return j === 6 ? VF.glass : VF.paint; return p === 'd' ? VF.gloss : VF.glass; } if (p === 'f' && (j === 4 || j === 7)) return VF.gloss; if (j === 0) return VF.blk; if (j === 3) return WH; return j >= 8 && !o.roof ? WH : VF.paint; } });
    k.box(W - 0.7, 0.3, L - 1.2, VF.under, 0, y0 + 0.2, 0, { b: 0.03 });
    return S;
  }
  (function () { /* 만원버스: eleven-metre low-floor electric city bus. Full-height windscreen under a destination sign, split lamps, two kerb-side doors, long window band, roof battery fairing, four tail lamps */
    var q = newCar('bus', 0x2f8f4a, 0.34), k = q.k, sign = textMat('100 마성타워', '#ffb21a', '#101114', 512, 96), S, F, R, WH = vfin(0xe4e8e4, 0.4, 0.05, 0.8);
    S = busBody(k, 11, 2.49, 0.34, 3.06, { posts: [4.35, 3.25, 1.5, -0.05, -1.6, -3.1, -4.7], arch: [[2.9, 0.58, 0.478], [-2.5, 0.58, 0.478]] }); F = onFace(k, S.F, true, 0.1, q.low); R = onFace(k, S.R, false, -1, q.low);
    q.g.add(bx(1.8, 0.27, 0.02, sign, 0, 2.77, 5.4)); k.box(1.92, 0.34, 0.06, VF.gloss, 0, 2.77, 5.37, { b: 0.02 });
    k.seam(S.F, [[-0.9, 1.5], [-0.06, 1.55]], 0.03, VF.blk, 0.03); k.seam(S.F, [[0.06, 1.5], [0.9, 1.55]], 0.03, VF.blk, 0.03);
    /* battery fairing and air conditioner: rounded lids on the roof */
    k.ball(0.94, 0.24, 2.9, WH, 0, 3.12, 1.0, { pow: 0.3, nu: 24, nv: 9 }); k.ball(0.78, 0.22, 0.95, WH, 0, 3.1, -3.55, { pow: 0.35, nu: 20, nv: 9 }); for (var i = 0; i < 4; i++) k.box(1.0, 0.012, 0.05, VF.blk, 0, 3.318, -3.2 - i * 0.22, { b: 0.004 });
    F(1.3, 0.13, 0, 0.56, M.gloss); plateOn(k, S.Fm, 0, 0.8, true, 0.012); plateOn(k, S.R, 0, 0.96, true, 0.012); R(1.6, 0.4, 0, 1.0 - 0.36, M.gloss); k.plate(S.R, 0, 1.42, 1.5, 0.05, WH, 0.006);
    [3.92, -0.82].forEach(function (f) {   /* doors: two black leaves of glass each */
      k.plate(S.S(1), f, 1.5, 1.24, 2.06, VF.gloss, 0.008, { r: 0.05, seg: 0.7 }); both(function (s) { k.plate(S.S(1), f + s * 0.29, 1.56, 0.5, 1.8, VF.glass, 0.014, { r: 0.05, seg: 0.6, sh: 1.5 }); }); k.box(0.02, 1.0, 0.03, WH, 1.262, 1.4, f + 0.06, { b: 0.006 });
    });
    both(function (s) {
      F(0.42, 0.05, s * 0.92, 1.12, M.drl); F(0.36, 0.17, s * 0.92, 0.86, M.gloss); F(0.32, 0.14, s * 0.92, 0.86, M.head, 0.07);
      k.plate(S.R, s * 0.98, 1.02, 0.2, 0.52, VF.lens, 0.008, { r: 0.06 }); [1.17, 1.0, 0.86].forEach(function (y, i) { k.plate(S.R, s * 0.98, y, 0.13, i === 1 ? 0.13 : 0.12, i === 2 ? M.amber : M.tail, 0.016, { r: 0.06, seg: 1 }); });
      truckMirror(k, s * 1.4, 2.35, 5.3, 0.46); k.plate(S.S(s), -0.2, 0.82, 1.6, 0.05, WH, 0.004, { r: 0.02 });
    });
    axle(q.g, q.w, q.skin, 0.478, 0.27, 1.08, 2.9, RIM_TRUCK); axle(q.g, q.w, q.skin, 0.478, 0.27, 1.08, -2.5, RIM_TRUCK);
    CARS.bus.anchors = { front: [0, 0.6, 5.56], roof: [0, 3.36, 3.3], side: [1.3, 1.1, 1.0], rear: [0, 3.1, -4.9] };
    doneCar('bus', q, { head: [[-0.92, 0.86, 5.46], [0.92, 0.86, 5.46]], tail: [[-1.0, 1.05, -5.5], [1.0, 1.05, -5.5]] });
  })();
  if (CARS.ambul) CARS.ambul.eyeH = 1.64;   /* its spec height is the box body behind the cab: the eyes go 30 cm under the cab roof (1.94 m) */
  CARS.cyber.seatF = 0.55; CARS.cyber.hoodLen = 1.6; CARS.cyber.paint = M.steel;
  CARS.porter.seatF = CARS.porter.hl - 1.25; CARS.tow.seatF = CARS.tow.hl - 1.4; CARS.fire.seatF = CARS.fire.hl - 1.5; CARS.bus.seatF = CARS.bus.hl - 1.5;
  ['porter', 'tow', 'fire', 'bus'].forEach(function (k) { CARS[k].hoodLen = 0; CARS[k].paint = M.dark; });

