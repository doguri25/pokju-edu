  /* ---------- sound: everything is synthesised, nothing is loaded; starts after the first click ----------
     1.7, how it is put together:
     - every hit, note, effect and engine or rain loop is computed once into a small buffer (auMake), a few milliseconds at a time after the first
       touch. In play a sound is then one player and one gain, not a chain of oscillators and filters, which is what a weak tablet can carry;
     - buses: score, effects, engine and weather → master → a little treble off for tinny tablet speakers → limiter. One short room is shared;
     - the score is a written tune in G major (SONG) played by a step sequencer. It reads the run (auMood): the kit thins and the filter closes while
       a question is up, a right answer lifts it, a run of right answers adds a layer, night and the regions change the instruments;
     - effects with a pitch take their notes from the chord of the moment, so an answer never sounds wrong against the music. */
  var AC = null, AU = null, master = null, muted = false, musicOn = true, musMode = 'off', probing = false, auT = -1, auSim = null;
  var sfxOn = true;   /* effects, engine and weather noise can be switched off on their own; the music has its own switch */
  /* iPhone and iPad (1.5): sounds made in the page (Web Audio) were silent there.
     - With the ring/silent switch on silent, iOS mutes Web Audio but not media playback. Declaring the page a player
       (navigator.audioSession, iOS 17) and, for older systems, keeping a silent sound file playing puts the page in that category.
     - After a call, an alarm or a switch to another app iOS leaves the audio "interrupted", not "suspended": any state other than
       running is resumed at the next touch. */
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), hush = null;
  function silentWav() {
    var n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), p = 0, i;
    function s4(t) { for (var j = 0; j < 4; j++) v.setUint8(p++, t.charCodeAt(j)); }
    function u32(x) { v.setUint32(p, x, true); p += 4; }
    function u16(x) { v.setUint16(p, x, true); p += 2; }
    s4('RIFF'); u32(36 + n); s4('WAVE'); s4('fmt '); u32(16); u16(1); u16(1); u32(8000); u32(8000); u16(1); u16(8); s4('data'); u32(n);
    for (i = 0; i < n; i++) v.setUint8(p++, 128);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function soundOff() { return muted || !(sfxOn || musicOn); }
  /* an effect may start: they follow the switches and a paused sound context (1.5). The later notes of a jingle are queued on the sound clock
     instead of timers since 1.7; the effects bus follows the switch, and what is still queued is dropped when the page goes away (auDrop) */
  function fxOK() { return !!AC && !muted && sfxOn && AC.state === 'running'; }
  function auSuspend() { try { var sp = AC.suspend(); if (sp && sp.catch) sp.catch(function () {}); } catch (e) {} }
  function iosPlayback() {
    /* with every sound off the game takes nothing (1.5): a silent loop still playing, the page kept in the 「playback」 category or a
       running sound context would stop the child's own music and show as playing. All three are let go, and taken up again when a sound is switched on */
    if (soundOff()) {
      if (hush && !hush.paused) { try { hush.pause(); } catch (e) {} }
      try { if (navigator.audioSession && navigator.audioSession.type === 'playback') navigator.audioSession.type = 'auto'; } catch (e) {}
      if (AC && AC.state === 'running' && AU) { auDrop(); auTo(AU.master, 0, 0.012); setTimeout(function () { if (AC && soundOff() && AC.state !== 'closed') auSuspend(); }, 70); }   /* faded first: cut off in the middle of a wave it clicked */
      else if (AC && AC.state !== 'closed') auSuspend();   /* also one still starting up */
      return;
    }
    if (AC && AC.state !== 'running') { try { var rs = AC.resume(); if (rs && rs.catch) rs.catch(function () {}); } catch (e) {} }
    if (AU) auTo(AU.master, muted ? 0 : AU_MASTER, 0.02);
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!IOS || document.hidden) return;
    if (!hush) { try { hush = document.createElement('audio'); hush.setAttribute('playsinline', ''); hush.setAttribute('x-webkit-airplay', 'deny'); hush.loop = true; hush.preload = 'auto'; hush.src = silentWav(); } catch (e) { hush = null; return; } }
    if (hush.paused) { try { var pr = hush.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  }
  function audioInit() {
    iosPlayback();
    if (AC) { if (AC.state !== 'running' && !soundOff()) { try { var r = AC.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} } return; }
    try {
      var Ctor = window.AudioContext || window.webkitAudioContext; if (!Ctor) return;
      AC = new Ctor(); if (!auMade) auRate = AC.sampleRate;
      AU = auGraph(AC); master = AU.master.n;
      if (soundOff()) iosPlayback();   /* made at a touch with every sound off: it waits, suspended */
    } catch (e) { AC = null; AU = null; }
  }
  function setMuted(m) { muted = m; if (AU) auTo(AU.master, m ? 0 : AU_MASTER, 0.015); }
  function auNow() { return auT >= 0 ? auT : AC.currentTime; }

  /* ---- the graph ---- */
  var AU_MASTER = 0.75;
  /* a level with the target it was last given: asked for the same again, it does nothing (the frame loop asks 60 times a second) */
  function auTo(L, v, tc) {
    if (Math.abs(v - L.v) <= Math.abs(L.v) * 0.012 + 1e-5 && !(v === 0 && L.v)) return;
    L.v = v; L.p.setTargetAtTime(v, auNow(), tc);
  }
  function auGraph(ctx) {
    var g = { ac: ctx, last: {}, lastK: {}, busy: [], notes: [], song: { mode: '', step: 0, next: 0, sec: 0, pass: 0, sd: 0.13, bars: [], ready: false }, lift: 0, hushed: -9, coin: 0, coinT: -9, eng: null, amb: null }, i;
    function gain(v) { var n = ctx.createGain(); n.gain.value = v; for (var a = 1; a < arguments.length; a++) n.connect(arguments[a]); return { n: n, p: n.gain, v: v }; }
    function filt(type, f, q, to) { var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }
    var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 10; lim.attack.value = 0.003; lim.release.value = 0.16; lim.connect(ctx.destination);
    var sh = filt('highshelf', 5200, 0, lim); sh.gain.value = -4;          /* tablet speakers are thin and shrill: a little off the top … */
    var lo = filt('highpass', 42, 0.6, sh);                                /* … and nothing they can only rattle at */
    g.master = gain(muted && !probing ? 0 : AU_MASTER, lo);
    /* the space around the notes: two delays that answer each other left and right, three sixteenths apart (auTempo), each round softer and darker.
       A convolution reverb sounded as good and cost as much as the whole score; the short room of the effects and the kit is computed into their buffers (aRoom) */
    var eL = ctx.createDelay(1), eR = ctx.createDelay(1), damp = filt('lowpass', 2300, 0.3, eL), pan = ctx.createChannelMerger(2), out = gain(0.8, g.master.n);
    eL.delayTime.value = eR.delayTime.value = 0.385; g.space = gain(1, damp); eL.connect(pan, 0, 0); eR.connect(pan, 0, 1); pan.connect(out.n);
    var x1 = gain(0.62, eR), x2 = gain(0.36, damp); eL.connect(x1.n); eR.connect(x2.n); g.eL = eL.delayTime; g.eR = eR.delayTime;
    g.sfx = gain(1, g.master.n); g.jin = gain(1, g.sfx.n, gain(0.2, g.space.n).n);   /* jin: the effects that are notes */
    g.air = gain(1, g.master.n);                                           /* engine, tyres and weather */
    /* underground: a short slap back and forth, on the car's own sounds and the effects only (the score stays clear) */
    var dl = ctx.createDelay(0.5), fb = ctx.createGain(); dl.delayTime.value = 0.085; fb.gain.value = 0.36;
    g.echo = gain(0, filt('lowpass', 2600, 0.5, dl)); g.sfx.n.connect(g.echo.n); g.air.n.connect(g.echo.n); dl.connect(fb); fb.connect(dl); dl.connect(g.master.n);
    g.mus = gain(0, g.master.n); g.duck = gain(1, g.mus.n); g.fade = gain(1, g.duck.n);
    g.lp = filt('lowpass', 9000, 0.4, g.fade.n); g.cut = { p: g.lp.frequency, v: 9000 };
    g.wet = gain(0, g.space.n);
    g.dr = gain(1, g.lp); g.bs = gain(1, g.lp); g.ky = gain(0.44, g.lp, g.wet.n); g.ld = gain(1, g.lp, g.wet.n);
    g.ar = gain(1); if (ctx.createStereoPanner) { var pn = ctx.createStereoPanner(); pn.pan.value = 0.35; g.ar.n.connect(pn); pn.connect(g.lp); pn.connect(g.wet.n); } else { g.ar.n.connect(g.lp); }
    return g;
  }
  function setEcho(k) { if (AU) auTo(AU.echo, 0.42 * k, 0.15); }
  /* the score steps back for a moment: an answer, a radio call or a big blast is heard over it */
  function auDuck(to, hold, back) { var p = AU.duck.p, t = auNow(); p.cancelScheduledValues(t); p.setTargetAtTime(to, t, 0.025); p.setTargetAtTime(1, t + hold, back || 0.25); }
  /* everything queued or ringing in the effects ends now */
  function auDrop() { if (!AU) return; AU.busy.forEach(function (b) { try { b.s.stop(); } catch (e) {} }); AU.busy.length = 0; }
  document.addEventListener('visibilitychange', function () {
    if (!AC) return;
    try { if (document.hidden) { auDrop(); AC.suspend(); } else if (!soundOff()) AC.resume(); } catch (e) {}   /* with every sound off it stays let go (1.5) */
    if (hush && document.hidden) { try { hush.pause(); } catch (e) {} }   /* played again by the next touch */
  });

  /* ---- the workshop: buffers computed once ---- */
  var auRate = 44100, auSmp = {}, auQ = [], auMade = 0, auMs = 0, auSeed = 1;
  function auR() { auSeed ^= auSeed << 13; auSeed ^= auSeed >>> 17; auSeed ^= auSeed << 5; return auSeed / 2147483648; }   /* repeatable noise: the same sound on every device */
  function mHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  /* a ringing partial: a dying sine by recurrence, two multiplications a sample */
  function aRing(d, f, amp, dec, ph, at) {
    if (f > auRate * 0.45) return;
    var w = 6.28318531 * f / auRate, r = Math.exp(-1 / (dec * auRate)), c = 2 * r * Math.cos(w), r2 = r * r, i = Math.round((at || 0) * auRate), n = Math.min(d.length, i + Math.ceil(dec * 9 * auRate)), y, y1, y2;
    ph = ph || 0; y1 = amp * Math.sin(ph - w) / r; y2 = amp * Math.sin(ph - 2 * w) / r2;
    for (; i < n; i++) { y = c * y1 - r2 * y2; y2 = y1; y1 = y; d[i] += y; }
  }
  /* a gliding tone from f0 to f1; k rounds in overtones without a corner in the wave */
  function aGlide(d, f0, f1, tau, amp, att, dec, k, at) {
    var i = Math.round((at || 0) * auRate), n = d.length, p = 0, x = f0 - f1, e = Math.exp(-1 / (tau * auRate)), r = Math.exp(-1 / (dec * auRate)), a = amp, na = Math.max(1, att * auRate), j = 0, w = 6.28318531 / auRate;
    for (; i < n; i++, j++) { p += (f1 + x) * w; x *= e; d[i] += (j < na ? j / na : 1) * a * Math.sin(p + k * Math.sin(p)); if (j >= na) { a *= r; if (a < 1e-5) break; } }
  }
  /* noise through a moving filter. kind: 0 low, 1 band, 2 high */
  function aHiss(d, kind, f0, f1, tau, q, amp, att, dec, at) {
    var i = Math.round((at || 0) * auRate), n = d.length, x = f0 - f1, e = Math.exp(-32 / (tau * auRate)), r = Math.exp(-1 / (dec * auRate)), a = amp, na = Math.max(1, att * auRate), j = 0, k = 1 / q, g, a1 = 0, a2 = 0, a3 = 0, s1 = 0, s2 = 0, v0, v1, v2, v3;
    for (; i < n; i++, j++) {
      if (j % 32 === 0) { g = Math.tan(3.14159265 * Math.min(f1 + x, auRate * 0.45) / auRate); x *= e; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      v0 = auR(); v3 = v0 - s2; v1 = a1 * s1 + a2 * v3; v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      d[i] += (j < na ? j / na : 1) * a * (kind === 0 ? v2 : kind === 1 ? v1 : v0 - k * v1 - v2);
      if (j >= na) { a *= r; if (a < 1e-5) break; }
    }
  }
  /* a small room worked into a sound: four echoing taps and two diffusers a side, wet of them mixed in */
  function aRoom(c, wet) {
    var n = c[0].length, s, i, q, L = [0.0297, 0.0371, 0.0411, 0.0437], A = [0.0051, 0.0017];
    for (s = 0; s < c.length; s++) {
      var d = c[s], w = new Float32Array(n), b, p, N, lp, y;
      for (q = 0; q < 4; q++) { N = Math.round((L[q] + s * 0.0007) * auRate); b = new Float32Array(N); p = 0; lp = 0; for (i = 0; i < n; i++) { y = b[p]; lp += 0.45 * (y - lp); b[p] = d[i] + lp * 0.74; w[i] += y * 0.3; if (++p >= N) p = 0; } }
      for (q = 0; q < 2; q++) { N = Math.round((A[q] + s * 0.0003) * auRate); b = new Float32Array(N); p = 0; for (i = 0; i < n; i++) { y = b[p]; b[p] = w[i] + y * 0.6; w[i] = y - w[i] * 0.6; if (++p >= N) p = 0; } }
      for (i = 0; i < n; i++) d[i] += w[i] * wet;
    }
  }
  function aDrive(d, k) { for (var i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k); }
  /* a steady tone that can be looped: every partial fits a whole number of times into the buffer */
  function aHum(d, f, amp, ph, wob, wn) {
    var T = d.length / auRate, w = 6.28318531 * Math.round(f * T) / d.length, c = 2 * Math.cos(w), y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w), y, i, m = 6.28318531 * (wn || 1) / d.length;
    var a = amp, a1 = amp, k = 0;
    for (i = 0; i < d.length; i++) { if (wob) { if (i % 128 === 0) { a = i ? a1 : amp * (1 + wob * Math.sin(ph)); a1 = amp * (1 + wob * Math.sin(Math.min(i + 128, d.length) * m + ph)); k = (a1 - a) / 128; } a += k; } y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * a; }
  }
  /* noise made loopable: the end is crossed over into the start */
  function aBed(d, fn) {
    var x = Math.round(auRate * 0.25), t = new Float32Array(d.length + x), i, k; fn(t);
    for (i = 0; i < d.length; i++) { k = i < x ? i / x : 1; d[i] += i < x ? t[i] * Math.sqrt(k) + t[d.length + i] * Math.sqrt(1 - k) : t[i]; }
  }
  /* the end of every recipe: no offset, one peak level, and both ends at zero so that nothing clicks */
  function aDone(chs, loop) {
    var pk = 1e-6, i, c, d, n = chs[0].length, m, hp, na = Math.round(auRate * 0.0012), nz = Math.round(Math.max(auRate * 0.014, n > auRate * 0.5 ? n * 0.16 : 0)), s;
    for (c = 0; c < chs.length; c++) {
      d = chs[c]; m = 0; for (i = 0; i < n; i++) m += d[i]; m /= n; hp = 0;
      for (i = 0; i < n; i++) { if (loop) d[i] -= m; else { hp += 0.0028 * (d[i] - hp); d[i] -= hp; } s = Math.abs(d[i]); if (s > pk) pk = s; }
    }
    for (c = 0; c < chs.length; c++) { d = chs[c]; for (i = 0; i < n; i++) d[i] *= 0.95 / pk * (loop ? 1 : (i < na ? i / na : 1) * (n - 1 - i < nz ? (n - 1 - i) / nz : 1)); }
  }
  /* instruments, one buffer for every five half tones; the notes between are played a little faster or slower.
     [seconds, channels, recipe(channels, frequency)] */
  var INS = {
    /* electric piano: a soft hammer, a body that keeps ringing and a small bell on top */
    ep: [1.7, 2, function* (c, f) {
      for (var s = 0; s < 2; s++) { var d = c[s], k = Math.pow(262 / f, 0.4), q = s ? 1.0007 : 0.9993;
        aRing(d, f, 1, 0.62 * k, 0); aRing(d, 2 * f * q, 0.42, 0.32 * k, s * 0.9); aRing(d, 3 * f * q, 0.24, 0.2 * k, s); aRing(d, 4 * f, 0.13, 0.14 * k, 0); aRing(d, 5 * f, 0.06, 0.08 * k, 1); aRing(d, 6.93 * f, 0.11, 0.045, 0); yield; }
      aSoft(c, 0.003);
    }],
    /* plucked string: a guitar for the country roads */
    pk: [1.1, 1, function (c, f) {
      var d = c[0], n, k = Math.pow(262 / f, 0.35);
      for (n = 1; n < 15 && n * f < 7000; n++) aRing(d, f * n * Math.sqrt(1 + 0.00012 * n * n), Math.sin(3.1416 * n * 0.21) / Math.pow(n, 1.25), 0.36 * k / (1 + 0.13 * n * n * Math.sqrt(f / 330)) + 0.02, 0);
      aHiss(d, 1, 1900, 900, 0.01, 0.9, 0.12, 0.001, 0.006); aSoft(c, 0.0015);
    }],
    /* small bells: snow, and the sparkle on a right answer */
    bl: [1.5, 1, function (c, f) { var d = c[0]; aRing(d, f, 1, 0.42, 0); aRing(d, 2 * f, 0.13, 0.2, 1); aRing(d, 3.01 * f, 0.1, 0.12, 0); aRing(d, 4.07 * f, 0.1, 0.06, 0); aRing(d, 6.6 * f, 0.03, 0.02, 0); aSoft(c, 0.0015); }],
    /* wooden bars: the sea roads, pickups and small cues */
    mb: [0.75, 1, function (c, f) { var d = c[0]; aRing(d, f, 1, 0.17 * Math.pow(523 / f, 0.5), 0); aRing(d, 4 * f, 0.14, 0.035, 0); aRing(d, 9.6 * f, 0.03, 0.01, 0); aHiss(d, 0, 700, 400, 0.01, 0.7, 0.25, 0.001, 0.01); aSoft(c, 0.002); }],
    /* the singing voice of the chorus: rounded, two slightly apart, vibrato once the note has settled */
    ld: [1.9, 2, function* (c, f) {
      var N = 2048, a = new Float32Array(N + 1), b = new Float32Array(N + 1), i, h, s;
      for (h = 1; h < 10 && h * f < 6500; h++) for (i = 0; i <= N; i++) { var y = Math.sin(6.28318531 * h * i / N); a[i] += y / Math.pow(h, 1.05); b[i] += h < 7 ? y / Math.pow(h, 1.9) : 0; }
      for (s = 0; s < 2; s++) {
        yield;
        var d = c[s], p1 = 0, p2 = 0.37 + s * 0.2, w = f / auRate * N, br = 0.85, e = Math.exp(-1 / (0.22 * auRate)), env = 1, r = Math.exp(-1 / (1.5 * auRate)), na = auRate * 0.022, v = 0;
        for (i = 0; i < d.length; i++) {
          if (i % 16 === 0) { var tt = i / auRate; v = tt < 0.18 ? 0 : 0.0042 * Math.min(1, (tt - 0.18) / 0.25) * Math.sin(6.2832 * 5.3 * tt); }
          p1 += w * (1 + v + (s ? 0.0016 : -0.0016)); if (p1 >= N) p1 -= N; p2 += w * (1 + v + (s ? -0.0011 : 0.0011)); if (p2 >= N) p2 -= N;
          var i1 = p1 | 0, i2 = p2 | 0, x = (a[i1] * br + b[i1] * (1 - br)) + (a[i2] * br + b[i2] * (1 - br)) * 0.6;
          d[i] = x * env * (i < na ? i / na : 1); env *= r; br *= e;
        }
      }
    }],
    /* bass: enough overtones to be followed on a speaker that has no low end */
    bs: [0.95, 1, function (c, f) { var d = c[0]; [1, 0.75, 0.6, 0.46, 0.36, 0.27, 0.2, 0.15, 0.11, 0.08].forEach(function (a, i) { aRing(d, f * (i + 1), a, 0.36 / (1 + i * 0.42), i * 0.4); }); aHiss(d, 0, 1100, 400, 0.01, 0.7, 0.3, 0.001, 0.007); aSoft(c, 0.003); aDrive(d, 1.5); }],
    /* pad: a held chord for the menu, looped */
    pd: [2, 2, function* (c, f) {
      for (var s = 0; s < 2; s++) for (var h = 1; h < 6; h++) { var a = 1 / Math.pow(h, 1.7), p = auR() * 3; aHum(c[s], f * h, a, p); aHum(c[s], f * h * 1.0035 + 0.5, a * 0.7, p + 2, 0.3, 1); aHum(c[s], f * h * 0.9968 - 0.5, a * 0.7, p + 4, 0.3, 2); yield; }
    }, 1]
  };
  function aSoft(c, att) { var n = att * auRate; for (var s = 0; s < c.length; s++) for (var i = 0; i < n; i++) c[s][i] *= 0.5 - 0.5 * Math.cos(3.1416 * i / n); }
  /* the kit */
  var KIT = {
    kick: [0.34, 1, function (c) { aGlide(c[0], 165, 52, 0.026, 1, 0.001, 0.085, 0.35); aHiss(c[0], 0, 1400, 500, 0.01, 0.7, 0.3, 0.0005, 0.006); aDrive(c[0], 1.3); }],
    snare: [0.36, 1, function (c) { aRing(c[0], 188, 0.6, 0.045, 0); aRing(c[0], 296, 0.3, 0.03, 0); aHiss(c[0], 1, 2600, 1700, 0.05, 0.6, 0.55, 0.001, 0.06); aHiss(c[0], 2, 5200, 5200, 1, 0.7, 0.1, 0.001, 0.035); aRoom(c, 0.35); }],
    clap: [0.38, 1, function (c) { [0, 0.011, 0.022].forEach(function (t, i) { aHiss(c[0], 1, 1350, 1150, 0.05, 1.1, 0.8, 0.001, i < 2 ? 0.006 : 0.055, t); }); aRoom(c, 0.4); }],
    rim: [0.28, 1, function (c) { aRing(c[0], 505, 1, 0.012, 0); aRing(c[0], 830, 0.6, 0.009, 0); aRing(c[0], 1690, 0.25, 0.005, 0); aRoom(c, 0.35); }],
    hat: [0.09, 1, function (c) { aHiss(c[0], 2, 7600, 7600, 1, 0.8, 0.7, 0.001, 0.014); aHiss(c[0], 1, 9300, 9300, 1, 3, 0.5, 0.001, 0.018); }],
    open: [0.4, 1, function (c) { aHiss(c[0], 2, 7000, 7600, 0.1, 0.8, 0.6, 0.002, 0.075); aHiss(c[0], 1, 8800, 8800, 1, 3, 0.4, 0.002, 0.09); }],
    shak: [0.13, 1, function (c) { aHiss(c[0], 1, 5400, 6000, 0.03, 1, 1, 0.024, 0.018); }],
    tom: [0.4, 1, function (c) { aGlide(c[0], 210, 122, 0.035, 1, 0.001, 0.1, 0.2); aHiss(c[0], 0, 900, 300, 0.02, 0.7, 0.25, 0.001, 0.015); }],
    swish: [1.7, 2, function* (c) { for (var s = 0; s < 2; s++) { aHiss(c[s], 2, 5200, 3800, 0.4, 0.6, 0.6, 0.004, 0.32); aHiss(c[s], 1, 7400, 6200, 0.5, 1.5, 0.3, 0.002, 0.42); yield; } }],
    rise: [1.05, 2, function* (c) { for (var s = 0; s < 2; s++) { aHiss(c[s], 1, 900, 5200, 0.8, 0.9, 1, 1, 0.02); yield; } }]
  };
  /* effects: rounded and toy-like. A soft front, a body with a pitch, and noise only as breath */
  var FXR = {
    click: [0.07, 1, function (c) { aRing(c[0], 1180, 0.5, 0.009, 0); aRing(c[0], 590, 1, 0.013, 0); aSoft(c, 0.0015); }],
    shot: [0.14, 1, function (c) { aGlide(c[0], 460, 185, 0.012, 1, 0.0015, 0.022, 0.3); aHiss(c[0], 1, 1500, 600, 0.015, 0.8, 0.5, 0.001, 0.014); }],
    egun: [0.16, 1, function (c) { aGlide(c[0], 330, 140, 0.016, 1, 0.002, 0.028, 0.35); aHiss(c[0], 1, 900, 450, 0.02, 0.8, 0.5, 0.001, 0.018); }],
    shell: [0.4, 1, function (c) { aGlide(c[0], 235, 68, 0.03, 1, 0.002, 0.07, 0.45); aHiss(c[0], 0, 1100, 260, 0.03, 0.7, 0.8, 0.002, 0.045); }],
    laser: [0.2, 1, function (c) { aGlide(c[0], 1050, 420, 0.035, 1, 0.003, 0.034, 0.25); aGlide(c[0], 1062, 426, 0.035, 0.5, 0.003, 0.034, 0.25); }],
    zap: [0.24, 1, function (c) { aGlide(c[0], 1150, 380, 0.03, 1, 0.002, 0.035, 0.5); aGlide(c[0], 1500, 520, 0.025, 0.45, 0.002, 0.03, 0.4, 0.045); aHiss(c[0], 1, 2600, 1500, 0.04, 1.2, 0.35, 0.002, 0.03); }],
    water: [0.24, 1, function (c) { aHiss(c[0], 1, 650, 1250, 0.05, 0.9, 1, 0.012, 0.04); aGlide(c[0], 420, 800, 0.05, 0.25, 0.01, 0.03, 0, 0.02); }],
    flame: [0.42, 1, function (c) { aHiss(c[0], 0, 520, 380, 0.1, 0.6, 1, 0.05, 0.08); aHiss(c[0], 1, 950, 600, 0.1, 0.7, 0.25, 0.06, 0.06); }],
    hit: [0.06, 1, function (c) { aRing(c[0], 760, 1, 0.009, 0); aRing(c[0], 1620, 0.4, 0.005, 0); aSoft(c, 0.001); }],
    boom: [1.15, 2, function* (c) {
      for (var s = 0; s < 2; s++) { var d = c[s]; aGlide(d, 190, 52, 0.05, 0.9, 0.003, 0.13, 0.6); aHiss(d, 0, 1700, 190, 0.08, 0.7, 1.7, 0.004, 0.11); aHiss(d, 1, 620, 330, 0.2, 0.7, 1.2, 0.02, 0.17); for (var i = 0; i < 5; i++) aHiss(d, 1, 760 + i * 130, 420, 0.03, 1, 0.5 - i * 0.06, 0.004, 0.03, 0.1 + i * 0.075 + s * 0.02); aDrive(d, 0.9); yield; }
      aRoom(c, 0.3);
    }],
    whoosh: [0.75, 1, function (c) { aHiss(c[0], 1, 420, 1500, 0.18, 0.8, 1, 0.12, 0.13); aHiss(c[0], 0, 500, 300, 0.2, 0.6, 0.6, 0.08, 0.14); }],
    fizz: [0.55, 1, function (c) { aHiss(c[0], 1, 1300, 420, 0.12, 0.8, 1, 0.03, 0.11); aGlide(c[0], 260, 120, 0.12, 0.35, 0.02, 0.09, 0.4); }],
    hurt: [0.34, 1, function (c) { aGlide(c[0], 240, 92, 0.03, 1, 0.002, 0.055, 0.5); aHiss(c[0], 0, 900, 240, 0.04, 0.7, 0.9, 0.002, 0.05); aRing(c[0], 410, 0.25, 0.05, 0); }],
    crash: [0.75, 2, function* (c) {
      for (var s = 0; s < 2; s++) { var d = c[s]; aGlide(d, 170, 62, 0.03, 1, 0.002, 0.08, 0.5); aHiss(d, 0, 1700, 260, 0.06, 0.7, 1.1, 0.002, 0.09); [[612, 0.2, 0.08], [1130, 0.13, 0.06], [1716, 0.07, 0.045], [2310, 0.035, 0.03]].forEach(function (m, i) { aRing(d, m[0] * (1 + s * 0.012), m[1], m[2], i, 0.008 * i); aRing(d, m[0] * 1.19, m[1] * 0.6, m[2], i, 0.09 + 0.02 * i + s * 0.015); }); yield; }
      aRoom(c, 0.4);
    }],
    thud: [0.2, 1, function (c) { aGlide(c[0], 150, 74, 0.02, 1, 0.003, 0.035, 0.4); aHiss(c[0], 0, 420, 180, 0.02, 0.7, 0.6, 0.002, 0.022); }],
    drop: [0.75, 1, function (c) { aGlide(c[0], 1120, 430, 0.32, 1, 0.05, 0.24, 0.12); }],
    dive: [0.85, 1, function (c) { aGlide(c[0], 260, 760, 0.45, 1, 0.12, 0.22, 0.35); aGlide(c[0], 262, 768, 0.45, 0.6, 0.12, 0.22, 0.35); }],
    gravel: [0.36, 1, function (c) { for (var i = 0; i < 14; i++) aHiss(c[0], 1, 1500 + 900 * auR(), 1100, 0.02, 1.4, 0.55 + 0.4 * auR(), 0.001, 0.007, 0.012 * i + 0.01 * Math.abs(auR())); aHiss(c[0], 0, 420, 260, 0.1, 0.7, 0.5, 0.02, 0.06); }],
    splash: [0.7, 2, function* (c) { for (var s = 0; s < 2; s++) { aHiss(c[s], 0, 2600, 420, 0.08, 0.7, 1, 0.01, 0.1); aHiss(c[s], 1, 1500, 900, 0.1, 0.8, 0.5, 0.04, 0.09, 0.05); for (var i = 0; i < 5; i++) aGlide(c[s], 620 + 160 * i, 1150 + 120 * i, 0.03, 0.12, 0.004, 0.018, 0, 0.14 + 0.06 * i + 0.02 * s); yield; } }],
    skid: [0.55, 1, function (c) { aHiss(c[0], 1, 1180, 900, 0.2, 3.2, 1, 0.025, 0.12); aHiss(c[0], 1, 1900, 1500, 0.2, 4, 0.45, 0.03, 0.09); aHiss(c[0], 0, 420, 300, 0.2, 0.7, 0.35, 0.02, 0.1); }],
    /* horns: reeds with their tops rounded off, a third and a fourth in the key of the tune */
    honk: [0.5, 1, function* (c) { yield* aReed(c[0], [mHz(67), mHz(71)], 0.012, 0.16, 1700); aRoom(c, 0.3); }],
    horn: [1.05, 2, function* (c) { yield* aReed(c[0], [mHz(50), mHz(55), mHz(59) * 1.002], 0.05, 0.62, 950); yield* aReed(c[1], [mHz(50) * 1.003, mHz(55) * 0.998, mHz(59)], 0.05, 0.62, 950); aRoom(c, 0.5); }],
    thunder: [2.6, 2, function* (c) {
      for (var s = 0; s < 2; s++) { var d = c[s]; aHiss(d, 0, 900, 120, 0.08, 0.6, 1, 0.012, 0.16); for (var i = 0; i < 9; i++) aHiss(d, 0, 260 - i * 14, 90, 0.3, 0.7, 1.3 * Math.exp(-i * 0.22) * (1 + 0.3 * auR()), 0.05 + 0.02 * i, 0.16, 0.1 + i * 0.2 + s * 0.05), i % 2 && (yield); }
    }],
    /* the engine, one loop each; the speed of the loop is the engine speed. Two slightly different copies of every overtone, half orders for the
       lope, and each overtone breathes on its own, so no bare wave is left to buzz */
    engGas: [2, 1, function* (c) { yield* aMotor(c[0], 80, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10], [0.22, 1, 0.2, 0.85, 0.12, 0.5, 0.34, 0.2, 0.13, 0.08, 0.05, 0.03], 700, 0.16); }, 1],
    engDsl: [2, 1, function* (c) { yield* aMotor(c[0], 60, [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10], [0.5, 1, 0.45, 0.8, 0.35, 0.55, 0.22, 0.36, 0.22, 0.14, 0.08, 0.04], 900, 0.34); }, 1],
    engEv: [2, 1, function* (c) { yield* aMotor(c[0], 300, [1, 2, 3, 1.5, 5], [1, 0.32, 0.1, 0.12, 0.035], 1500, 0.5); }, 1],
    road: [3, 2, function* (c) { for (var s = 0; s < 2; s++, yield) aBed(c[s], function (t) { aHiss(t, 0, 420, 420, 1, 0.6, 1, 0.001, 99); aHiss(t, 1, 950, 950, 1, 0.5, 0.18, 0.001, 99); }); }, 1],
    /* rain: a soft hush with single drops in it, instead of white hiss */
    rain: [3, 2, function* (c) { for (var s = 0; s < 2; s++, yield) aBed(c[s], function (t) { aHiss(t, 1, 1500, 1500, 1, 0.45, 0.6, 0.001, 99); aHiss(t, 0, 700, 700, 1, 0.6, 0.35, 0.001, 99); for (var i = 0; i < 90; i++) aRing(t, 1500 + 900 * auR(), 0.16 + 0.12 * auR(), 0.0035, 0, (auR() + 1) * 1.6); }); }, 1],
    wind: [3, 1, function (c) { aBed(c[0], function (t) { for (var i = 0; i < t.length; i++) t[i] = auR(); }); }, 1]
  };
  var HALF = 'ep ld bs pd kick tom shot egun shell laser water flame boom whoosh fizz hurt crash thud drop dive splash skid honk horn thunder engGas engDsl engEv road rain wind'.split(' ');
  function* aReed(d, fs, att, len, top) {
    for (var q = 0; q < fs.length; q++) { var f = fs[q]; for (var h = 1; h * f < 4200; h++) { var a = 1 / Math.pow(h, 0.8) / (1 + Math.pow(h * f / top, 3)), w = 6.28318531 * h * f / auRate, c = 2 * Math.cos(w), y1 = Math.sin(q * h - w), y2 = Math.sin(q * h - 2 * w), y; for (var i = 0; i < d.length; i++) { y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * a; } } yield; }
    for (var i = 0, t; i < d.length; i++) { t = i / auRate; d[i] *= (t < att ? 0.5 - 0.5 * Math.cos(3.1416 * t / att) : 1) * (t > len ? Math.exp(-(t - len) / 0.045) : 1); }
  }
  function* aMotor(d, f, ord, amp, air, airK) {
    for (var i = 0; i < ord.length; i++) { var o = ord[i], p = auR() * 3; aHum(d, f * o, amp[i], p, 0.12, 2 + i % 5); aHum(d, f * o + (i % 2 ? 1 : -1.5), amp[i] * 0.2, p + 1.7, 0.3, 3 + i % 4); if (i % 4 === 3) yield; }
    var n = new Float32Array(d.length), w = 6.28318531 * Math.round(f * d.length / auRate) / d.length; aBed(n, function (t) { aHiss(t, 1, air, air, 1, 0.6, 1, 0.001, 99); });
    for (i = 0; i < d.length; i++) d[i] += n[i] * airK * (1 + 0.7 * Math.sin(i * w)) * 2;
  }
  /* one buffer being made. The long recipes stop now and then (yield), so that no single step holds up a frame */
  function auJob(key) {
    var ins = INS[key.slice(0, 2)], m = ins && +key.slice(2), r = ins && m ? ins : KIT[key] || FXR[key], c = [], i, n, J;
    if (!r) return null;
    /* what has nothing above 6 kHz is made and kept at half the rate: half the work, half the memory */
    J = { key: key, rate: HALF.indexOf(ins && m ? key.slice(0, 2) : key) >= 0 && auRate >= 44100 ? auRate / 2 : auRate, seed: 7919 + key.charCodeAt(0) * 131 + key.length * 17 + (m || key.charCodeAt(1)) * 7 };
    n = Math.round(r[0] * J.rate); for (i = 0; i < r[1]; i++) c.push(new Float32Array(n));
    J.it = (function* () {
      var it = r[2](c, m ? mHz(m) : 0); if (it) { yield* it; yield; }
      aDone(c, r[3]); if (n > 20000) yield;
      var b = (AC || auOff || (auOff = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100))).createBuffer(r[1], n, auRate);
      for (i = 0; i < r[1]; i++) b.getChannelData(i).set(c[i]);
      auMade++; auSmp[key] = b;
    })();
    return J;
  }
  /* work on it for so many milliseconds; true when it is done */
  function auRun(J, ms) {
    var full = auRate, t0 = performance.now(), d = false; auRate = J.rate; auSeed = J.seed;
    try { do d = J.it.next().done; while (!d && performance.now() - t0 < ms); } finally { J.seed = auSeed; auRate = full; }
    auMs += performance.now() - t0; return d;
  }
  var auNowJob = null;
  /* a buffer needed now: made at once if the list has not come to it yet */
  function auMake(key) {
    if (auSmp[key]) return auSmp[key];
    var J = auNowJob && auNowJob.key === key ? auNowJob : auJob(key); if (!J) return null;
    auRun(J, 1e9); if (J === auNowJob) auNowJob = null; return auSmp[key];
  }
  function auWant(key, first) { if (!auSmp[key] && auQ.indexOf(key) < 0) { if (first) auQ.unshift(key); else auQ.push(key); } }
  /* everything the effects are made of is computed ahead, from the title on, not only after the first touch: the first blast used to be
     computed on the spot when the run began soon after it. The notes of the jingles too: without the music nothing else asks for them,
     and the first right answer had to wait for a dozen (1.7.1) */
  var auOff = null, auAsked = false;
  function auAhead() {
    if (auAsked) return; auAsked = true;
    if (!AC && !auMade) auRate = 48000;   /* the usual rate; at another one the browser converts as it plays */
    for (var k in FXR) auWant(k);
    [['bl', 70, 95], ['ep', 45, 85], ['mb', 60, 95], ['ld', 70, 85]].forEach(function (r) { for (var z = r[1]; z <= r[2]; z += 5) auWant(r[0] + z); });
    auWant('swish'); auWant('shak');
  }
  /* so many milliseconds of the list at a time */
  function auPump(ms) {
    if (!auNowJob && !auQ.length) return; var t0 = performance.now(), k;
    do { if (!auNowJob) { k = auQ.shift(); if (!auSmp[k]) auNowJob = auJob(k); } if (auNowJob && auRun(auNowJob, ms - (performance.now() - t0))) auNowJob = null; } while (auQ.length && performance.now() - t0 < ms);
  }

  /* ---- playing ---- */
  /* one buffer, once. o: gain, rate, pan, at (start time), len (cut short after), rel (how softly) */
  function auPlay(buf, bus, gain, rate, at, pan, len, rel) {
    var c = AU.ac, s = c.createBufferSource(), g = c.createGain(), end;
    s.buffer = buf; if (rate !== 1) s.playbackRate.value = rate; g.gain.value = gain; s.connect(g);
    if (pan && c.createStereoPanner) { var p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus.n); } else g.connect(bus.n);
    end = at + buf.duration / rate;
    if (len && at + len < end) { g.gain.setValueAtTime(gain, at + len); g.gain.setTargetAtTime(0, at + len, rel || 0.05); end = Math.min(end, at + len + (rel || 0.05) * 7); s.start(at); s.stop(end); }
    else s.start(at);
    return { s: s, g: g, e: end };
  }
  /* a pitched note: the nearest buffer of the instrument, at the speed that gives the pitch */
  function auZone(m) { return 30 + Math.round((m - 30) / 5) * 5; }
  function auNote(ins, m, bus, gain, at, len, rel, pan) {
    var z = auZone(m), b = auSmp[ins + z]; if (!b) { if (bus !== AU.jin && !auSim) { auWant(ins + z, true); return null; } b = auMake(ins + z); }
    return auPlay(b, bus, gain, Math.pow(2, (m - z) / 12), at, pan, len, rel);
  }

  /* ---- effects ---- */
  var SFX_GAP = { shot: 0.07, shell: 0.12, zap: 0.12, laser: 0.1, water: 0.14, flame: 0.16, hit: 0.06, boom: 0.09, pickup: 0.05, egun: 0.12, drop: 0.35, crash: 0.25, alarm: 1.4, gravel: 0.3, rocket: 0.3, chime: 2, splash: 0.4, thud: 0.07, thunder: 2, skid: 0.5, horn: 3, honk: 1.5, screech: 0.5, click: 0.03 };
  /* the plain ones: [buffer, level, speed]. Weapons are the quietest: they never stop */
  var FXV = {
    click: ['click', 0.206, 1], shot: ['shot', 0.0965, 1], shell: ['shell', 0.167, 1], zap: ['zap', 0.116, 1], laser: ['laser', 0.0768, 1], water: ['water', 0.0812, 1], flame: ['flame', 0.127, 1], hit: ['hit', 0.0905, 1],
    missile: ['whoosh', 0.109, 1.25], hurt: ['hurt', 0.348, 1], crash: ['crash', 0.331, 1], egun: ['egun', 0.0966, 1], drop: ['drop', 0.0573, 1], rocket: ['fizz', 0.146, 1], dive: ['dive', 0.0604, 1], gravel: ['gravel', 0.243, 1],
    splash: ['splash', 0.363, 1], thud: ['thud', 0.189, 1], screech: ['skid', 0.147, 1.18], horn: ['horn', 0.169, 1], thunder: ['thunder', 0.299, 1], skid: ['skid', 0.15, 1], nitro: ['whoosh', 0.21, 0.8]
  };
  var FXJ = { correct: 0.485, wrong: 0.359, ask: 0.597, cycle: 0.778, pickup: 0.698, item: 0.535, buy: 0.57, go: 0.671, win: 0.351, record: 0.369, fail: 0.396, skill: 0.561, heal: 0.567, warn: 1.11, alarm: 0.579, chime: 0.523, siren: 0.992, honk: 0.993 };   /* the ones made of notes: their level */
  var FX_MINOR = { shot: 1, hit: 1, egun: 1, water: 1, flame: 1, laser: 1, gravel: 1, zap: 1 };   /* first to go when many sound at once */
  /* the notes of the chord being played (G major when there is no music), going up from lo */
  function auTones(lo, n) {
    var b = AU.song.bars, t = auNow() + 0.03, c = CHD.G6, i, out = [], m;
    if (AU.mus.v > 0) for (i = 0; i < b.length; i++) if (b[i][0] <= t) c = b[i][1];
    for (m = lo; out.length < n; m++) for (i = 0; i < c.length; i++) if ((m - c[i]) % 12 === 0) { if (!out.length || m - out[out.length - 1] > 2) out.push(m); break; }
    return out;
  }
  /* the n-th half step of the beat from now on; without music a steady quick run */
  function auBeat(n) { var t = auNow(), s = AU.song, h = s.sd / 2; if (!(AU.mus.v > 0) || !s.next) return t + 0.008 + n * 0.07; return n ? s.next - Math.floor((s.next - t - 0.035) / h) * h + (n - 1) * h : t + 0.004; }
  /* where: how far to the side (m) and how far ahead (m, negative) it happens; without it, in the middle */
  function sfx(name, k, dx, dz) {
    if (!AU || (!probing && !fxOK())) return;
    var now = auNow(), gap = SFX_GAP[name] || 0, G = AU.last, i;
    /* a bigger blast gets through the gap (1.5): the small impact pop of a missile used to swallow the explosion of the kill it caused */
    if (gap && G[name] !== undefined && now - G[name] < gap && !(name === 'boom' && (k || 1) > (AU.lastK.boom || 1))) return;
    for (i = AU.busy.length - 1; i >= 0; i--) if (AU.busy[i].e < now) AU.busy.splice(i, 1);
    if (AU.busy.length > (FX_MINOR[name] ? 14 : name === 'click' ? 99 : 30)) return;
    G[name] = now; AU.lastK[name] = k || 1; auTo(AU.sfx, 1, 0.004);
    var pan = dx ? clamp(dx / 13, -0.65, 0.65) : 0, far = dz ? 1 / (1 + Math.abs(dz) / 55) : 1, V = FXV[name], N = [], J = (FXJ[name] || 1), j;
    /* one note of a jingle: instrument, pitch, half steps from now, level, length */
    function n(ins, m, b, v, len) { N.push(auNote(ins, m, AU.jin, v * far * J, auBeat(b), len, 0.06, pan)); }
    try {
      if (V) N.push(auPlay(auMake(V[0]), AU.sfx, V[1] * far * (0.88 + 0.24 * Math.random()), V[2] * (0.95 + 0.1 * Math.random()), now + 0.003, pan || (FX_MINOR[name] ? (Math.random() - 0.5) * 0.2 : 0)));
      if (name === 'boom') { i = k || 1; N.push(auPlay(auMake('boom'), AU.sfx, Math.min(0.32, 0.16 + 0.12 * i) * far, (1.28 - 0.3 * Math.min(1.6, i)) * (0.94 + 0.12 * Math.random()), now + 0.003, pan)); if (i > 1.2 && far > 0.5) auDuck(0.8, 0.15, 0.3); }
      else if (name === 'correct') {
        /* the reward: a run up the chord, higher and fuller as right answers follow each other */
        i = k || 1; j = auTones(i >= 5 ? 70 : i >= 3 ? 72 : 73, i >= 5 ? 6 : i >= 3 ? 5 : 4);   /* never above 1.6 kHz: that is where a tablet speaker is shrillest */
        j.forEach(function (m, q) { var top = q === j.length - 1; n('bl', m, q, top ? 0.26 : 0.17 + 0.015 * q); if (q % 2 === 0 || top) n('ep', m - 12, q, 0.13, top ? 0 : 0.12); });
        n('ep', j[0] - 24, 0, 0.12); if ((k || 1) >= 3) N.push(auPlay(auMake('swish'), AU.sfx, 0.035 * J, 1.2, auBeat(j.length - 1)));
        auDuck(0.62, 0.42, 0.3); AU.lift = now + 2.4;
      }
      else if (name === 'wrong') { j = auTones(62, 3); n('mb', j[1], 0, 0.3); n('ep', j[1], 0, 0.12, 0.16); n('mb', j[0], 3, 0.3); n('ep', j[0], 3, 0.13, 0.4); auDuck(0.6, 0.55, 0.45); }
      else if (name === 'ask') { j = auTones(81, 2); n('mb', j[0], 0, 0.1); n('bl', j[1], 2, 0.09); }
      else if (name === 'cycle') { j = auTones(76, 2); n('mb', j[0], 0, 0.085); n('mb', j[1], 1, 0.075); auDuck(0.8, 0.5, 0.5); }
      else if (name === 'pickup') { AU.coin = now - AU.coinT < 1.6 ? Math.min(5, AU.coin + 1) : 0; AU.coinT = now; j = auTones(76, 7); n('mb', j[AU.coin], 0, 0.16); n('bl', j[AU.coin + 1], 1, 0.09); }   /* picked up in a row, they climb */
      else if (name === 'item') { j = auTones(74, 3); n('mb', j[0], 0, 0.17); n('bl', j[1], 1, 0.13); n('bl', j[2], 2, 0.15); }
      else if (name === 'buy') { j = auTones(79, 3); n('mb', j[0], 0, 0.16); n('bl', j[1], 1, 0.12); n('bl', j[2], 2, 0.16); N.push(auPlay(auMake('shak'), AU.sfx, 0.08 * J, 1.1, auBeat(1))); }
      else if (name === 'skill') { j = auTones(67, 4); j.forEach(function (m, q) { n('ep', m, q, 0.14, q < 3 ? 0.1 : 0.5); }); N.push(auPlay(auMake('whoosh'), AU.sfx, 0.12 * J, 1.1, now)); }
      else if (name === 'heal') { j = auTones(67, 4); j.forEach(function (m, q) { n('ep', m, q * 2, 0.13, 0.5); }); n('bl', j[3] + 12, 7, 0.09); }
      else if (name === 'go') { n('ep', 74, 0, 0.17, 0.12); n('ep', 79, 2, 0.2); n('bl', 86, 2, 0.1); }
      else if (name === 'warn') { j = auTones(74, 2); n('ld', j[0], 0, 0.09, 0.11); n('ld', j[1], 0, 0.045, 0.11); n('ld', j[0], 3, 0.09, 0.13); n('ld', j[1], 3, 0.045, 0.13); auDuck(0.75, 0.4); }
      else if (name === 'alarm') { j = auTones(69, 2); n('mb', j[1], 0, 0.15); n('mb', j[0], 2, 0.13); }
      else if (name === 'chime') { n('bl', 83, 0, 0.12); n('bl', 79, 4, 0.12); }
      else if (name === 'siren') { [79, 74, 79, 74].forEach(function (m, q) { n('ld', m, q * 3, 0.085, 0.16); }); }
      else if (name === 'honk') { N.push(auPlay(auMake('honk'), AU.sfx, 0.12 * J, 1, now, pan), auPlay(auMake('honk'), AU.sfx, 0.12 * J, 1, now + 0.2, pan)); }
      /* the results close the tune: a cadence in its key, on their own time (the drive has just faded) */
      else if (name === 'win' || name === 'record') {
        var rec = name === 'record', q0 = now + 0.12, tn = 0.11;
        (rec ? [[74, 0], [76, 1], [79, 2], [83, 4], [81, 6], [83, 7], [86, 8]] : [[74, 0], [79, 1], [83, 2], [81, 4], [83, 5], [86, 6]]).forEach(function (a, q, l) { N.push(auNote('ep', a[0], AU.jin, 0.2 * J, q0 + a[1] * tn, q === l.length - 1 ? 0 : tn * 1.6, 0.07)); N.push(auNote('bl', a[0] + (q === l.length - 1 ? 12 : 0), AU.jin, 0.1 * J, q0 + a[1] * tn)); });
        (rec ? [['C9', 0], ['D9', 4], ['G6', 8]] : [['D9', 0], ['G6', 6]]).forEach(function (a) { CHD[a[0]].forEach(function (m, q) { N.push(q ? auNote('ep', m, AU.jin, 0.085 * J, q0 + a[1] * tn + q * 0.008, a[1] < (rec ? 8 : 6) ? 0.34 : 0, 0.1) : auNote('bs', m, AU.jin, 0.3 * J, q0 + a[1] * tn, a[1] < (rec ? 8 : 6) ? 0.34 : 0.8, 0.12)); }); });
        if (rec) N.push(auPlay(auMake('swish'), AU.sfx, 0.09 * J, 1, q0 + 8 * tn));
      }
      else if (name === 'fail') { [[79, 0], [76, 2], [74, 4], [71, 7]].forEach(function (a) { N.push(auNote('ep', a[0], AU.jin, 0.17 * J, now + 0.1 + a[1] * 0.13, 0.34, 0.14)); }); [['C9', 0], ['G6', 7]].forEach(function (a) { CHD[a[0]].forEach(function (m, q) { N.push(auNote(q ? 'ep' : 'bs', m, AU.jin, (q ? 0.07 : 0.24) * J, now + 0.1 + a[1] * 0.13 + q * 0.012, a[1] ? 0 : 0.8, 0.12)); }); }); }
      if (name === 'nitro' || name === 'horn' || name === 'thunder' || name === 'crash') auDuck(0.78, 0.25, 0.4);
    } catch (e) {}
    for (i = 0; i < N.length; i++) if (N[i]) AU.busy.push(N[i]);
  }

  /* ---- engine and weather ---- */
  function auLoop(key, bus, type, f, q) {
    var c = AU.ac, s = c.createBufferSource(), g = c.createGain(), o = { s: s, n: g, p: g.gain, v: 0, r: { p: s.playbackRate, v: 1 } };
    s.buffer = auMake(key); s.loop = true; g.gain.value = 0; g.connect(bus.n);
    if (type) { var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); o.f = { p: b.frequency, v: f }; } else s.connect(g);
    s.start(auNow(), Math.random() * s.buffer.duration * 0.9); return o;
  }
  /* engine note follows the powertrain: an electric motor whines up smoothly with speed, a combustion engine climbs and drops through its gears.
     Kept low: it is the one sound that never stops */
  function engineSound(on, car, v, use) {
    if (!AU) return;
    var s = car.spec, ev = s.fuel === 'ev', heavy = s.kg > 4000, kind = ev ? 'engEv' : heavy || s.fuel === 'diesel' ? 'engDsl' : 'engGas', E = AU.eng, f, g, t = auNow(), snd = on && (probing || (!muted && sfxOn));
    if (!snd && !E) return;
    if (!E || E.kind !== kind) {
      if (E) { auTo(E, 0, 0.04); E.s.stop(t + 0.3); }
      E = AU.eng = auLoop(kind, AU.air, 'lowpass', 400, 0.5); E.kind = kind; E.gear = 0; E.dip = 0;
      if (!AU.road) AU.road = auLoop('road', AU.air);
    }
    if (ev) f = (140 + v * 5.2) / 300;
    else {
      var gears = heavy ? 6 : 7, span = car.vmax / gears * 1.12;
      if (v > (E.gear + 1) * span && E.gear < gears - 1) { E.gear++; E.dip = t + 0.11; } else if (v < (E.gear - 0.14) * span && E.gear > 0) E.gear--;   /* changes down a little later than up, so it does not hunt between two gears */
      f = (heavy ? 66 : s.fuel === 'diesel' ? 84 : 108) * (0.58 + 0.38 * clamp((v - E.gear * span) / span, 0, 1) + 0.012 * E.gear) / (kind === 'engGas' ? 80 : 60);
    }
    g = !snd ? 0 : ev ? 0.014 + use * 0.016 + v * 0.0002 : (kind === 'engGas' ? 0.05 : 0.055) * (0.6 + 0.4 * use) * (t < E.dip ? 0.5 : 1);
    auTo(E, g, snd ? 0.07 : 0.05); auTo(E.r, f, ev ? 0.12 : 0.05); auTo(E.f, ev ? 900 + v * 16 : 420 + use * 560 + v * 6, 0.1);
    auTo(AU.road, snd ? 0.05 * Math.pow(clamp(v / 45, 0, 1.2), 1.6) : 0, 0.2);
  }
  /* the engine note is a continuous tone: it has to be cut when the game is paused, and everything stops while the page is in the background */
  function engineOff() { if (AU && AU.eng) { auTo(AU.eng, 0, 0.05); auTo(AU.road, 0, 0.05); } ambience(0, 0, 0); }
  /* weather and road noise: three looping beds (rain, wind, tyres on a loose surface) whose levels follow the scene */
  function ambience(rain, wind, rumble) {
    if (!AU) return;
    if (!sfxOn && !probing) { rain = 0; wind = 0; rumble = 0; }
    var A = AU.amb;
    if (!A) { if (!(rain || wind || rumble)) return; A = AU.amb = { rain: auLoop('rain', AU.air), wind: auLoop('wind', AU.air, 'bandpass', 420, 0.9), rum: auLoop('road', AU.air, 'lowpass', 260, 0.7) }; }
    auTo(A.rain, rain * 0.075, 0.3);
    auTo(A.wind, wind * 0.075, 0.35); auTo(A.wind.f, 300 + wind * 380, 0.5);
    auTo(A.rum, rumble * 0.22, 0.1);
  }

  /* ---------- the score ----------
     「한울 드라이브」, G major. Chords: the lowest number is the bass, the rest the hand of the electric piano (half tones, 60 = middle C) */
  var CHD = {
    C9: [36, 55, 59, 62, 64], D11: [38, 57, 60, 64, 67], D9: [38, 57, 60, 64, 66], Bm7: [35, 57, 59, 62, 66], Em9: [40, 55, 59, 62, 66], Am11: [33, 55, 60, 62, 64], G9: [43, 54, 57, 59, 62], G6: [43, 52, 57, 59, 62],
    Dm9: [38, 53, 57, 60, 64], G13: [43, 53, 57, 59, 64], B7: [35, 57, 59, 63, 66], Cm7: [36, 55, 58, 63, 67], A13: [33, 55, 59, 61, 66]
  };
  /* eight bars each. c: the chords (two in a bar: a/b), m: the tune, note:length in sixteenths, - is a rest */
  var SONG = {
    /* the verse: a call that climbs, answered by a step down, over the road */
    A: { c: 'C9 D9 Bm7 Em9 Am11 D11 G6 Dm9/G13', m: ['E5:3 G5:3 B5:4 A5:2 G5:4', 'A5:3 F#5:3 D5:8 E5:2', 'F#5:3 D5:3 A5:4 F#5:2 D5:4', 'G5:6 F#5:2 E5:6 D5:2', 'C5:3 E5:3 G5:4 E5:2 B4:4', 'A4:3 D5:3 E5:4 D5:2 E5:2 G5:2', 'B5:6 A5:2 G5:8', '-:10 D5:2 E5:2 G5:2'] },
    a: { c: 'C9 D9 Bm7 Em9 Am11 D11 G6 Dm9/G13', m: ['E5:3 G5:3 B5:4 C6:2 B5:4', 'A5:3 F#5:3 A5:6 B5:2 A5:2', 'D6:3 B5:3 A5:4 F#5:2 A5:4', 'B5:6 A5:2 G5:4 E5:2 F#5:2', 'G5:3 E5:3 C5:4 E5:2 G5:4', 'A5:3 G5:3 E5:4 G5:2 A5:4', 'G5:12 -:4', '-:4 A5:2 B5:2 D6:4 B5:2 A5:2'] },
    /* the chorus: the long high notes everyone hums */
    B: { c: 'C9 B7 Em9 Dm9/G13 C9 Cm7 Bm7/Em9 Am11/D11', m: ['B5:6 A5:2 G5:4 A5:2 B5:2', 'A5:6 F#5:2 F#5:4 D#5:4', 'G5:6 F#5:2 E5:4 B4:2 D5:2', 'F5:6 E5:2 D5:4 -:2 G5:2', 'B5:6 C6:2 D6:4 B5:4', 'Bb5:6 C6:2 G5:8', 'A5:3 F#5:3 D5:2 G5:3 F#5:3 E5:2', 'E5:4 G5:4 A5:4 G5:2 A5:2'] },
    b: { c: 'C9 B7 Em9 Dm9/G13 C9 Cm7 Am11/D11 G6', m: ['B5:6 A5:2 G5:4 A5:2 B5:2', 'A5:6 F#5:2 B5:4 A5:4', 'G5:6 F#5:2 E5:4 B4:2 D5:2', 'F5:6 E5:2 D5:4 -:2 G5:2', 'B5:6 C6:2 D6:4 E6:4', 'D6:2 C6:4 Bb5:2 G5:8', 'G5:3 E5:3 C5:2 D5:3 E5:3 A5:2', 'G5:12 -:4'] },
    /* the bridge: the road opens, the drums step back */
    C: { c: 'Am11 Bm7 C9 D11 Am11 B7 Em9/A13 D11/D9', m: ['E5:8 C5:6 D5:2', 'F#5:8 D5:6 E5:2', 'G5:8 E5:6 F#5:2', 'A5:12 -:4', 'C6:6 B5:2 A5:8', 'B5:6 A5:2 F#5:8', 'G5:6 F#5:2 E5:4 F#5:4', 'G5:8 A5:4 -:4'] },
    /* four bars to set off */
    I: { c: 'C9 D11 G6 G13', m: ['-:16', '-:16', '-:16', '-:10 D5:2 E5:2 G5:2'] }
  };
  var FORM = { drive: ['I', 'A', 'a', 'B', 'b', 'C', 'a', 'B', 'b'], menu: ['A', 'C', 'a', 'b'] };
  /* kit patterns, one figure a sixteenth: how hard it is hit. kick, snare, hat, open hat, shaker */
  var BEAT = {
    I: ['9.....5.9.......', '....6.......6...', '..5...5...5...5.', '................', '3232323232323232'],
    A: ['9.....5.8.4.....', '....8.......8..2', '5.6.5.6.5.6.5.63', '................', '2131213121312131'],
    B: ['9...7..38...7.4.', '....8..2....8...', '5.3.5.3.5.3.5.3.', '..5...5...5...5.', '3151315131513151'],
    C: ['8.........4.....', '........6.......', '................', '................', '3142314231423142']
  };
  BEAT.a = BEAT.A; BEAT.b = BEAT.B;
  /* where the bass and the piano hand fall: [step, what, length, level]. Bass: 0 root, 12 octave, 7 fifth, -1 a step into the next bar's root */
  var BASS = { A: [[0, 0, 3, 1], [3, 0, 2, 0.6], [6, 12, 2, 0.75], [8, 0, 2, 0.95], [11, 0, 1, 0.5], [12, 7, 2, 0.8], [14, -1, 2, 0.75]], B: [[0, 0, 2, 1], [2, 12, 1, 0.55], [4, 0, 2, 0.85], [6, 12, 2, 0.7], [8, 0, 2, 1], [10, 12, 1, 0.55], [11, 0, 1, 0.6], [12, 0, 2, 0.85], [14, -1, 2, 0.8]], C: [[0, 0, 7, 0.9], [8, 7, 3, 0.6], [11, 12, 4, 0.65]] };
  var HAND = { A: [[[0, 5, 0.9], [7, 2, 0.6], [10, 4, 0.75]], [[0, 3, 0.8], [3, 3, 0.65], [10, 5, 0.8]]], B: [[[0, 3, 0.95], [3, 2, 0.6], [6, 4, 0.85], [11, 4, 0.75]], [[0, 3, 0.9], [3, 2, 0.6], [8, 3, 0.8], [11, 4, 0.75]]], C: [[[0, 14, 0.85]], [[0, 10, 0.8], [10, 5, 0.6]]] };
  BASS.a = BASS.I = BASS.A; BASS.b = BASS.B; HAND.a = HAND.I = HAND.A; HAND.b = HAND.B;
  /* who plays: hand, tune in the verse, tune in the chorus, running figure */
  var BAND = { city: ['ep', 'ep', 'ld', 'pk'], folk: ['pk', 'pk', 'ld', 'mb'], snow: ['ep', 'bl', 'ld', 'bl'], sea: ['pk', 'mb', 'ld', 'mb'] };
  var BAND_OF = { country: 'folk', offroad: 'folk', mountain: 'folk', creek: 'folk', snow: 'snow', coast: 'sea', coastE: 'sea' };
  var MIX = { ep: 0.115, pk: 0.15, bl: 0.09, mb: 0.13, ld: 0.058, bs: 0.1, pd: 0.05, kick: 0.16, snare: 0.22, clap: 0.15, rim: 0.17, hat: 0.13, open: 0.12, shak: 0.095, tom: 0.14, swish: 0.075, rise: 0.055 };
  var auScore = {};
  function noteNum(s) { var o = +s.slice(-1), p = s.slice(0, -1); return 12 * (o + 1) + { C: 0, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, A: 9, Bb: 10, B: 11 }[p]; }
  /* a section written out once as what sounds on each step: [kind, instrument or drum, pitch, length, level] */
  function auWrite(sec, band, calm) {
    var key = sec + band + (calm ? 'c' : ''), S = SONG[sec], B = BAND[band], bars = S.c.split(' '), ev = [], tune = [], i, j, k, st, ch;
    if (auScore[key]) return auScore[key];
    for (i = 0; i < bars.length * 16; i++) { ev.push([]); tune.push(0); }
    bars = bars.map(function (b) { b = b.split('/'); return [CHD[b[0]], CHD[b[1] || b[0]]]; });
    var ch0 = 'Bb'.indexOf(sec) >= 0, lead = B[ch0 && !calm ? 2 : 1];
    if (calm && lead === 'pk') lead = 'ep';
    S.m.forEach(function (line, bar) {
      st = bar * 16;
      line.split(' ').forEach(function (w) {
        var p = w.split(':'), len = +p[1], m;
        if (p[0] !== '-') { m = noteNum(p[0]); for (j = 0; j < len; j++) tune[st + j] = m; ev[st].push(['ld', lead, m, len, (st % 4 === 0 ? 1 : 0.86) * (len < 3 ? 0.85 : 1)]); if (ch0 && !calm) ev[st].push(['ld', B[1], m - (B[1] === 'bl' ? 0 : 12), len, 0.28]); }
        st += len;
      });
    });
    /* the hand leaves out a note that would rub against the tune (a half tone under it) */
    function clear(m, a, len) { for (var q = a; q < a + len && q < tune.length; q++) if (tune[q] && (tune[q] - m) % 12 === 1) return false; return true; }
    for (i = 0; i < bars.length; i++) {
      st = i * 16;
      if (calm) {
        for (k = 0; k < (bars[i][0] === bars[i][1] ? 1 : 2); k++) { ch = bars[i][k]; j = bars[i][0] === bars[i][1] ? 16 : 8; ev[st + k * 8].push(['bs', 'bs', ch[0] + (ch[0] < 36 ? 12 : 0), 7, 0.6]); if (j > 8) ev[st + 10].push(['bs', 'bs', ch[0] + (ch[0] < 36 ? 19 : 7), 5, 0.36]); for (var q = 1; q < 5; q++) if (clear(ch[q], st + k * 8, j)) ev[st + k * 8].push(['pd', 'pd', ch[q], j, 1]); }
        for (k = 0; k < 8; k++) { ch = bars[i][k >> 2]; j = [1, 2, 3, 4, 2, 3, 4, 3][k]; if (clear(ch[j] + 12, st + k * 2, 2)) ev[st + k * 2].push(['ar', B[0] === 'pk' ? 'pk' : 'ep', ch[j] + (j < 2 ? 12 : 0), 3, 0.42 + (k % 4 ? 0 : 0.12)]); }
      } else {
        BASS[sec].forEach(function (b) { ch = bars[i][b[0] >> 3]; var nx = (bars[i + 1] || bars[0])[0][0], m = b[1] === -1 ? nx + (nx > ch[0] ? -1 : 2) : ch[0] + b[1]; if (b[1] === -1 && nx + 2 > 45) m = nx - 1; if (m > 50) m -= 12; ev[st + b[0]].push(['bs', 'bs', m, b[2], b[3]]); });
        HAND[sec][i % 2].forEach(function (h) { ch = bars[i][h[0] >> 3]; for (k = 1; k < 5; k++) if (clear(ch[k], st + h[0], h[1])) ev[st + h[0]].push(['ky', B[0], ch[k], h[1], h[2] * (k === 1 ? 0.8 : 1), k]); });
        /* the running figure: up and down the chord, an octave above the hand; for a run of right answers and the second time through */
        for (k = 0; k < 16; k++) { ch = bars[i][k >> 3]; j = [1, 3, 2, 4, 3, 2, 4, 1][k % 8]; if (k % 4 !== 3 && clear(ch[j] + 12, st + k, 2)) ev[st + k].push(['ar', B[3], ch[j] + 12, 2, k % 4 ? 0.36 : 0.5]); }
      }
    }
    return (auScore[key] = { ev: ev, bars: bars, n: bars.length * 16 });
  }
  /* the run as the score sees it: read from the game's own variables, so nobody has to call the music */
  var auM = { ask: false, combo: 0, night: false, fast: false, late: false, wet: false, band: 'city', hot: false, pause: false, end: false, music: 'off' };
  function auMood() {
    if (auSim) return auSim;
    var on = mode === 'play' && !!quiz;
    auM.ask = on && quiz.phase === 'ask'; auM.combo = on ? quiz.combo : 0; auM.night = !!mission && mission.time === 'night'; auM.late = !!mission && mission.time === 'sunset'; auM.wet = !!weather && weather.key !== 'clear';
    auM.band = (region && BAND_OF[region.key]) || 'city'; auM.hot = on && !!(boss || (buff && buff.nitro > 1.5)); auM.fast = on && (runKind === 'race' || runKind === 'ta' || mission.goal === 'rush'); auM.pause = !!paused; auM.end = mode === 'result';
    auM.music = muted || !musicOn ? 'off' : musMode;
    return auM;
  }
  /* the kit, the filter and the levels move with the run at once; the notes themselves are chosen a moment ahead */
  function auShape(M, now) {
    var A = AU, up = now < A.lift && !M.pause, on = M.music !== 'off', dr = M.music === 'drive', cut;
    cut = M.pause ? 900 : dr ? (up || M.hot ? 12000 : M.ask ? (M.night ? 1900 : 2600) : M.night ? 5200 : 9000) * (M.wet && !up ? 0.85 : 1) : M.night ? 4200 : 6500;
    auTo(A.cut, cut, M.ask ? 0.35 : 0.12);
    auTo(A.dr, (M.ask && !up ? 0.65 : 1.25) * (M.night ? 0.72 : 1) * (dr ? 1 : 0.55), M.ask ? 0.25 : 0.08);
    auTo(A.ld, M.ask && !up ? 0.68 : up ? 1.12 : 1, M.ask ? 0.3 : 0.08);
    auTo(A.mus, on ? (M.pause ? 0.32 : 0.7) : 0, on ? 0.06 : 0.03);
    auTo(A.wet, on ? (M.pause ? 0.12 : 0.21) : 0, on ? 0.06 : 0.03);
  }
  function auStep(now) {
    var A = AU, M = auMood(), S = A.song, i, e;
    auTo(A.sfx, sfxOn || probing ? 1 : 0, 0.02); auTo(A.air, sfxOn || probing ? 1 : 0, 0.02);
    auShape(M, now);
    /* switched off: the notes already queued fade out at once instead of ringing on for a second and more (1.5) */
    if (M.music === 'off') { if (S.mode) { auHush(now); S.mode = ''; } S.next = 0; return; }
    if (S.mode !== M.music) {
      /* another part of the game: what is playing fades, then the new part starts from its beginning. After a run the closing jingle has the air first */
      if (S.mode) auHush(now);
      S.hold = Math.max(now + (S.mode && M.end ? 2.5 : 0.12), A.hushed + 0.45); S.mode = M.music; S.step = 0; S.sec = 0; S.pass = 0; S.next = 0; S.bars.length = 0; S.ready = false; A.lift = 0;
    }
    if (now < S.hold) return;
    var F = FORM[S.mode], calm = S.mode !== 'drive', W = auWrite(F[S.sec], M.band, calm);
    if (!S.ready && !auReady(W, calm, now - S.hold)) return;   /* the first bars wait for their instruments, two seconds at most */
    if (S.next < now) { S.next = now + 0.06; A.fade.p.cancelScheduledValues(now); A.fade.p.setValueAtTime(1, now); A.fade.v = 1; }
    if (S.next > now + 0.4) return;
    for (i = A.notes.length - 1; i >= 0; i--) if (A.notes[i].e < now) A.notes.splice(i, 1);
    while (S.next < now + 0.4) {   /* 0.4 s ahead, and a timer ticks it too (below): a slow frame no longer drops notes */
      W = auWrite(F[S.sec], M.band, calm);
      if (S.step % 8 === 0) { S.bars.push([S.next, W.bars[S.step >> 4][(S.step >> 3) & 1]]); if (S.bars.length > 6) S.bars.shift(); }
      e = W.ev[S.step]; for (i = 0; i < e.length; i++) auVoice(e[i], M, S.next + (S.step % 2 ? S.sd * 0.1 : 0), S, calm);
      auDrums(F[S.sec], S.step, W.n, M, S.next + (S.step % 2 ? S.sd * 0.1 : 0), S, calm);
      auTempo(S, 15 / (calm ? 84 : (M.night ? 106 : M.late ? 112 : 117) + (M.fast ? 6 : 0))); S.next += S.sd;
      if (++S.step >= W.n) { S.step = 0; if (++S.sec >= F.length) { S.sec = calm ? 0 : 1; S.pass++; } auWrite(F[S.sec], M.band, calm).ev.forEach(auNeed); }
    }
  }
  function auTempo(S, sd) { if (sd === S.sd) return; S.sd = sd; [AU.eL, AU.eR].forEach(function (p) { p.setTargetAtTime(sd * 3, auNow(), 0.05); }); }
  function auNeed(list) { list.forEach(function (e) { auWant(e[1] + auZone(e[2])); }); }
  function auReady(W, calm, waited) {
    var S = AU.song, i, j, e, miss = false;
    if (!S.asked) { S.asked = true; W.ev.forEach(auNeed); (calm ? ['shak', 'rim', 'kick'] : ['kick', 'snare', 'clap', 'rim', 'hat', 'shak', 'open', 'tom', 'swish', 'rise']).forEach(function (k) { auWant(k, true); }); auQ.sort(function (a, b) { return (FXR[a] ? 1 : 0) - (FXR[b] ? 1 : 0); }); }
    if (auSim) { while (auQ.length) auMake(auQ.shift()); }
    for (i = 0; i < W.ev.length && !miss; i++) for (j = 0; j < W.ev[i].length; j++) { e = W.ev[i][j]; if (!auSmp[e[1] + auZone(e[2])]) { miss = true; break; } }
    if (miss && waited < 2) return false;
    S.ready = true; S.asked = false; return true;
  }
  /* the tune leaves: 0.2 s down, then its players are stopped, so none of them comes back with the next part */
  function auHush(now) { var A = AU; A.hushed = now; A.fade.p.cancelScheduledValues(now); A.fade.p.setTargetAtTime(0, now, 0.07); A.fade.v = 0; A.notes.forEach(function (b) { try { b.s.stop(now + 0.42); } catch (e) {} }); A.notes.length = 0; }
  function auVoice(e, M, t, S, calm) {
    var A = AU, kind = e[0], v = e[4] * MIX[e[1]], len = e[3] * S.sd, o;
    if (kind === 'ar' && !calm) { if (!(M.combo >= 3 || M.hot || S.pass > 0 || (S.sec > 5 && !M.ask))) return; v *= M.ask ? 0.6 : 1; }
    if (kind === 'ky') { t += (e[5] - 1) * (e[1] === 'pk' ? 0.012 : 0.003); if (M.ask) v *= 0.85; }
    if (kind === 'pd') { o = auNote('pd', e[2], A.ky, 0.0001, t, len, 0.35); if (o) { o.s.loop = true; o.g.gain.cancelScheduledValues(0); o.g.gain.setValueAtTime(0, t); o.g.gain.linearRampToValueAtTime(v, t + 0.5); o.g.gain.setTargetAtTime(0, t + len, 0.3); o.s.stop(t + len + 2); o.e = t + len + 2; A.notes.push(o); } return; }
    if (calm && kind === 'ld') v *= 0.8;
    v *= 0.94 + 0.12 * Math.random();
    o = auNote(e[1], e[2], kind === 'bs' ? A.bs : kind === 'ky' ? A.ky : kind === 'ar' ? A.ar : A.ld, v, t, kind === 'bs' ? len * 0.94 : kind === 'ld' && e[1] !== 'ld' ? len * 1.5 : len, kind === 'bs' ? 0.025 : kind === 'ld' ? 0.09 : 0.06);
    if (o) A.notes.push(o);
  }
  function auHit(name, v, rate, t) { var b = auSmp[name]; if (b && v > 0) AU.notes.push(auPlay(b, AU.dr, v * MIX[name] / 9, rate, t)); }
  function auDrums(sec, step, n, M, t, S, calm) {
    var B = BEAT[sec], q = step % 16, bar = step >> 4, last = bar === (n >> 4) - 1, fill = last && !calm && q >= 8 && !M.ask, soft = M.night || M.ask, h = function (r) { return +B[r].charAt(q) || 0; }, r = 0.97 + 0.06 * Math.random();
    if (calm) { if (S.sec > 0 || S.pass > 0) { auHit('shak', q % 4 === 2 ? 5 : q % 2 ? 0 : 3, r, t); if (q === 0) auHit('kick', 4, 0.9, t); if (q === 8) auHit('rim', 3, 1, t); } return; }
    auHit('kick', M.ask ? (q === 0 || q === 8 ? 8 : 0) : h(0), M.night ? 0.92 : 1, t);
    if (step === 0 && S.sec > 0 && !M.ask) auHit('swish', sec === 'B' || sec === 'C' ? 9 : 5, 1, t);
    if (fill) {   /* the end of every eight bars: a small roll into the next part */
      var F = [[8, 'tom', 6, 1.35], [10, 'tom', 5, 1.2], [11, 'snare', 4, 1], [12, 'tom', 7, 1], [13, 'snare', 4, 1.05], [14, 'tom', 8, 0.84], [15, 'snare', 6, 1]];
      F.forEach(function (f) { if (f[0] === q && (S.sec % 2 || q > 11)) auHit(f[1], f[2] * (M.night ? 0.7 : 1), f[3], t); });
      if (q === 8 && (sec === 'a' || sec === 'C')) auHit('rise', 6, 1.0 / (S.sd * 8), t);
      if (q > 11 || S.sec % 2) return;
    }
    if (soft) auHit('rim', h(1), 1, t); else { auHit('snare', h(1), r, t); if (h(1) > 5 && (sec === 'B' || sec === 'b')) auHit('clap', 7, r, t); }
    if (!M.ask) { auHit('hat', h(2) * (M.night ? 0.6 : 1), r, t); auHit('open', h(3) * (M.night ? 0.5 : 1), r, t); }
    auHit('shak', h(4) * (M.ask ? 0.7 : M.combo >= 5 ? 1.5 : 1), r, t);
  }
  function musicTick() {
    if (auT >= 0) return;
    if (sfxOn && !muted) auAhead();
    auPump(mode === 'play' && briefT <= 0 ? 3 : 8);   /* more at a time where nothing is being driven */
    if (AU && AC && AC.state === 'running') auStep(AC.currentTime);
  }
  function setMusic(mode) { musMode = mode; }   /* noticed at the next tick (auStep): the old part fades, the new one starts from its top */
  setInterval(function () { try { musicTick(); } catch (e) {} }, 100);

  /* ---- test hooks: the same code played into an offline context ---- */
  /* seconds of sound made by run(t), which is called 20 times for every second of it; the live graph is put aside while it runs */
  function auOffline(sec, sim, run) {
    var Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return Promise.resolve(null);
    var oc = new Off(2, Math.round(sec * auRate), auRate), G = null, dt = 0.05, k, stat = { nodes: 0, ms: 0 };
    ['createGain', 'createBufferSource', 'createStereoPanner', 'createBiquadFilter', 'createOscillator'].forEach(function (f) { var o = oc[f]; if (o) oc[f] = function () { stat.nodes++; return o.call(oc); }; });
    function at(t) {
      var keep = [AC, AU, auT, auSim, probing], t0;
      AC = oc; AU = G; auT = t; auSim = sim; probing = true;
      try { if (!G) { G = AU = auGraph(oc); stat.nodes = 0; } t0 = performance.now(); run(t); stat.ms += performance.now() - t0; } finally { AC = keep[0]; AU = keep[1]; auT = keep[2]; auSim = keep[3]; probing = keep[4]; }
    }
    at(0);
    for (k = 1; k * dt < sec - 0.05; k++) (function (t) { t = Math.round(t * auRate / 128) * 128 / auRate; if (oc.suspend) oc.suspend(t).then(function () { try { at(t); } catch (e) { console.error(e); } oc.resume(); }); else at(t); })(k * dt);
    return oc.startRendering().then(function (b) { b.stat = stat; return b; });
  }
  /* render the score, with a list of events: [time, 'set', {ask: true, …}] changes the run as the score sees it, [time, 'sfx', name, k],
     [time, 'engine', car, speed, load] (no car: off), [time, 'amb', rain, wind, rumble]. Returns the AudioBuffer */
  function probeMusic(mode, seconds, o) {
    o = o || {}; var M = { ask: false, combo: 0, night: false, fast: false, late: false, wet: false, band: 'city', hot: false, pause: false, end: false, music: mode }, ev = (o.ev || []).slice(), k, en = null;
    for (k in M) if (o[k] !== undefined) M[k] = o[k];
    return auOffline(seconds, M, function (t) {
      while (ev.length && ev[0][0] <= t + 1e-6) { var e = ev.shift(), q; if (e[1] === 'set') for (q in e[2]) M[q] = e[2][q]; else if (e[1] === 'sfx') sfx(e[2], e[3]); else if (e[1] === 'engine') { en = e[2] ? e : null; if (!en) engineOff(); } else if (e[1] === 'amb') ambience(e[2], e[3], e[4]); }
      if (en) engineSound(true, en[2], typeof en[3] === 'function' ? en[3](t) : en[3], typeof en[4] === 'function' ? en[4](t) : en[4]);
      auStep(t);
    });
  }
  /* render one effect and report how loud and how long it is */
  function probeSfx(name, k) {
    var done = false;
    return auOffline(3, null, function (t) { if (!done && t >= 0.1) { done = true; sfx(name, k); } }).then(function (buf) {
      if (!buf) return null;
      var d = buf.getChannelData(0), e = buf.getChannelData(1), peak = 0, sum = 0, first = -1, last = 0, n = 0, i;
      for (i = 0; i < d.length; i++) { var a = Math.max(Math.abs(d[i]), Math.abs(e[i])); if (a > peak) peak = a; if (a > 0.004) { if (first < 0) first = i; last = i; sum += a * a; n++; } }
      return { name: name, peak: +peak.toFixed(3), rms: n ? +Math.sqrt(sum / n).toFixed(3) : 0, dur: +((last - Math.max(0, first)) / auRate).toFixed(2) };
    });
  }
