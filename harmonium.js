/* OmKiran Bhakti — ऑनलाइन हारमोनियम (Web Audio, no samples, no external libraries).
   Page supplies <div class="hm" id="hm"></div> and <script type="application/json" id="hm-data">{"songs":[...],"start":"id"}</script>.
   Notation tokens: S r R g G M m P d D n N  (r g d n = komal, m = tivra Ma), "." before = mandra (low), "'" after = taar (high), "-" = hold one more beat. */
(function () {
  "use strict";
  var root = document.getElementById("hm");
  if (!root) return;
  var data = {};
  try { data = JSON.parse(document.getElementById("hm-data").textContent); } catch (e) {}
  var songs = data.songs || [];

  // ---------- notation ----------
  var SEMI = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, m: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
  var NAME = ["सा", "रे", "रे", "ग", "ग", "म", "म", "प", "ध", "ध", "नि", "नि"];
  var KOMAL = { 1: 1, 3: 1, 8: 1, 10: 1 }, TIVRA = { 6: 1 };
  function parse(str) {
    var out = [];
    str.trim().split(/\s+/).forEach(function (t) {
      if (t === "-") { if (out.length) out[out.length - 1].dur++; return; }
      if (t === "|") return;
      if (t === "_") { var L = out[out.length - 1]; if (L && L.s === null) L.dur++; else out.push({ s: null, dur: 1 }); return; }
      var low = 0, high = 0;
      while (t.charAt(0) === ".") { low++; t = t.slice(1); }
      while (t.charAt(t.length - 1) === "'") { high++; t = t.slice(0, -1); }
      if (!(t in SEMI)) return;
      out.push({ s: SEMI[t] - 12 * low + 12 * high, dur: 1 });
    });
    return out;
  }
  var WEST = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  function west(s) { var m = 48 + saPc + s; return WEST[m % 12] + (Math.floor(m / 12) - 1); }
  function label(s) { // sargam and/or western name, per the "पट्टी पर नाम" choice
    var sg = sargamLabel(s);
    if (names === "west") return '<span class="wn only">' + west(s) + "</span>";
    if (names === "both") return sg + '<span class="wn">' + west(s) + "</span>";
    return sg;
  }
  function sargamLabel(s) { // sargam label with octave + komal/tivra classes
    var pc = ((s % 12) + 12) % 12, oct = Math.floor(s / 12);
    var cls = (KOMAL[pc] ? " komal" : "") + (TIVRA[pc] ? " tivra" : "") + (oct < 0 ? " low" : oct > 0 ? " high" : "");
    return '<span class="sw' + cls + '">' + NAME[pc] + "</span>";
  }
  function plain(s) {
    if (names === "west") return west(s);
    return plainSargam(s) + (names === "both" ? " / " + west(s) : "");
  }
  function plainSargam(s) {
    var pc = ((s % 12) + 12) % 12, oct = Math.floor(s / 12);
    return (oct < 0 ? "मंद्र " : oct > 0 ? "तार " : "") + NAME[pc] + (KOMAL[pc] ? " (कोमल)" : TIVRA[pc] ? " (तीव्र)" : "");
  }

  // ---------- settings ----------
  var store = {};
  try { store = JSON.parse(localStorage.getItem("okb-hm") || "{}"); } catch (e) {}
  function save() { try { localStorage.setItem("okb-hm", JSON.stringify(store)); } catch (e) {} }
  var saPc = typeof store.sa === "number" ? store.sa : 0;          // 0 = C (सफ़ेद 1)
  var vol = typeof store.vol === "number" ? store.vol : 0.75;
  var LOUD = 2.2; // overall loudness; a limiter after the master keeps it from distorting
  var speed = 100; // % of the song's real tempo
  var touchy = !!data.app || (window.matchMedia && matchMedia("(pointer: coarse)").matches);
  // phone: lighter room echo and a quicker release, so fast sargam stays clear (a real reed stops almost at once)
  var WET = touchy ? 0.12 : 0.28, REL = touchy ? 0.028 : 0.05;
  var showKeys = typeof store.keys === "boolean" ? store.keys : !touchy; // A S D… letters only help on a computer keyboard
  var names = store.names || "sargam";
  // a key press always sounds at once, like every harmonium app (the old "pump the bellows yourself" mode is gone)
  if ("pump" in store) { delete store.pump; save(); }
  var mech = typeof store.mech === "number" ? store.mech : 0.3; // key clatter + bellows air, 0..1
  var skin = ["teak", "sheesham", "safed"].indexOf(store.skin) >= 0 ? store.skin : "teak", dualPref = store.dual !== false;
  var bassOn = store.bass !== false, highOn = !!store.high, coupOn = !!store.coup, echoOn = store.echo !== false;
  var SCALES = ["सफ़ेद 1 (C)", "काली 1 (C#)", "सफ़ेद 2 (D)", "काली 2 (D#)", "सफ़ेद 3 (E)", "सफ़ेद 4 (F)",
    "काली 3 (F#)", "सफ़ेद 5 (G)", "काली 4 (G#)", "सफ़ेद 6 (A)", "काली 5 (A#)", "सफ़ेद 7 (B)"];

  // ---------- sound: two detuned reeds + a soft bass reed, filtered, with gentle bellows tremolo ----------
  // Free-reed model: a narrow-pulse reed spectrum (strong, buzzy upper partials), two middle reeds a few
  // cents apart (the slow "beating" of a real harmonium), a bass reed an octave down, a little air from the
  // reed slot, and a shared body EQ (nasal formants) with a slow bellows swell. No vibrato, no tremolo.
  var ac = null, master = null, poly = null, bus = null, dry = null, room = null, roomIn = null, roomWet = null, voices = {}, drone = null, waves = {}, noiseBuf = null;
  function reedWave(duty, tilt) {
    var N = 48, re = new Float32Array(N), im = new Float32Array(N);
    for (var n = 1; n < N; n++) im[n] = (Math.abs(Math.sin(Math.PI * n * duty)) + 0.12) / Math.pow(n, tilt);
    return ac.createPeriodicWave(re, im);
  }
  function audio() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC({ latencyHint: "interactive" }); } catch (e) { ac = new AC(); }
      master = ac.createGain(); master.gain.value = LOUD * vol;
      bus = ac.createGain(); bus.gain.value = 1;
      var hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 70;
      var f1 = ac.createBiquadFilter(); f1.type = "peaking"; f1.frequency.value = 1150; f1.Q.value = 1.1; f1.gain.value = 5;
      var f2 = ac.createBiquadFilter(); f2.type = "peaking"; f2.frequency.value = 2700; f2.Q.value = 1.4; f2.gain.value = 3;
      var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200; lp.Q.value = 0.5;
      var bellows = ac.createGain(); bellows.gain.value = 1;
      var lfo = ac.createOscillator(), lfoG = ac.createGain();
      lfo.frequency.value = 0.45; lfoG.gain.value = 0.03; lfo.connect(lfoG); lfoG.connect(bellows.gain); lfo.start();
      // polyphony gain ("air shared by the reeds"): every reed is already close to full scale, so 3-5 keys pressed
      // together used to hit the limiter 8-13 dB over its threshold at once (+1 to +4 dBFS before it). Now the
      // level of the reeds follows 1/n^0.4: a chord is a little louder than one key, never a sudden slam.
      poly = ac.createGain(); poly.gain.value = 1; poly.connect(master);
      var comp = ac.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
      bus.connect(hp); hp.connect(f1); f1.connect(f2); f2.connect(lp); lp.connect(bellows); bellows.connect(poly);
      dry = ac.createGain(); dry.connect(poly);
      // a small Indian room: generated impulse response (no files), mixed under the dry reed
      roomIn = ac.createGain(); roomWet = ac.createGain(); roomWet.gain.value = echoOn ? WET : 0;
      if (touchy) {
        // phones: a 1.5 s stereo convolver is the heaviest thing in the chain and makes slower phones stutter and
        // lag on chords. Two short feedback echoes (a few multiplies per sample) give the same small-room feel.
        room = ac.createGain();
        [[0.037, 0.32], [0.053, 0.27]].forEach(function (e) {
          var dl = ac.createDelay(0.2), lpf = ac.createBiquadFilter(), fb = ac.createGain();
          dl.delayTime.value = e[0]; lpf.type = "lowpass"; lpf.frequency.value = 2400; fb.gain.value = e[1];
          roomIn.connect(dl); dl.connect(lpf); lpf.connect(fb); fb.connect(dl); lpf.connect(room);
        });
        room.connect(roomWet);
      } else {
        room = ac.createConvolver();
        var len = Math.round(ac.sampleRate * 1.5), ir = ac.createBuffer(2, len, ac.sampleRate);
        for (var c = 0; c < 2; c++) { var dd = ir.getChannelData(c); for (var j = 0; j < len; j++) dd[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 3.2) * (j < 400 ? j / 400 : 1); }
        room.buffer = ir; roomIn.connect(room); room.connect(roomWet);
      }
      roomWet.connect(poly);
      // last safety: a soft clipper, straight below 0.7, rounding off smoothly to 1 (never a hard digital clip)
      var clip = ac.createWaveShaper(), cv = new Float32Array(2049);
      for (var q = 0; q < cv.length; q++) { var xv = q / 1024 - 1, ax = Math.abs(xv); cv[q] = ax < 0.7 ? xv : (xv < 0 ? -1 : 1) * (0.7 + 0.3 * Math.tanh((ax - 0.7) / 0.3)); }
      clip.curve = cv; clip.oversample = touchy ? "none" : "2x";
      master.connect(comp); comp.connect(clip); clip.connect(ac.destination);
      waves.mid = reedWave(0.23, 0.72); waves.bass = reedWave(0.38, 0.95);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (!ac._dbg) { ac._dbg = 1; ac.onstatechange = function () { dbg("audio " + ac.state); }; }
    if (ac.state === "suspended") ac.resume();
    loadSamples();
    return ac;
  }
  function freq(s) { return 130.8128 * Math.pow(2, (saPc + s) / 12); } // सा = C3 … B3 (real harmonium middle)

  // ---------- recorded harmonium (CC0 samples, one per key G2–D5) ----------
  var SMP = [36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,67,68,69,70,71,72,73,74];
  var SBASE = (data.samples || "audio/harmonium/"), bufs = {}, loading = false, loadedN = 0;
  var LOOP_A = 1.4, LOOP_B = 4.4, XF = 0.25, START = 0.09;
  function prepLoop(b) { // equal-power crossfade so the sustain loops without a click
    var sr = b.sampleRate, a = Math.round(LOOP_A * sr), e = Math.round(LOOP_B * sr), c = Math.round(XF * sr);
    if (e > b.length) e = b.length - 1;
    for (var ch = 0; ch < b.numberOfChannels; ch++) {
      var d = b.getChannelData(ch);
      for (var i = 0; i < c; i++) {
        var w = i / c, x = e - c + i, y = a - c + i;
        d[x] = d[x] * Math.cos(w * Math.PI / 2) + d[y] * Math.sin(w * Math.PI / 2);
      }
    }
    b._a = a / sr; b._b = e / sr; return b;
  }
  // the bytes are fetched as soon as the page opens (no tap needed), nearest to सा first and only 4 at a time,
  // so the middle saptak is ready before the first touch; they are decoded once the audio context exists.
  var raw = {};
  function loadDone() { loadedN++; var st = root.querySelector(".hm-load"); if (st && loadedN >= SMP.length) st.hidden = true; }
  function decodeOne(m) {
    if (!ac || !raw[m]) return;
    var ab = raw[m]; raw[m] = null;
    try { ac.decodeAudioData(ab, function (b) { bufs[m] = prepLoop(b); loadDone(); }, loadDone); } catch (e) { loadDone(); }
  }
  function fetchSamples() {
    if (loading || !window.fetch) return; loading = true;
    var sa = 48 + saPc, order = SMP.slice().sort(function (x, y) { return Math.abs(x - sa - 3) - Math.abs(y - sa - 3); }), i = 0;
    var st = root.querySelector(".hm-load"); if (st) st.hidden = false;
    function next() {
      if (i >= order.length) return;
      var m = order[i++];
      fetch(SBASE + "h" + m + ".mp3").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (ab) { raw[m] = ab; decodeOne(m); }, loadDone)
        .then(next);
    }
    for (var k = 0; k < 4; k++) next();
  }
  function loadSamples() { fetchSamples(); if (ac) Object.keys(raw).forEach(function (m) { decodeOne(+m); }); }
  function nearest(m) {
    var best = null;
    SMP.forEach(function (k) { if (bufs[k] && (best === null || Math.abs(k - m) < Math.abs(best - m))) best = k; });
    return best !== null && Math.abs(best - m) <= 4 ? best : null;
  }
  function sampleSrc(m, gain, out, t) { // one looping reed at MIDI note m, or null if no sample is near
    var k = nearest(m); if (k === null) return null;
    var b = bufs[k], src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = b; src.loop = true; src.loopStart = b._a; src.loopEnd = b._b;
    src.playbackRate.value = Math.pow(2, (m - k) / 12);
    g.gain.value = gain; src.connect(g); g.connect(out); src.start(t, START + Math.random() * 0.02);
    return src;
  }
  function reed(f, level, plain) {
    var m = Math.round(12 * Math.log(f / 440) / Math.LN2) + 69;
    if (nearest(m) === null) return synthReed(f, level * 0.9);
    var t = ac.currentTime, out = ac.createGain(), srcs = [];
    out.gain.setValueAtTime(0, t); out.gain.setTargetAtTime(level * 2.2, t, 0.006);
    srcs.push(sampleSrc(m, 1, out, t));
    if (!plain && bassOn) srcs.push(sampleSrc(m - 12, 0.55, out, t));   // खरज — the lower reed set
    if (!plain && highOn) srcs.push(sampleSrc(m + 12, 0.32, out, t));   // ऊँची रीड — octave coupler
    out.connect(dry); if (room) out.connect(roomIn);
    return { out: out, stop: function () {
      var n = ac.currentTime;
      out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n);
      out.gain.setTargetAtTime(0, n, REL);
      srcs.forEach(function (x) { if (x) try { x.stop(n + REL * 8); } catch (e) {} });
    } };
  }
  function synthReed(f, level) {
    var t = ac.currentTime, out = ac.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.setTargetAtTime(level, t, 0.022);           // reed "speaks" quickly but softly
    var srcs = [[waves.mid, f, 0.5], [waves.mid, f * 1.0032, 0.42], [waves.bass, f / 2, 0.3]].map(function (o) {
      var osc = ac.createOscillator(), g = ac.createGain();
      osc.setPeriodicWave(o[0]); osc.frequency.value = o[1]; g.gain.value = o[2];
      osc.connect(g); g.connect(out); osc.start(t); return osc;
    });
    var air = ac.createBufferSource(); air.buffer = noiseBuf; air.loop = true;
    var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.7;
    var ag = ac.createGain(); ag.gain.value = 0.05;
    air.connect(bp); bp.connect(ag); ag.connect(out); air.start(t, Math.random());
    srcs.push(air);
    out.connect(bus);
    return { out: out, stop: function () {
      var n = ac.currentTime;
      out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n);
      out.gain.setTargetAtTime(0, n, 0.03);
      srcs.forEach(function (o) { try { o.stop(n + 0.25); } catch (e) {} });
    } };
  }
  // ---------- mechanics: key "khat" on press/release, and air through the reeds while sounding ----------
  var hiss = null, hissG = null;
  function clack(down) {
    if (!ac || mech <= 0 || !noiseBuf) return;
    var t = ac.currentTime, n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf; bp.type = "bandpass"; bp.frequency.value = down ? 1800 : 2600; bp.Q.value = 1.2;
    g.gain.setValueAtTime((down ? 0.5 : 0.25) * mech, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (down ? 0.035 : 0.025));
    n.connect(bp); bp.connect(g); g.connect(master); n.start(t, Math.random() * 0.5); n.stop(t + 0.05);
    if (down) { // wooden thump of the key hitting its bed
      var o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.05);
      og.gain.setValueAtTime(0.35 * mech, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.07);
    }
  }
  function air(on) {
    if (!ac || !noiseBuf) return;
    if (!hiss) {
      hiss = ac.createBufferSource(); hiss.buffer = noiseBuf; hiss.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.6;
      hissG = ac.createGain(); hissG.gain.value = 0; hiss.connect(bp); bp.connect(hissG); hissG.connect(master); hiss.start();
    }
    hissG.gain.setTargetAtTime(on ? 0.06 * mech : 0, ac.currentTime, 0.12);
  }
  function noteOn(s) {
    if (!audio()) return;
    if (voices[s]) return;
    var v = reed(freq(s), 0.2);
    if (coupOn) { // ऑक्टेव कपलर: the key an octave lower goes down with it
      var c = reed(freq(s - 12), 0.16, true), ck = keyEls[s - 12], st = v.stop;
      if (ck) ck.classList.add("coupled");
      v.stop = function () { st(); c.stop(); if (ck) ck.classList.remove("coupled"); };
    }
    voices[s] = v; if (!touchy || Object.keys(voices).length < 2) clack(true);
    var k = keyEls[s]; if (k) k.classList.add("down");
    breathe(); if (!touchy) requestAnimationFrame(function () { floatNote(s); });
    onPlayed(s);
  }
  function noteOff(s) {
    if (voices[s]) { voices[s].stop(); delete voices[s]; clack(false); }
    var k = keyEls[s]; if (k) k.classList.remove("down");
    breathe();
  }
  // a note rises out of the reed cover above the key that was pressed: ♪ + its name
  var GLYPH = ["♪", "♫", "♩", "♬"], flying = 0;
  function floatNote(s) {
    var air = root.querySelector(".hm-air"), k = keyEls[s];
    if (!air || !k || flying > 14) return;
    var aw = air.offsetWidth || 600, kr = k.getBoundingClientRect(), ar = air.getBoundingClientRect(), kx = kr.left + kr.width / 2 - ar.left;
    var x = Math.max(24, Math.min(aw - 24, kx)), dx = (25 + Math.random() * 30) + "px"; // always drifts the same way, like air leaving the reeds
    var el = document.createElement("span");
    el.className = "hm-fly" + (k.classList.contains("blk") ? " blk" : "");
    el.style.left = x + "px"; el.style.setProperty("--dx", dx);
    el.innerHTML = '<i class="g">' + GLYPH[Math.floor(Math.random() * 4)] + "</i>" + label(s);
    air.appendChild(el); flying++;
    for (var i = 0; i < 3; i++) {
      var p = document.createElement("i"); p.className = "hm-puff";
      p.style.left = (x + Math.random() * 30 - 15) + "px"; p.style.setProperty("--dx", (20 + Math.random() * 30) + "px");
      p.style.animationDelay = (i * 0.09) + "s"; air.appendChild(p);
      setTimeout(p.remove.bind(p), 1300);
    }
    setTimeout(function () { el.remove(); flying--; }, 2000);
  }
  function polyTo(fast) {
    if (!poly) return;
    var n = Object.keys(voices).length + (drone ? 1 : 0), t = ac.currentTime;
    poly.gain.cancelScheduledValues(t); poly.gain.setValueAtTime(poly.gain.value, t);
    poly.gain.setTargetAtTime(Math.pow(Math.max(1, n), -0.4), t, fast ? 0.012 : 0.08); // down as fast as a reed speaks, up slowly
  }
  function breathe() {
    var on = Object.keys(voices).length > 0 || !!drone;
    polyTo(Object.keys(voices).length + (drone ? 1 : 0) > (breathe.n || 0)); breathe.n = Object.keys(voices).length + (drone ? 1 : 0);
    root.classList.toggle("playing", on); air(on);
    var pv = (1.6 - Math.min(3, Object.keys(voices).length) * 0.3) + "s"; if (pv !== breathe.pv) { breathe.pv = pv; root.style.setProperty("--pump", pv); }
  }
  // Every note that sounds is wanted by someone: a finger ("f"+id), a computer key ("k"+code), a MIDI key ("m"+note),
  // the song player ("p") or a touch the phone cancelled ("o"+id). sync() makes the reeds match that list exactly,
  // so a note can never stay stuck on, and one owner letting go never cuts a note another owner still holds.
  var want = {};
  function sync() {
    var need = {}; Object.keys(want).forEach(function (id) { need[want[id]] = true; });
    Object.keys(voices).forEach(function (s) { if (!need[s]) noteOff(+s); });
    Object.keys(need).forEach(function (s) { if (!voices[s]) noteOn(+s); });
  }
  function setWant(id, s) { if (s === null || s === undefined) delete want[id]; else want[id] = s; sync(); }
  function dropWant(prefix) { Object.keys(want).forEach(function (id) { if (id.indexOf(prefix) === 0) delete want[id]; }); }
  function allOff() {
    if (Object.keys(voices).length) dbg("सब बंद");
    want = {}; if (typeof fingers === "object") { fingers = {}; orphans = {}; clearTimeout(orphanT); }
    sync(); Object.keys(voices).forEach(function (s) { noteOff(+s); });
  }
  function setDrone(on) {
    if (drone) { drone.forEach(function (v) { v.stop(); }); drone = null; }
    if (on && audio()) drone = [reed(freq(-12), 0.06, true), reed(freq(-5), 0.045, true)];
    breathe();
  }

  // ---------- UI ----------
  var LO = -12, HI = 19; // मंद्र सा … तार प
  function isBlack(s) { return [1, 3, 6, 8, 10].indexOf(((saPc + s) % 12 + 12) % 12) >= 0; }
  var KEYMAP = { z: -5, x: -3, c: -1, a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11,
    k: 12, o: 13, l: 14, p: 15, ";": 16, "'": 17 };
  var KEYOF = {}; Object.keys(KEYMAP).forEach(function (k) { KEYOF[KEYMAP[k]] = k; });

  var opts = SCALES.map(function (n, i) { return '<option value="' + i + '"' + (i === saPc ? " selected" : "") + ">" + n + "</option>"; }).join("");
  var songOpts = '<option value="">— खुला बजाएँ (कोई गाना नहीं) —</option>' +
    songs.map(function (sg) { return '<option value="' + sg.id + '">' + sg.title + "</option>"; }).join("");
  function stopKnob(cls, text, on) {
    return '<label class="stop"><input type="checkbox" class="' + cls + '"' + (on ? " checked" : "") + '><span class="knob" aria-hidden="true"></span><span class="stop-l">' + text + "</span></label>";
  }
  var kw = typeof store.kw === "number" ? store.kw : (window.innerWidth < 640 ? 46 : 58); // white-key width (zoom)
  var userZoom = store.kwUser === true; // until the player zooms by hand, the keys fit "मंद्र प … तार रे" to the screen
  function seg(cls, cur, items) {
    return '<div class="seg ' + cls + '" role="group">' + items.map(function (it) {
      return '<button type="button" data-v="' + it[0] + '" aria-pressed="' + (it[0] === cur) + '">' + it[1] + "</button>";
    }).join("") + "</div>";
  }
  root.innerHTML =
    (songs.length && !data.app ? '<div class="hm-now" hidden aria-hidden="true"><p class="hm-now-t"></p><div class="hm-now-win"><p class="hm-notes hm-now-n"></p></div></div>' : "") +
    '<div class="hm-inst">' +
    '<div class="hm-bellows" aria-hidden="true"><div class="hm-pleats"></div></div>' +
    '<i class="screw tl"></i><i class="screw tr"></i><i class="screw bl"></i><i class="screw br"></i>' +
    '<div class="hm-top wood" aria-hidden="true"><div class="hm-cover"></div><span class="hm-plate">ओमकिरण भक्ति</span><div class="hm-ad" hidden><small>विज्ञापन</small><div class="hm-ad-slot"></div></div><div class="hm-air"></div></div>' +
    '<div class="hm-rail wood">' +
    '<button type="button" class="rbtn hm-menu" aria-label="हारमोनियम सेटिंग्स खोलें" aria-expanded="false"><span class="bars"></span></button>' +
    '<button type="button" class="rbtn hm-dronebtn" aria-pressed="false" title="सा-प ड्रोन">सा·प</button>' +
    '<button type="button" class="rbtn hm-chip hm-qcoup" aria-pressed="' + coupOn + '" title="कपलर: साथ में एक सप्तक नीचे वाली पट्टी">कपलर</button>' +
    '<button type="button" class="rbtn hm-chip hm-qecho" aria-pressed="' + echoOn + '" title="गूँज (कमरे जैसी आवाज़)">गूँज</button>' +
    (data.app ? "" : '<button type="button" class="rbtn hm-fullbtn" aria-label="फ़ुल स्क्रीन बजाएँ" title="फ़ुल स्क्रीन — सिर्फ़ हारमोनियम">⛶</button>') +
    (data.app ? '<button type="button" class="rbtn hm-songsbtn" aria-expanded="false">♪ गाने</button>' : "") +
    '<div class="hm-nav"><input type="range" class="hm-navr" min="0" max="1000" value="0" aria-label="पट्टियाँ खिसकाएँ (सप्तक)"><div class="hm-navnums" aria-hidden="true"></div></div>' +
    '<button type="button" class="rbtn hm-zout" aria-label="पट्टियाँ छोटी करें">−</button>' +
    '<button type="button" class="rbtn hm-zin" aria-label="पट्टियाँ बड़ी करें">+</button>' +
    "</div>" +
    '<div class="hm-felt" aria-hidden="true"></div>' +
    '<div class="hm-keybed"><div class="hm-cheek" aria-hidden="true"></div><div class="hm-rows">' +
    '<div class="hm-kbd-wrap r2" hidden><div class="hm-kbd r2" role="group" aria-label="ऊपर वाली लाइन की पट्टियाँ"></div></div>' +
    '<div class="hm-kbd-wrap r1"><div class="hm-kbd r1" role="group" aria-label="हारमोनियम की पट्टियाँ"></div></div>' +
    '</div><div class="hm-cheek" aria-hidden="true"></div></div>' +
    '<div class="hm-drawer wood" hidden>' +
    '<div class="dr-head"><b>हारमोनियम</b><button type="button" class="rbtn sm hm-close" aria-label="सेटिंग्स बंद करें">×</button></div>' +
    '<div class="dr-grid"><div class="dr-col">' +
    '<label class="dr-row">आवाज़ <input type="range" class="hm-volr" min="0" max="1" step="0.05" value="' + vol + '"></label>' +
    '<div class="dr-row">सा का सुर<div class="dr-scale"><button type="button" class="rbtn sm hm-sdown" aria-label="सुर नीचे">−</button>' +
    '<select class="hm-sa" aria-label="सा किस पट्टी पर">' + opts + '</select><button type="button" class="rbtn sm hm-sup" aria-label="सुर ऊपर">+</button></div></div>' +
    '<div class="dr-row">पट्टी पर नाम' + seg("hm-names", names, [["sargam", "रे ग"], ["west", "C D E"], ["both", "दोनों"]]) + "</div>" +
    '<div class="dr-row">लकड़ी का रंग' + seg("hm-skin", skin, [["teak", "सागौन"], ["sheesham", "शीशम"], ["safed", "सफ़ेद"]]) + "</div>" +
    '<label class="dr-inline dr-row"><input type="checkbox" class="hm-dual"' + (dualPref ? " checked" : "") + '> खड़े फ़ोन पर पट्टियाँ दो लाइन में</label>' +
    '<label class="dr-row" title="पट्टी की खट और धौंकनी की हवा — असली हारमोनियम जैसा एहसास">खटके की आवाज़ <input type="range" class="hm-mech" min="0" max="1" step="0.05" value="' + mech + '" aria-label="खटके की आवाज़"></label>' +
    '</div><div class="dr-col">' +
    '<div class="dr-row">स्टॉप<div class="dr-stops">' +
    stopKnob("hm-bass", "खरज", bassOn) + stopKnob("hm-coup", "कपलर", coupOn) + stopKnob("hm-high", "ऊँची रीड", highOn) +
    stopKnob("hm-echo", "गूँज", echoOn) + stopKnob("hm-drone", "ड्रोन", false) + stopKnob("hm-showkeys", "अक्षर", showKeys) + "</div></div>" +
    '<div class="dr-row dr-adv">एडवांस्ड' +
    '<label class="dr-inline" title="सुर कटे या देर से बजे तो इसे चालू करके बजाएँ: नीचे हर छूने और सुर का हिसाब दिखेगा। उसकी फ़ोटो भेज दें।"><input type="checkbox" class="hm-dbgchk"> जाँच लॉग</label>' +
    '<div class="dr-inline"><button type="button" class="hm-midi hm-mini">MIDI कीबोर्ड जोड़ें</button><small class="hm-midist">Chrome / Edge में</small></div>' +
    '</div></div></div>' +
    '<p class="dr-note"><button type="button" class="hm-mini hm-gtip-open">3 उँगली से आवाज़ कटे तो?</button></p>' +
    '<p class="dr-note">आवाज़: असली हारमोनियम की रिकॉर्डिंग (CC0)। कपलर: हर पट्टी के साथ एक सप्तक नीचे वाली पट्टी भी बजती है।</p>' +
    "</div>" +
    "</div>" +
    '<div class="hm-gtip" role="alert" hidden><p><b>आपके फ़ोन ने 3 उँगलियों वाला छूना अपने इशारे के लिए ले लिया।</b> सुर बजते रहेंगे और अगली बार पट्टी छूते ही रुकेंगे। पर ग़लती से स्क्रीनशॉट न बने और उँगली उठाते ही सुर रुके, इसके लिए फ़ोन का "3 उँगली स्क्रीनशॉट" इशारा एक बार बंद कर दें (नाम थोड़ा अलग हो सकता है):</p><ul>' +
    '<li><b>Redmi / Xiaomi / POCO:</b> सेटिंग्स → अतिरिक्त सेटिंग्स (या Accessibility) → जेस्चर शॉर्टकट → स्क्रीनशॉट लें → "3 उँगलियाँ नीचे स्लाइड करें" बंद; "आंशिक स्क्रीनशॉट" में 3 उँगली दबाकर रखना भी बंद।</li>' +
    '<li><b>Realme / Oppo / OnePlus:</b> सेटिंग्स → सुविधा टूल या Accessibility &amp; convenience → जेस्चर और मोशन (या स्क्रीनशॉट) → "3 उँगली से स्क्रीनशॉट" और "3 उँगली दबाकर रखें" बंद।</li>' +
    '<li><b>Vivo / iQOO:</b> सेटिंग्स → शॉर्टकट और सुलभता → स्क्रीनशॉट → "3 उँगली स्वाइप" बंद।</li>' +
    '<li>Samsung में यह इशारा नहीं होता; स्क्रीनशॉट पावर + आवाज़-कम बटन से बनता रहेगा।</li></ul>' +
    '<p class="hm-gtip-b"><button type="button" class="hm-mini hm-gtip-ok">ठीक है</button> <button type="button" class="hm-mini hm-gtip-off">फिर न दिखाएँ</button></p></div>' +
    '<p class="hm-rotate">📱 फ़ोन को आड़ा (लैंडस्केप) करें या ⛶ दबाएँ — स्क्रीन पर सिर्फ़ हारमोनियम रहेगा, पट्टियाँ बड़ी दिखेंगी।</p>' +
    '<p class="hm-load" hidden>असली हारमोनियम की आवाज़ लोड हो रही है…</p><p class="hm-hint">पट्टी पर उँगली या माउस रखें। कंप्यूटर पर <b>A S D F G H J K</b> = सा रे ग म प ध नि सां, ऊपर की लाइन (W E T Y U) = काली पट्टियाँ।</p>' +
    (songs.length ?
      '<div class="hm-song">' +
      '<div class="hm-sheethead"><button type="button" class="hm-expand" aria-label="पूरी सूची खोलें">☰ पूरी धुन</button>' +
      '<button type="button" class="hm-shut" aria-label="बंद करें, हारमोनियम पर लौटें">✕ बंद करें</button></div>' +
      '<div class="hm-bar hm-bar1"><label class="hm-pick">गाना <select class="hm-songsel" aria-label="गाना चुनें">' + songOpts + "</select></label>" +
      '<button type="button" class="hm-btn hm-play">▶ बजाएँ</button>' +
      '<button type="button" class="hm-btn hm-practice" title="जब तक सही पट्टी न दबाएँ, आगे नहीं बढ़ेगा">✋ अभ्यास मोड</button></div>' +
      '<div class="hm-bar"><label class="hm-tempo">रफ़्तार <input type="range" min="40" max="150" step="5" value="100" aria-label="रफ़्तार (असली का प्रतिशत)"><span class="hm-bpm"></span></label>' +
      '<button type="button" class="hm-mini hm-reset">असली रफ़्तार</button>' +
      '<label class="hm-chk"><input type="checkbox" class="hm-loop"> चुनी पंक्ति दोहराएँ</label></div>' +
      '<p class="hm-status" aria-live="polite"></p><div class="hm-adbox hm-ad-end" hidden><small>विज्ञापन</small><div class="hm-adbox-slot"></div></div><ol class="hm-lines"></ol></div>' : "") +
    (data.app ? "" : '<div class="hm-adbox hm-ad-below" hidden><small>विज्ञापन</small><div class="hm-adbox-slot"></div></div>');

  // ---------- procedural textures: teak grain and ivory (drawn once, no image files) ----------
  (function textures() {
    try {
      function noise(w, h, seed) { var g = [], r = seed; for (var i = 0; i < w * h; i++) { r = (r * 16807) % 2147483647; g.push(r / 2147483647); } return g; }
      function smooth(g, gw, gh, x, y) {
        var x0 = Math.floor(x) % gw, y0 = Math.floor(y) % gh, x1 = (x0 + 1) % gw, y1 = (y0 + 1) % gh, fx = x - Math.floor(x), fy = y - Math.floor(y);
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        var a = g[y0 * gw + x0], b = g[y0 * gw + x1], c = g[y1 * gw + x0], d = g[y1 * gw + x1];
        return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
      }
      var W = 512, H = 256, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var cx = cv.getContext("2d"), im = cx.createImageData(W, H), g1 = noise(32, 32, 7), g2 = noise(64, 64, 11);
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var n = smooth(g1, 32, 32, x / 64, y / 16) * 2 + smooth(g2, 64, 64, x / 9, y / 3) * 0.6;
        var ring = Math.sin((y / H) * 38 + n * 5.5), fine = smooth(g2, 64, 64, x / 2.5, y / 0.9);
        var v = 0.55 + 0.22 * ring + 0.12 * (fine - 0.5) + 0.08 * (n - 1);
        var i = (y * W + x) * 4;
        im.data[i] = 120 + 110 * v; im.data[i + 1] = 58 + 62 * v; im.data[i + 2] = 14 + 26 * v; im.data[i + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      root.style.setProperty("--wood", "url(" + cv.toDataURL("image/jpeg", 0.85) + ")");
      var iv = document.createElement("canvas"); iv.width = iv.height = 128; var ic = iv.getContext("2d"), ii = ic.createImageData(128, 128);
      for (var k = 0; k < ii.data.length; k += 4) { var q = 236 + Math.random() * 14; ii.data[k] = q + 6; ii.data[k + 1] = q + 1; ii.data[k + 2] = q - 16; ii.data[k + 3] = 255; }
      ic.putImageData(ii, 0, 0);
      root.style.setProperty("--ivory-tex", "url(" + iv.toDataURL("image/jpeg", 0.9) + ")");
    } catch (e) {}
  })();
  var kbd = root.querySelector(".hm-kbd.r1"), kbd2 = root.querySelector(".hm-kbd.r2"), pad = root.querySelector(".hm-rows"), keyEls = {};
  var wrap = root.querySelector(".hm-kbd-wrap.r1"), wrap2 = root.querySelector(".hm-kbd-wrap.r2"), navr = root.querySelector(".hm-navr");
  // upright phone: two rows of keys (मध्य below, तार above), each a full saptak with finger-sized keys
  var dual = false, base = 0; // base = सा of the lower row: -12 मंद्र, 0 मध्य, 12 तार (upper row is base + 12)
  function wantDual() {
    return dualPref && !userZoom && pad.clientWidth > 0 && pad.clientWidth < 600 && window.innerHeight > window.innerWidth;
  }
  function rowHtml(lo, hi) {
    lo = isBlack(lo) ? lo - 1 : lo; hi = isBlack(hi) ? hi + 1 : hi;
    var whites = 0, html = "", s;
    for (s = lo; s <= hi; s++) if (!isBlack(s)) whites++;
    var w = 100 / whites, wi = 0;
    for (s = lo; s <= hi; s++) {
      var b = isBlack(s), kb = KEYOF[s] ? '<i class="kk">' + KEYOF[s].toUpperCase() + "</i>" : "";
      var style = b ? "left:" + (wi * w - w * 0.32) + "%;width:" + (w * 0.64) + "%" : "width:" + w + "%";
      html += '<button type="button" tabindex="-1" class="key ' + (b ? "blk" : "wht") + (s === 0 ? " sa" : "") + '" data-s="' + s +
        '" style="' + style + '" aria-label="' + plain(s) + '">' + label(s) + kb + "</button>";
      if (!b) wi++;
    }
    return { html: html, whites: whites };
  }
  function drawKeys() {
    keyEls = {};
    dual = wantDual();
    root.classList.toggle("dual", dual); wrap2.hidden = !dual;
    var nums = root.querySelector(".hm-navnums");
    if (dual) {
      var lowRow = rowHtml(base, base + 11), upRow = rowHtml(base + 12, base + 23);
      kbd.innerHTML = lowRow.html; kbd2.innerHTML = upRow.html;
      kbd.style.width = kbd2.style.width = "100%";
      wrap.scrollLeft = 0;
      Array.prototype.forEach.call(pad.querySelectorAll(".key"), function (k) { if (!keyEls[+k.dataset.s]) keyEls[+k.dataset.s] = k; });
      nums.innerHTML = '<span style="left:0">मंद्र</span><span style="left:46%">मध्य</span><span style="left:88%">तार</span>';
    } else {
      kbd2.innerHTML = "";
      var r = rowHtml(LO, HI);
      kbd.innerHTML = r.html;
      kbd.style.width = (r.whites * kw) + "px";
      Array.prototype.forEach.call(kbd.querySelectorAll(".key"), function (k) { keyEls[+k.dataset.s] = k; });
      var total = r.whites * kw;
      nums.innerHTML = [[-12, "मंद्र"], [0, "मध्य"], [12, "तार"]].map(function (x) {
        var k = keyEls[x[0]]; return k ? '<span style="left:' + (100 * k.offsetLeft / total) + '%">' + x[1] + "</span>" : "";
      }).join("");
    }
    root.classList.toggle("nokeys", !showKeys);
    centerSa();
  }
  // default view by screen width: wide screen / phone on its side = two saptak (मंद्र म … तार प),
  // medium = one saptak with a few keys either side, upright phone = two rows (or just सा … सां in one row)
  var VIEW_LO = -5, VIEW_HI = 14;
  function pickView() {
    var w = wrap.clientWidth;
    if (w >= 700) { VIEW_LO = -7; VIEW_HI = 19; } else if (w >= 470) { VIEW_LO = -5; VIEW_HI = 14; } else { VIEW_LO = 0; VIEW_HI = 12; }
  }
  function viewWhites() { var n = 0; for (var s = VIEW_LO; s <= VIEW_HI; s++) if (!isBlack(s)) n++; return n; }
  function fitView() {
    var d = wantDual(), changed = d !== dual;
    if (d || userZoom || !wrap.clientWidth) return changed;
    pickView();
    var want = Math.max(34, Math.floor(wrap.clientWidth / viewWhites()));
    if (want !== kw) { kw = want; return true; }
    return changed;
  }
  function centerSa() {
    if (dual) { syncNav(); return; }
    var k = keyEls[userZoom ? 0 : VIEW_LO] || keyEls[VIEW_LO + 1] || keyEls[0]; if (!k) return;
    wrap.scrollLeft = Math.max(0, userZoom ? k.offsetLeft - kw * 2.5 : k.offsetLeft); syncNav();
  }
  function setBase(b, keep) {
    b = Math.max(-12, Math.min(12, b));
    if (b === base) { syncNav(); return; }
    base = b; if (!keep) allOff(); drawKeys();
  }
  // the glowing next key slides into view when it is off screen (only while no finger is on the keys)
  function showKey(k, s) {
    if (Object.keys(fingers).length) return;
    if (dual) {
      if (s === undefined || s === null || (s >= base && s <= base + 23)) return;
      setBase(s < base ? base - 12 : base + 12, true);
      if (keyEls[s]) keyEls[s].classList.add("next");
      return;
    }
    var l = k.offsetLeft, r = l + k.offsetWidth, a = wrap.scrollLeft, z = a + wrap.clientWidth;
    if (l < a || r > z) wrap.scrollLeft = Math.max(0, l - (wrap.clientWidth - k.offsetWidth) / 2);
  }
  function syncNav() {
    if (dual) { navr.disabled = false; navr.value = String(Math.round((base + 12) / 24 * 1000)); return; }
    var max = wrap.scrollWidth - wrap.clientWidth;
    navr.disabled = max <= 0; navr.value = max > 0 ? Math.round(1000 * wrap.scrollLeft / max) : 0;
  }
  wrap.addEventListener("scroll", syncNav, { passive: true });
  navr.addEventListener("input", function () {
    if (dual) { setBase(this.value < 333 ? -12 : this.value > 666 ? 12 : 0); return; }
    wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) * this.value / 1000;
  });
  navr.addEventListener("change", function () { if (dual) syncNav(); });
  window.addEventListener("resize", syncNav);
  function zoom(d) { kw = Math.max(34, Math.min(90, kw + d)); userZoom = true; store.kw = kw; store.kwUser = true; save(); drawKeys(); }
  function refit() {
    if (typeof fingers === "object" && Object.keys(fingers).length) { refit.later = true; return; } // keys stay put under the fingers
    refit.later = false; if (fitView()) drawKeys(); else centerSa();
  }
  window.addEventListener("resize", function () { clearTimeout(refit._t); refit._t = setTimeout(refit, 150); });
  window.addEventListener("orientationchange", function () { setTimeout(refit, 350); });
  root.querySelector(".hm-zin").addEventListener("click", function () { zoom(8); });
  root.querySelector(".hm-zout").addEventListener("click", function () { zoom(-8); });
  // drawer
  var drawer = root.querySelector(".hm-drawer"), menuBtn = root.querySelector(".hm-menu");
  function openDrawer(on) { drawer.hidden = !on; menuBtn.setAttribute("aria-expanded", on); if (on) root.querySelector(".hm-close").focus(); }
  menuBtn.addEventListener("click", function () { openDrawer(drawer.hidden); });
  root.querySelector(".hm-close").addEventListener("click", function () { openDrawer(false); menuBtn.focus(); });
  drawer.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { openDrawer(false); menuBtn.focus(); } });

  var gtip = root.querySelector(".hm-gtip");
  function gestureTip(asked) {
    if (!asked && (store.gtipOff || gestureTip.shown)) return;
    gestureTip.shown = true; openDrawer(false); gtip.hidden = false;
  }
  root.querySelector(".hm-gtip-ok").addEventListener("click", function () { gtip.hidden = true; });
  root.querySelector(".hm-gtip-off").addEventListener("click", function () { gtip.hidden = true; store.gtipOff = true; save(); });
  root.querySelector(".hm-gtip-open").addEventListener("click", function () { gestureTip(true); });

  // ---------- play mode on the web page: only the harmonium on the screen, like the app ----------
  // ⛶ turns it on (and asks the browser for real full screen, turned sideways where the phone allows);
  // a phone turned on its side gets it by itself, until the player closes it with ✕ for that turn.
  var fullBtn = root.querySelector(".hm-fullbtn"), fullOff = false, fullApi = false;
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function setFull(on, tap) {
    if (!fullBtn || on === root.classList.contains("full")) return;
    root.classList.toggle("full", on); document.documentElement.classList.toggle("hm-fullpage", on);
    fullBtn.textContent = on ? "✕" : "⛶";
    fullBtn.setAttribute("aria-label", on ? "फ़ुल स्क्रीन बंद करें" : "फ़ुल स्क्रीन बजाएँ");
    if (on && tap) {
      var rq = root.requestFullscreen || root.webkitRequestFullscreen;
      try {
        var pr = rq ? rq.call(root) : null;
        if (pr && pr.then) pr.then(function () {
          fullApi = true;
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
        }).catch(function () {});
      } catch (e) {}
    }
    if (!on && fsEl()) { fullApi = false; try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    allOff(); setTimeout(refit, 60); setTimeout(refit, 450);
  }
  if (fullBtn) {
    fullBtn.addEventListener("click", function () {
      if (root.classList.contains("full")) { fullOff = true; setFull(false); } else { fullOff = false; setFull(true, true); }
    });
    ["fullscreenchange", "webkitfullscreenchange"].forEach(function (t) {
      document.addEventListener(t, function () { if (!fsEl() && fullApi) { fullApi = false; if (!landQ || !landQ.matches) setFull(false); } });
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && root.classList.contains("full") && drawer.hidden) { fullOff = true; setFull(false); } });
    var landQ = touchy && window.matchMedia ? matchMedia("(orientation: landscape) and (max-height: 520px)") : null;
    var autoFull = function () {
      if (landQ.matches) { if (!fullOff) setFull(true); }
      else { fullOff = false; if (!fullApi) setFull(false); }
    };
    if (landQ) { if (landQ.addEventListener) landQ.addEventListener("change", autoFull); else if (landQ.addListener) landQ.addListener(autoFull); autoFull(); }
  }
  fitView(); drawKeys(); setTimeout(refit, 80); setTimeout(refit, 700);

  // pointer input: every finger is tracked on its own (chords), a finger sliding across keys changes the note,
  // and touching the keys never scrolls or zooms the page — the keyboard stays put.
  var fingers = {}, landed = {}, orphans = {}, orphanT = null;
  function sOf(el) { var k = el && el.closest && el.closest(".key"); return k ? +k.dataset.s : null; }
  function fingersDown() { return Object.keys(fingers).length; }
  // Touch screens are read through touch events: with the default prevented on touchstart the browser never takes
  // the fingers for scrolling/zooming, so each finger's note lasts exactly until that finger lifts. (Pointer events
  // were cut by the browser's own gesture decisions: "pointercancel".) Mouse and pen still use pointer events.
  var TOUCH = "ontouchstart" in window;
  function fingerDown(id, s, x, y, isTouch) {
    if (!fingersDown()) dropOrphans(); // a fresh touch: anything the phone took away earlier lets go
    fingers[id] = s; landed[id] = [x, y, isTouch];
    want["f" + id] = s; dbg("↓ " + id + " " + plain(s));
  }
  function fingerMove(id, x, y) {
    var cur = fingers[id]; if (cur === undefined) return;
    var L = landed[id];
    // a resting finger wobbles a few pixels; on touch screens it has to really slide before the note changes,
    // so a chord held near a black/white key edge doesn't flicker or cut
    if (L && L[2] && Math.abs(x - L[0]) < 14 && Math.abs(y - L[1]) < 14) return;
    var s = sOf(document.elementFromPoint(x, y));
    if (s === null || s === cur) return;
    fingers[id] = s; if (L) { L[0] = x; L[1] = y; }
    setWant("f" + id, s); dbg("→ " + id + " " + plain(s));
  }
  function fingerUp(id) {
    var cur = fingers[id]; if (cur === undefined) return;
    delete fingers[id]; delete landed[id]; delete want["f" + id];
    if (!fingersDown()) { dropOrphans(); if (refit.later) setTimeout(refit, 0); } else sync(); // last real finger lifted
    dbg("↑ " + id + " " + plain(cur));
  }
  if (TOUCH) {
    pad.addEventListener("touchstart", function (e) {
      e.preventDefault(); audio();
      Array.prototype.forEach.call(e.changedTouches, function (t) {
        var s = sOf(t.target) !== null ? sOf(t.target) : sOf(document.elementFromPoint(t.clientX, t.clientY));
        if (s !== null) fingerDown("t" + t.identifier, s, t.clientX, t.clientY, true);
      });
      sync();
    }, { passive: false });
    pad.addEventListener("touchmove", function (e) {
      e.preventDefault();
      Array.prototype.forEach.call(e.changedTouches, function (t) { fingerMove("t" + t.identifier, t.clientX, t.clientY); });
    }, { passive: false });
    pad.addEventListener("touchend", function (e) {
      e.preventDefault();
      Array.prototype.forEach.call(e.changedTouches, function (t) { fingerUp("t" + t.identifier); });
    }, { passive: false });
    pad.addEventListener("touchcancel", function (e) {
      var ids = Array.prototype.map.call(e.changedTouches, function (t) { return "t" + t.identifier; }).filter(function (id) { return fingers[id] !== undefined; });
      if (ids.length >= 3 || (ids.length >= 2 && ids.length === fingersDown())) gestureTip(false);
      ids.forEach(function (id) { cancelTouch(id); });
    }, { passive: false });
  }
  pad.addEventListener("pointerdown", function (ev) {
    if (TOUCH && ev.pointerType === "touch") return; // handled by the touch events above
    var s = sOf(ev.target); if (s === null) return;
    ev.preventDefault(); audio();
    try { pad.setPointerCapture(ev.pointerId); } catch (e) {}
    fingerDown("p" + ev.pointerId, s, ev.clientX, ev.clientY, ev.pointerType === "touch"); sync();
  });
  pad.addEventListener("pointermove", function (ev) { if (TOUCH && ev.pointerType === "touch") return; fingerMove("p" + ev.pointerId, ev.clientX, ev.clientY); });
  function up(ev) { if (TOUCH && ev.pointerType === "touch") return; fingerUp("p" + ev.pointerId); }
  // pointercancel: the phone took this touch away (3-finger gesture, palm rejection). No "finger lifted" will ever
  // come for it. While other fingers are still playing, its note keeps sounding and stops with them; if the phone
  // took every finger, the notes stop at once, so nothing is ever left ringing on its own.
  function dropOrphans() {
    clearTimeout(orphanT); orphans = {}; dropWant("o"); sync();
  }
  function cancelTouch(id) {
    var cur = fingers[id]; if (cur === undefined) return;
    delete fingers[id]; delete landed[id]; delete want["f" + id];
    orphans[id] = cur; want["o" + id] = cur;
    clearTimeout(orphanT);
    // cancels for several fingers arrive one after another; give them a moment, then decide
    orphanT = setTimeout(function () { if (!fingersDown()) dropOrphans(); else orphanT = setTimeout(dropOrphans, 4000); }, 120);
    sync(); dbg("✕ फ़ोन ने छूना रद्द किया " + id + " " + plain(cur));
    if (!fingersDown() && refit.later) setTimeout(refit, 150);
  }
  // Many Android phones (Redmi/Xiaomi/POCO, Realme, Oppo, OnePlus, Vivo) keep a "3-finger screenshot" or
  // "3-finger touch and hold" gesture on. When 3 fingers land together the phone takes the touches away from the
  // page: the browser sends pointercancel for every finger and the chord stops. A web page can't switch that off,
  // so when it happens we show, once, where to switch it off on the phone.
  // on-screen event log, only where the page sets window.HM_DEBUG (the preview), to see on a real phone what stops a note
  var dbgEl = null;
  function dbg(t) {
    if (!window.HM_DEBUG) return;
    if (!dbgEl && ac) t += " | देरी: " + Math.round(1000 * ((ac.baseLatency || 0) + (ac.outputLatency || 0))) + " ms | " + (TOUCH ? "touch" : "pointer");
    if (!dbgEl) { dbgEl = document.createElement("pre"); dbgEl.className = "hm-dbg"; document.body.appendChild(dbgEl); }
    var line = (performance.now() / 1000).toFixed(2) + " " + t + " | बज रहे: " + Object.keys(voices).length + (ac ? " | " + ac.state : "");
    dbgEl.textContent = (line + "\n" + dbgEl.textContent).split("\n").slice(0, 14).join("\n");
  }
  var cancels = [];
  pad.addEventListener("pointercancel", function (ev) {
    if (TOUCH && ev.pointerType === "touch") return;
    var id = "p" + ev.pointerId; if (fingers[id] === undefined) return;
    var now = Date.now(); cancels = cancels.filter(function (x) { return now - x < 250; }); cancels.push(now);
    if (fingersDown() >= 3 || cancels.length >= 2) gestureTip(false);
    cancelTouch(id);
  });
  pad.addEventListener("pointerup", up);
  pad.addEventListener("lostpointercapture", function (ev) { up(ev); });
  pad.addEventListener("gesturestart", function (e) { e.preventDefault(); }, { passive: false });
  if (!TOUCH) ["touchstart", "touchmove"].forEach(function (t) { pad.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  pad.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });

  // computer keyboard
  function typing(ev) { var t = ev.target; return t && (t.tagName === "INPUT" && t.type !== "range" && t.type !== "checkbox" || t.tagName === "TEXTAREA" || t.isContentEditable); }
  document.addEventListener("keydown", function (ev) {
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || typing(ev)) return;
    var s = KEYMAP[ev.key.toLowerCase()]; if (s === undefined) return;
    if (ev.target.tagName === "SELECT") return;
    ev.preventDefault(); audio(); setWant("k" + (ev.code || ev.key.toLowerCase()), s);
  });
  document.addEventListener("keyup", function (ev) { if (want["k" + (ev.code || ev.key.toLowerCase())] !== undefined) setWant("k" + (ev.code || ev.key.toLowerCase()), null); });
  // blur stops only computer-keyboard notes (their keyup would never come); fingers stay. A hidden page stops all.
  window.addEventListener("blur", function () { dbg("blur"); dropWant("k"); sync(); });
  document.addEventListener("visibilitychange", function () { dbg("page " + document.visibilityState); if (document.hidden) allOff(); });

  // controls
  root.querySelector(".hm-sa").addEventListener("change", function () {
    saPc = +this.value; store.sa = saPc; save(); allOff(); fitView(); drawKeys(); if (window._hmRelabel) window._hmRelabel();
    var d = root.querySelector(".hm-drone"); if (d.checked) setDrone(true);
  });
  root.querySelector(".hm-volr").addEventListener("input", function () {
    vol = +this.value; store.vol = vol; save(); if (master) master.gain.value = LOUD * vol;
  });
  root.querySelector(".hm-mech").addEventListener("input", function () {
    mech = +this.value; store.mech = mech; save(); breathe();
  });
  // ---------- MIDI input (Web MIDI: Chrome, Edge, Opera; not Safari/Firefox) ----------
  var midiBtn = root.querySelector(".hm-midi"), midiSt = root.querySelector(".hm-midist"), midiOn = {};
  function midiMsg(ev) {
    var d = ev.data, cmd = d[0] & 0xf0, note = d[1], vel = d[2];
    var s = note - 60 - saPc; // middle C on the controller = मध्य सा when सा is सफ़ेद 1
    if (cmd === 0x90 && vel > 0) { audio(); midiOn[note] = s; setWant("m" + note, s); }
    else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) { if (note in midiOn) { delete midiOn[note]; setWant("m" + note, null); } }
  }
  midiBtn.addEventListener("click", function () {
    if (!navigator.requestMIDIAccess) { midiSt.textContent = "यह ब्राउज़र MIDI नहीं चलाता — कंप्यूटर पर Chrome या Edge में खोलें।"; return; }
    audio();
    navigator.requestMIDIAccess().then(function (acc) {
      function hook() {
        var names = [];
        acc.inputs.forEach(function (inp) { inp.onmidimessage = midiMsg; names.push(inp.name); });
        midiSt.textContent = names.length ? "जुड़ा: " + names.join(", ") + " — अब बजाइए।" : "कोई MIDI कीबोर्ड नहीं मिला। केबल लगाकर फिर दबाएँ।";
        midiBtn.textContent = names.length ? "MIDI जुड़ा ✓" : "MIDI कीबोर्ड जोड़ें";
      }
      hook(); acc.onstatechange = hook;
    }, function () { midiSt.textContent = "MIDI की अनुमति नहीं मिली। ब्राउज़र की अनुमति देकर फिर कोशिश करें।"; });
  });
  var droneChk = root.querySelector(".hm-drone"), droneBtn = root.querySelector(".hm-dronebtn");
  function droneTo(on) { droneChk.checked = on; droneBtn.setAttribute("aria-pressed", on); setDrone(on); }
  droneChk.addEventListener("change", function () { droneTo(this.checked); });
  droneBtn.addEventListener("click", function () { droneTo(!droneChk.checked); });
  function stepSa(d) { var sel = root.querySelector(".hm-sa"); sel.value = (saPc + d + 12) % 12; sel.dispatchEvent(new Event("change")); }
  root.querySelector(".hm-sup").addEventListener("click", function () { stepSa(1); });
  root.querySelector(".hm-sdown").addEventListener("click", function () { stepSa(-1); });
  root.querySelector(".hm-names").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    names = b.dataset.v; store.names = names; save();
    Array.prototype.forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
    drawKeys(); if (window._hmRelabel) window._hmRelabel();
  });
  root.querySelector(".hm-bass").addEventListener("change", function () { bassOn = this.checked; store.bass = bassOn; save(); });
  root.querySelector(".hm-coup").addEventListener("change", function () { coupOn = this.checked; store.coup = coupOn; save(); });
  root.querySelector(".hm-high").addEventListener("change", function () { highOn = this.checked; store.high = highOn; save(); });
  root.querySelector(".hm-echo").addEventListener("change", function () {
    echoOn = this.checked; store.echo = echoOn; save(); if (roomWet) roomWet.gain.value = echoOn ? WET : 0;
  });
  // quick chips on the rail mirror the कपलर / गूँज stops in the drawer
  [["hm-qcoup", "hm-coup"], ["hm-qecho", "hm-echo"]].forEach(function (p) {
    var chip = root.querySelector("." + p[0]), box = root.querySelector("." + p[1]);
    chip.addEventListener("click", function () { box.checked = !box.checked; box.dispatchEvent(new Event("change")); });
    box.addEventListener("change", function () { chip.setAttribute("aria-pressed", box.checked); });
  });
  root.dataset.skin = skin;
  root.querySelector(".hm-skin").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    skin = b.dataset.v; store.skin = skin; save(); root.dataset.skin = skin;
    Array.prototype.forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
  });
  root.querySelector(".hm-dual").addEventListener("change", function () {
    dualPref = this.checked; store.dual = dualPref; save(); allOff(); fitView(); drawKeys();
  });
  root.querySelector(".hm-showkeys").addEventListener("change", function () {
    showKeys = this.checked; store.keys = showKeys; save(); root.classList.toggle("nokeys", !showKeys);
  });

  // ---------- ad slot (only when the page turns ads on — after AdSense approval) ----------
  // A = thin strip in the grille (keys and buttons kept clear of it), B = below the harmonium on web pages
  // (never in play mode), C = on the song panel once a song ends. Never over the keys, never mid-play full screen.
  function adFill(box, slot, style) {
    if (!box) return false;
    if (!(data.ads && data.adClient && slot)) { box.remove(); return false; }
    box.hidden = false;
    box.querySelector("div").innerHTML = '<ins class="adsbygoogle" style="' + style + '" data-ad-client="' + data.adClient + '" data-ad-slot="' + slot + '"></ins>';
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    return true;
  }
  if (adFill(root.querySelector(".hm-ad"), data.adSlot, "display:inline-block;width:320px;height:50px")) root.classList.add("has-ad");
  adFill(root.querySelector(".hm-ad-below"), data.adSlotBelow, "display:block");
  var endAd = root.querySelector(".hm-ad-end"), endAdOn = !!(endAd && data.ads && data.adClient && data.adSlotEnd), endAdDone = false;
  if (endAd && !endAdOn) { endAd.remove(); endAd = null; }
  function showEndAd(on) {
    if (!endAd) return;
    if (on && !endAdDone) { endAdDone = adFill(endAd, data.adSlotEnd, "display:block"); }
    endAd.hidden = !on;
  }

  // जाँच लॉग: on-screen list of every touch, lift, phone-cancel and the audio delay, for this visit only
  root.querySelector(".hm-dbgchk").addEventListener("change", function () {
    window.HM_DEBUG = this.checked;
    if (!this.checked) { if (dbgEl) { dbgEl.remove(); dbgEl = null; } return; }
    audio(); dbg("जाँच चालू — अब chord बजाएँ");
  });
  if (touchy) root.classList.add("lite"); // phones: no flying notes while playing

  // start fetching the recorded sound at once (the context stays silent until the first tap)
  fetchSamples();
  setTimeout(function () { try { audio(); } catch (e) {} }, 600);

  // ---------- song player ----------
  if (!songs.length) return;
  var sel = root.querySelector(".hm-songsel"), linesEl = root.querySelector(".hm-lines"), status = root.querySelector(".hm-status");
  var playBtn = root.querySelector(".hm-play"), pracBtn = root.querySelector(".hm-practice");
  var tempo = root.querySelector(".hm-tempo input"), bpmEl = root.querySelector(".hm-bpm"), loopEl = root.querySelector(".hm-loop");
  var song = null, lines = [], cur = { l: 0, i: 0 }, timer = null, mode = null, chipEls = [];
  function showSpeed() { bpmEl.textContent = speed + "%" + (speed === 100 ? " (असली)" : ""); tempo.value = speed; }
  showSpeed();

  function loadSong(id) {
    stop();
    song = null; lines = []; linesEl.innerHTML = ""; chipEls = [];
    songs.forEach(function (sg) { if (sg.id === id) song = sg; });
    playBtn.disabled = pracBtn.disabled = !song;
    if (nowEl) nowEl.hidden = true;
    if (!song) { status.textContent = "ऊपर से कोई गाना चुनें, या पट्टियों पर खुला बजाएँ।"; return; }
    speed = 100; showSpeed();
    var taal = song.taal || 0;
    lines = song.lines.map(function (ln) {
      var ns = parse(ln.n), u = 0, bs = ln.b ? ln.b.trim().split(/\s+/) : null, k = 0;
      ns.forEach(function (n) { u += n.dur; if (bs && n.s !== null) n.b = bs[k++] || ""; });
      var pad = taal ? (taal - u % taal) % taal : (song.gap || 0);
      var L = ns[ns.length - 1], breath = taal ? Math.max(1, Math.round(taal / 4)) : pad;
      if (pad > breath && L && L.s !== null) { L.dur += pad - breath; pad = breath; } // hold the last word first…
      if (pad) { if (L && L.s === null) L.dur += pad; else ns.push({ s: null, dur: pad }); } // …then breathe
      if (ns.length) ns[ns.length - 1].last = true;
      return { t: ln.t, notes: ns };
    });
    renderLines();
    cur = { l: 0, i: 0 }; mark();
    status.textContent = "▶ बजाएँ से धुन सुनें, या ✋ अभ्यास मोड में ख़ुद बजाएँ। किसी पंक्ति पर टैप करके वहाँ से शुरू करें।";
  }
  function renderLines() {
    linesEl.innerHTML = lines.map(function (ln, li) {
      return '<li data-l="' + li + '"><p class="hm-lyric">' + ln.t + '</p><p class="hm-notes">' +
        ln.notes.map(function (n, ni) {
          if (n.s === null) return '<span class="chip rest" data-i="' + ni + '" title="विराम">' + new Array(n.dur + 1).join("॰") + "</span>";
          var nt = label(n.s) + (n.dur > 1 ? '<i class="hold">' + new Array(n.dur).join("–") + "</i>" : "");
          if (n.b === undefined) return '<span class="chip" data-i="' + ni + '">' + nt + "</span>";
          return '<span class="chip by" data-i="' + ni + '"><b class="syl' + (n.b === "ऽ" ? " cont" : "") + '">' + n.b + '</b><span class="nt">' + nt + "</span></span>"; }).join("") +
        "</p></li>";
    }).join("");
    chipEls = lines.map(function (ln, li) { return linesEl.querySelectorAll('li[data-l="' + li + '"] .chip'); });
    lastL = -1;
    if (nowN) { // one long track of every line; the current note stays in the middle and the track slides under it
      nowN.innerHTML = lines.map(function (ln, li) { return linesEl.querySelector('li[data-l="' + li + '"] .hm-notes').innerHTML; }).join('<span class="brk">|</span>');
      var all = nowN.querySelectorAll(".chip"), k = 0;
      nowFlat = all; nowChips = lines.map(function (ln) { var a = []; ln.notes.forEach(function () { a.push(all[k++]); }); return a; });
      nowN.style.transform = "";
    }
  }
  function slideNow() {
    if (!nowN || nowEl.hidden) return;
    var c = nowChips[cur.l] && nowChips[cur.l][cur.i]; if (!c) return;
    var at = Array.prototype.indexOf.call(nowFlat, c);
    Array.prototype.forEach.call(nowFlat, function (x, i) { var d = Math.abs(i - at); x.classList.toggle("on", d === 0); x.classList.toggle("near", d > 0 && d <= 2); x.classList.toggle("done", i < at); });
    var w = nowN.parentNode.clientWidth;
    nowN.style.transform = "translateX(" + Math.round(w / 2 - (c.offsetLeft + c.offsetWidth / 2)) + "px)";
  }
  // keep the current line in view inside the song box (never scrolls the page), and mirror it in the strip above the keys
  var nowEl = root.querySelector(".hm-now"), nowT = nowEl && nowEl.querySelector(".hm-now-t"), nowN = nowEl && nowEl.querySelector(".hm-now-n"), nowChips = [], nowFlat = [], lastL = -1;
  window.addEventListener("resize", function () { slideNow(); });
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function followLine(li) {
    var b = linesEl;
    if (li && b.scrollHeight > b.clientHeight + 2) {
      var d = li.getBoundingClientRect().top - b.getBoundingClientRect().top;
      if (d < 0 || d + li.offsetHeight > b.clientHeight) b.scrollTo({ top: b.scrollTop + d - Math.round(b.clientHeight * 0.2), behavior: calm ? "auto" : "smooth" });
    }
    if (nowEl) {
      nowEl.hidden = !li;
      if (li) nowT.textContent = lines[cur.l].t + "  (" + (cur.l + 1) + "/" + lines.length + ")";
    }
  }
  window._hmRelabel = function () { if (song) { renderLines(); mark(); } };
  function mark() {
    Array.prototype.forEach.call(linesEl.querySelectorAll(".chip.on, li.on"), function (x) { x.classList.remove("on"); });
    Array.prototype.forEach.call(root.querySelectorAll(".key.next"), function (x) { x.classList.remove("next"); });
    var li = linesEl.querySelector('li[data-l="' + cur.l + '"]'); if (li) li.classList.add("on");
    if (cur.l !== lastL || !li) { lastL = cur.l; followLine(li); }
    var c = chipEls[cur.l] && chipEls[cur.l][cur.i]; if (c) c.classList.add("on");
    slideNow();
    var n = lines[cur.l] && lines[cur.l].notes[cur.i];
    if (n && n.s !== null && dual && !keyEls[n.s]) showKey(null, n.s);
    else if (n && n.s !== null && keyEls[n.s]) { keyEls[n.s].classList.add("next"); showKey(keyEls[n.s], n.s); }
  }
  function advance() {
    cur.i++;
    if (cur.i >= lines[cur.l].notes.length) {
      cur.i = 0;
      if (!loopEl.checked) cur.l++;
      if (cur.l >= lines.length) { cur.l = 0; mark(); stop(); status.textContent = "🙏 पूरा हुआ! फिर से बजाने के लिए ▶ दबाएँ।"; showEndAd(true); return false; }
    }
    return true;
  }
  var due = 0; // wall-clock time the current note should start; keeps tempo steady (no drift)
  function step() {
    var n = lines[cur.l].notes[cur.i], beat = 60000 / ((song.bpm || 120) * speed / 100), now = performance.now();
    if (!due || now - due > 250) due = now;
    mark(); if (n.s !== null) setWant("p", n.s);
    var end = due + n.dur * beat, gapMs = n.last ? beat * 0.35 : Math.min(60, beat * 0.12); // lift before the next note; a breath at line end
    timer = setTimeout(function () {
      setWant("p", null);
      if (mode !== "play") return;
      due = end;
      if (advance()) timer = setTimeout(step, Math.max(0, due - performance.now()));
    }, Math.max(0, end - gapMs - now));
  }
  function stop() {
    clearTimeout(timer); timer = null; mode = null; setWant("p", null);
    playBtn.textContent = "▶ बजाएँ"; pracBtn.textContent = "✋ अभ्यास मोड";
    playBtn.classList.remove("on"); pracBtn.classList.remove("on");
  }
  function skipRests() { var guard = 0; while (lines[cur.l].notes[cur.i].s === null && guard++ < 999) { if (!advance()) return false; } mark(); return true; }
  function prompt() {
    if (!skipRests()) return;
    var n = lines[cur.l].notes[cur.i];
    status.innerHTML = "अब दबाएँ: <b>" + plain(n.s) + "</b>" + (showKeys && KEYOF[n.s] ? " (कीबोर्ड पर " + KEYOF[n.s].toUpperCase() + ")" : "");
  }
  var played = false;
  function onPlayed(s) {
    if (mode !== "practice" || played) return;
    var n = lines[cur.l].notes[cur.i];
    if (s !== n.s) { status.innerHTML = "यह " + plain(s) + " है — <b>" + plain(n.s) + "</b> दबाएँ (चमकती पट्टी)।"; return; }
    played = true;
    setTimeout(function () {
      played = false;
      if (mode !== "practice") return;
      if (advance()) { mark(); prompt(); }
    }, 60);
  }
  playBtn.addEventListener("click", function () {
    if (mode === "play") { stop(); status.textContent = "रुका हुआ। ▶ से वहीं से आगे बजेगा।"; return; }
    stop(); if (!audio()) return;
    showEndAd(false);
    mode = "play"; playBtn.textContent = "⏸ रोकें"; playBtn.classList.add("on");
    status.textContent = "धुन बज रही है — चमकती पट्टी देखते रहें।"; due = 0; step();
  });
  pracBtn.addEventListener("click", function () {
    if (mode === "practice") { stop(); status.textContent = "अभ्यास रोका।"; return; }
    stop(); audio();
    showEndAd(false);
    mode = "practice"; pracBtn.textContent = "✋ अभ्यास बंद करें"; pracBtn.classList.add("on");
    mark(); prompt();
  });
  tempo.addEventListener("input", function () { speed = +this.value; showSpeed(); });
  root.querySelector(".hm-reset").addEventListener("click", function () { speed = 100; showSpeed(); });
  linesEl.addEventListener("click", function (ev) {
    var li = ev.target.closest("li"); if (!li) return;
    var chip = ev.target.closest(".chip");
    var wasPlaying = mode;
    stop();
    cur = { l: +li.dataset.l, i: chip ? +chip.dataset.i : 0 }; mark();
    if (wasPlaying === "practice") { mode = "practice"; pracBtn.textContent = "✋ अभ्यास बंद करें"; pracBtn.classList.add("on"); prompt(); }
    else status.textContent = "यहीं से शुरू होगा — ▶ बजाएँ या ✋ अभ्यास मोड दबाएँ।";
  });
  sel.addEventListener("change", function () { loadSong(this.value); });
  var start = data.start || "";
  sel.value = start; loadSong(start);
  window.hmLoadSong = function (id) { sel.value = id; loadSong(id); };
  if (data.app) {
    // song sheet in the app: open = full list over the keys; mini = a thin strip over the reed cover while playing,
    // so the keys stay free; ✕ always stops and returns to the plain harmonium.
    var sb = root.querySelector(".hm-songsbtn");
    root.classList.add("app"); setTimeout(function () { root.classList.add("ready"); }, 400);
    function sheetTo(state) {
      root.classList.toggle("sheet", state !== "closed"); root.classList.toggle("mini", state === "mini");
      sb.setAttribute("aria-expanded", state !== "closed");
      var cur = linesEl.querySelector("li.on"); if (cur && state === "mini") cur.scrollIntoView({ block: "nearest" });
    }
    window.hmSheet = sheetTo;
    sb.addEventListener("click", function () { sheetTo(root.classList.contains("sheet") && !root.classList.contains("mini") ? "closed" : "open"); });
    root.querySelector(".hm-shut").addEventListener("click", function () { stop(); status.textContent = ""; sheetTo("closed"); });
    root.querySelector(".hm-expand").addEventListener("click", function () { sheetTo("open"); });
    playBtn.addEventListener("click", function () { if (mode === "play") sheetTo("mini"); });
    pracBtn.addEventListener("click", function () { if (mode === "practice") sheetTo("mini"); });
    linesEl.addEventListener("click", function () { if (root.classList.contains("mini")) sheetTo("open"); }, true);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && root.classList.contains("sheet")) sheetTo("closed"); });
  }
})();
