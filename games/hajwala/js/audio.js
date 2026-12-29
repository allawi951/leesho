// الصوت: مكينة مبنية من نبضات الاحتراق + تسجيلات حقيقية (CC0) للصدمات والزجاج والجمهور والمطر
// مستوى الصوت: 0 و25 و50 و75 و100، و75 هو المستوى الأصلي
const vGain = l => (l / 75) ** 1.5, volRow = (k, n, v) => `<div class="vol" role="group" aria-label="${n}"><b>${n}</b><span>${[0, 25, 50, 75, 100].map(l => `<button type="button" data-vol="${k}" data-l="${l}" aria-pressed="${l === v}"${l && l <= v ? ' class="lo"' : ''}>${l}</button>`).join('')}</span></div>`;
const snd = { on: false, vs: 75, vm: 0, station: 0, buf: {}, eng: {} };
const STATIONS = ['بدون راديو', 'إيقاع البر', 'ليل المدينة'];
const BANK = [900, 1700, 2900, 4500, 6600];
const ENG = { // عدد السلندرات، رنين العادم، خشونة، نعومة
  i4: { n: 4, f: [118, 260, 610, 1350], g: [1, .8, .5, .22], un: .05, amp: [1, .93, 1.04, .96], dr: 2.6 },
  i6: { n: 6, f: [96, 215, 520, 1180], g: [1, .9, .5, .2], un: .03, amp: [1, .96, 1.03, .97, 1.02, .98], dr: 2.4 },
  v8: { n: 8, f: [68, 150, 340, 880], g: [1.3, 1, .55, .2], un: .16, amp: [1, .62, 1.1, .8, .6, 1.12, .74, .95], dr: 3.2 },
  diesel: { n: 4, f: [82, 190, 760, 2100], g: [1.1, .7, .55, .5], un: .06, amp: [1, .85, 1.08, .9], dr: 3 },
};
function ringBuf(n, fill) { const b = snd.ctx.createBuffer(1, n, snd.ctx.sampleRate); fill(b.getChannelData(0), snd.ctx.sampleRate); return b; }
function reson(src, sr, f, q) { // مرشح رنين دائري حتى تكون الحلقة بدون طقّة
  const w = 2 * Math.PI * f / sr, r = Math.exp(-w / (2 * q)), a1 = 2 * r * Math.cos(w), a2 = -r * r, g = (1 - r) * 1.6, n = src.length, o = new Float32Array(n); let y1 = 0, y2 = 0;
  for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { const y = src[i] * g + a1 * y1 + a2 * y2; y2 = y1; y1 = y; o[i] = y; } return o;
}
function norm(d, k) { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); m = k / (m || 1); for (let i = 0; i < d.length; i++) d[i] *= m; }
function engineBank(type) {
  if (snd.eng[type]) return snd.eng[type]; const E = ENG[type], sr = snd.ctx.sampleRate;
  return snd.eng[type] = BANK.map(rpm => {
    const T = 120 / rpm, cyc = Math.max(4, Math.round(1.1 / T)), n = Math.round(cyc * T * sr), raw = new Float32Array(n), off = E.amp.map((_, i) => (Math.sin(i * 7.3) * E.un) / E.n);
    const t1 = clamp(T / E.n * .32, .0011, .0045), t2 = t1 * .22, len = Math.min(n - 1, Math.floor(t1 * 7 * sr));
    for (let c = 0; c < cyc; c++) for (let k = 0; k < E.n; k++) {
      const s = Math.floor((c + k / E.n + off[k] + (Math.random() - .5) * .006) * T * sr), a = E.amp[k] * (.93 + Math.random() * .14);
      for (let i = 0; i < len; i++) { const t = i / sr; raw[(s + i + n) % n] += a * (Math.exp(-t / t1) - Math.exp(-t / t2)) * (1 + (Math.random() - .5) * .5); }
    }
    let mean = 0; for (const v of raw) mean += v / n; for (let i = 0; i < n; i++) raw[i] -= mean;
    const out = new Float32Array(n); E.f.forEach((f, i) => { const r = reson(raw, sr, f * (1 + rpm / 16000), 1.5 + i * .6); norm(r, E.g[i]); for (let j = 0; j < n; j++) out[j] += r[j]; });
    norm(raw, .5); let p = 0; for (let j = 0; j < n; j++) { const h = raw[j] - p; p = raw[j]; out[j] = Math.tanh((out[j] * .8 + raw[j] * .7 + h * 1.4) * E.dr * .5); } norm(out, .9);
    return ringBuf(n, d => d.set(out));
  });
}
function squealBuf(f0, sd) { // احتكاك التصاق وانزلاق
  const sr = snd.ctx.sampleRate, n = sr * 2 | 0; return ringBuf(n, d => {
    let ph = 0, ph2 = .3, nz = 0; const wob = t => Math.sin(t * Math.PI * 2 * 3 + sd) * .02 + Math.sin(t * Math.PI * 2 * 7.5 + sd * 3) * .018 + Math.sin(t * Math.PI * 2 * 1 + sd) * .03;
    for (let i = 0; i < n; i++) { const t = i / sr, f = f0 * (1 + wob(t)); nz = nz * .6 + (Math.random() - .5) * .8; ph = (ph + (f + nz * f0 * .22) / sr) % 1; ph2 = (ph2 + (f * 1.493 + nz * f0 * .3) / sr) % 1; const am = .7 + .3 * Math.sin(t * Math.PI * 2 * 11 + 2 * Math.sin(t * 6.283 * 2)); d[i] = ((ph * 2 - 1) * .5 + (ph2 * 2 - 1) * .25) * am + nz * .55; }
    const a = reson(d, sr, f0 * 1.05, 5), b = reson(d, sr, f0 * 2.15, 6), c = reson(d, sr, 420, 1.2); norm(a, 1); norm(b, .5); norm(c, .45); for (let i = 0; i < n; i++) d[i] = Math.tanh((a[i] + b[i] + c[i]) * 1.3); norm(d, .8);
  });
}
function initAudio() {
  if (snd.ctx) { snd.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; setupAudio(new AC());
}
function setupAudio(c) {
  snd.ctx = c; const m = snd.master = c.createGain(); m.gain.value = .7 * vGain(snd.vs); const mg = snd.mus = c.createGain(); mg.gain.value = .7 * vGain(snd.vm); const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; const og = c.createGain(); og.gain.value = .78; mg.connect(cp); m.connect(cp).connect(og).connect(c.destination);
  const sr = c.sampleRate, ir = c.createBuffer(2, sr * 1.5, sr); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += ((Math.random() * 2 - 1) - lp) * (.7 * Math.exp(-t * 2) + .08); d[i] = lp * Math.exp(-t * 4.6) * (t < .012 ? 0 : 1); } for (const [t, a] of [[.031, .8], [.057, .6], [.09, .45]]) d[(t + ch * .004) * sr | 0] += a; }
  snd.rev = c.createGain(); const cv = c.createConvolver(); cv.buffer = ir; snd.wet = c.createGain(); snd.wet.gain.value = .3; snd.rev.connect(cv).connect(snd.wet).connect(m);
  const nb = snd.noise = c.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  snd.loopOf = (buf, type, f, q, rev) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r).connect(snd.rev); } s.start(0, Math.random() * buf.duration); return { g, b, s }; };
  snd.wind = snd.loopOf(nb, 'lowpass', 500, .5); snd.sand = snd.loopOf(nb, 'bandpass', 420, .6); snd.roll = snd.loopOf(nb, 'lowpass', 240, .7);
  snd.sq1 = snd.loopOf(squealBuf(760, 1), 'lowpass', 4200, .4, .35); snd.sq2 = snd.loopOf(squealBuf(980, 4), 'lowpass', 4600, .4, .35);
  const sc = c.createBuffer(1, sr * 2, sr), sd = sc.getChannelData(0); for (const [f, q, k] of [[640, 18, .5], [1430, 26, .5], [2380, 30, .45], [3700, 20, .4]]) { const r = reson(d, sr, f, q); norm(r, k); for (let i = 0; i < sd.length; i++) sd[i] += r[i]; } norm(sd, .8); snd.scrape = snd.loopOf(sc, 'highpass', 400, .4, .4);
  snd.radio = c.createGain(); snd.radio.gain.value = .5; snd.radio.connect(mg); snd.next = c.currentTime + .1; snd.step = 0;
  snd.ex = c.createGain(); snd.exlp = c.createBiquadFilter(); snd.exlp.type = 'lowpass'; snd.exlp.Q.value = .8; snd.ex.gain.value = 0; snd.exlp.connect(snd.ex).connect(m); const er = c.createGain(); er.gain.value = .3; snd.ex.connect(er).connect(snd.rev);
  setEngine(snd.want || 'i4');
  snd.ready = Promise.all(Object.entries(ASSETS).filter(([k]) => k.endsWith('.mp3')).map(async ([k, v]) => { try { const b = atob(v.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); snd.buf[k.slice(0, -4)] = await c.decodeAudioData(a.buffer); } catch (e) { console.warn('audio', k, e); } })).then(() => {
    const B = snd.buf; if (B.crowd) { snd.crowd = snd.loopOf(B.crowd, 'highpass', 180, .5, .25); } if (B.rain) snd.rain = snd.loopOf(B.rain, 'highpass', 120, .5); if (B.siren) snd.siren = snd.loopOf(B.siren, 'lowpass', 3800, .5, .5); if (B.emech) { snd.mech = snd.loopOf(B.emech, 'highpass', 300, .5); }
  });
}
function setEngine(type) {
  snd.want = type; if (!snd.ctx || snd.cur === type) return; snd.cur = type; for (const e of snd.es || []) { e.s.stop(); e.s.disconnect(); }
  snd.es = engineBank(type).map((b, i) => { const s = snd.ctx.createBufferSource(), g = snd.ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(snd.exlp); s.start(0, Math.random() * b.duration); return { s, g, r: BANK[i] }; });
}
function setA(p, v, t = .06) { p.setTargetAtTime(v, snd.ctx.currentTime, t); }
function play(n, v = 1, rate = 1, rev = .25, when = 0) {
  const c = snd.ctx, b = snd.buf[n]; if (!c || !b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(snd.master); if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r).connect(snd.rev); } s.start(c.currentTime + when);
}
const pick = a => a[Math.random() * a.length | 0], rr = (a, b) => a + Math.random() * (b - a);
function crashSound(v) { // v: شدة 0..1
  play('thud1', .5 + v * .6, rr(.7, .9), .3); play(pick(['mhit1', 'mhit2', 'mhit3']), .35 + v * .6, rr(.65, .95), .7); if (v > .25) play('crash1', v, rr(.75, 1), .6);
  if (v > .45) { play('slam', v * .8, .7, .4); play(pick(['mfall1', 'mfall2']), v * .75, rr(.75, 1), .8, .09); ring(v); } if (v > .5) { play(pick(['glass1', 'glass2']), v * .7, 1, .4, .03); play('glass3', v * .45, 1, .5, .3); }
}
function ring(v) { const c = snd.ctx, t = c.currentTime + .01, f0 = rr(170, 260); [1, 2.76, 5.4, 8.93, 11.3].forEach((k, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f0 * k * rr(.98, 1.02); g.gain.setValueAtTime(.07 * v / (1 + i * .5), t); g.gain.exponentialRampToValueAtTime(.0004, t + 1.3 / (1 + i * .55)); o.connect(g); g.connect(snd.rev); g.connect(snd.master); o.start(t); o.stop(t + 1.4); }); }
let lastTh = 0;
function updateAudio(s) {
  if (!snd.ctx || snd.ctx.state !== 'running') return; const c = snd.ctx, off = s.silent;
  const rpm = 820 + clamp(s.rpm, 0, 1.12) * 6100, run = off || s.engineOff ? 0 : 1; let mis = s.dmg > .7 && Math.random() < .06 ? .35 : 1;
  snd.es.forEach((e, i) => { e.s.playbackRate.setTargetAtTime(clamp(rpm / e.r, .45, 2), c.currentTime, .035); const l = Math.log(rpm), a = i ? Math.log(BANK[i - 1]) : -9, b = Math.log(e.r), d = i < 4 ? Math.log(BANK[i + 1]) : 99, k = l < b ? (i ? clamp((l - a) / (b - a), 0, 1) : 1) : (i < 4 ? clamp((d - l) / (d - b), 0, 1) : 1); setA(e.g.gain, Math.sqrt(k), .04); });
  setA(snd.exlp.frequency, 380 + s.throttle * 2600 + s.rpm * 2100, .05); setA(snd.ex.gain, run * mis * (.17 + s.throttle * .23 + s.rpm * .07) * (s.far ?? 1), .045);
  if (snd.mech) { setA(snd.mech.g.gain, run * (.03 + s.dmg * .09) * (s.far ?? 1)); snd.mech.s.playbackRate.setTargetAtTime(.7 + s.rpm * 1.3, c.currentTime, .05); }
  if (run && lastTh > .7 && s.throttle < .1 && s.rpm > .55) { for (let i = 0; i < 3; i++) if (Math.random() < .7) play('burst', rr(.12, .3), rr(.5, .8), .5, .05 + i * rr(.06, .13)); } lastTh = s.throttle;
  const q = off ? 0 : s.skid; setA(snd.sq1.g.gain, q * .23 * (.4 + .6 * clamp(1.4 - s.slip, 0, 1)), .05); setA(snd.sq2.g.gain, q * .2 * clamp(s.slip * 1.3, .2, 1), .05); setA(snd.sq1.s.playbackRate, .78 + s.speed * .008 + s.slip * .1, .08); setA(snd.sq2.s.playbackRate, .74 + s.speed * .007 + s.slip * .16, .08);
  setA(snd.scrape.g.gain, off ? 0 : s.scrape * .5, .03); setA(snd.scrape.s.playbackRate, .7 + s.speed * .015, .05); setA(snd.sand.g.gain, off ? 0 : s.sand * .3); setA(snd.roll.g.gain, off ? 0 : clamp(s.speed / 45, 0, 1) * .35 * (1 - s.sand)); setA(snd.wind.g.gain, off ? 0 : clamp(s.speed / 60, 0, 1) * .16 + s.storm * .4);
  if (snd.crowd) setA(snd.crowd.g.gain, off ? 0 : s.crowd * .85, .25); if (snd.rain) setA(snd.rain.g.gain, off ? 0 : s.rain * .55, .3); if (snd.siren) setA(snd.siren.g.gain, off ? 0 : s.siren * .3, .15); setA(snd.wet.gain, .22 + (s.echo || 0) * .75, .15);
  radioTick();
}
function drum(t, f, len, v, noise) {
  const c = snd.ctx, g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(snd.radio);
  if (noise) { const s = c.createBufferSource(); s.buffer = snd.noise; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; s.connect(b).connect(g); s.start(t, Math.random()); s.stop(t + len); }
  else { const o = c.createOscillator(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); o.connect(g); o.start(t); o.stop(t + len); }
}
function pluck(t, f, len, v, type = 'sawtooth', cut = 2200) {
  const c = snd.ctx, o = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); o.type = type; o.frequency.value = f; b.type = 'lowpass'; b.frequency.setValueAtTime(cut, t); b.frequency.exponentialRampToValueAtTime(250, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(b).connect(g).connect(snd.radio); o.start(t); o.stop(t + len);
}
const HIJAZ = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16], hz = (n, r = 146.8) => r * 2 ** (n / 12);
const TUNE = [4, , 5, 4, , 3, 2, , 3, , 2, 1, , 0, , , 4, , 7, 6, , 5, 4, , 5, 4, 3, , 2, , 1, 0];
function radioTick() {
  const c = snd.ctx; if (snd.next < c.currentTime) snd.next = c.currentTime + .05;
  if (!snd.station) return;
  while (snd.next < c.currentTime + .14) {
    const t = snd.next, s = snd.step++, i = s % 16;
    if (snd.station === 1) {
      if ([0, 3, 8, 11].includes(i)) drum(t, i % 8 ? 74 : 62, .28, .8); if ([2, 5, 6, 10, 13, 14].includes(i)) drum(t, 2600, .06, .3, 1); if (i % 8 === 4) { drum(t, 1300, .11, .55, 1); drum(t + .012, 1500, .09, .35, 1); }
      drum(t, 7500, .025, i % 2 ? .05 : .1, 1); const n = TUNE[s % 32], ph = ((s / 64) | 0) % 2;
      if (n !== undefined) { pluck(t, hz(HIJAZ[n] + (ph ? 0 : 12)), .34, .16); if (i % 4 === 0) pluck(t, hz(0) / 2, .5, .15, 'triangle'); }
      snd.next += .122;
    } else {
      const ch = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-2, 2, 5]][((s / 32) | 0) % 4];
      if (i % 4 === 0) drum(t, 50, .22, .8); if (i % 8 === 4) drum(t, 1800, .14, .35, 1); if (i % 2) drum(t, 8000, .03, .09, 1);
      if (i % 2 === 0) pluck(t, hz(ch[0], 73.4), .2, .3, 'sawtooth', 700); pluck(t, hz(ch[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + 12), .24, .085, 'square', 1700);
      snd.next += .128;
    }
  }
}
function sfx(k, v = 1) {
  const c = snd.ctx; if (!c) return; const t = c.currentTime + .005, keep = snd.radio; snd.radio = snd.master;
  if (k === 'bank') [0, 4, 7, 12].forEach((n, i) => pluck(t + i * .06, hz(n, 440), .3, .1, 'triangle', 4000));
  if (k === 'coin') [12, 19].forEach((n, i) => pluck(t + i * .07, hz(n, 520), .35, .13, 'sine', 5000));
  if (k === 'hit') crashSound(v);
  if (k === 'prop') { play(pick(['mhit2', 'mhit3']), .5, rr(1, 1.4)); play('thud1', .4, 1.3); }
  if (k === 'land') { play('thud1', .9 * v, .62); play('slam', .5 * v, .55); if (v > .6) play('mhit1', .4 * v, .6); }
  if (k === 'body') { play('thud1', 1, .8, .1); play('slam', .35, 1.2, .1); }
  if (k === 'horn') for (const [t, q] of CLUB.item('horn') || [[0, 1]]) play('horn', .7, q, .5, t);
  if (k === 'air') drum(t, 3400, .5, .16, 1);
  if (k === 'click') pluck(t, 660, .06, .05, 'triangle', 3000);
  if (k === 'beep') pluck(t, 880 * v, .22, .1, 'square', 2500);
  if (k === 'step') { drum(t, 700, .07, .12 * v, 1); }
  if (k === 'fail') [7, 3, 0].forEach((n, i) => pluck(t + i * .16, hz(n, 220), .35, .12, 'sawtooth', 1200));
  snd.radio = keep;
}
