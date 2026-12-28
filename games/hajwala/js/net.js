// الأونلاين: الغرف والنقاط والحفظ من Supabase، والحركة مباشرة بين أجهزة اللاعبين (WebRTC)، واحتياطي عبر القناة إذا تعذّر الاتصال المباشر
const NETC = { url: 'https://celkojpwhhofbjsbppiz.supabase.co', key: 'sb_publishable_70dwj6gxVI6ksJrj_-Mydw_O5ZtIt3X', site: 'https://allawi951.github.io/leesho/games/hajwala/' };
const CYC = 200, PLAY = 180, SEATC = ['#ffb52e', '#4fc3ff', '#7be07b', '#ff7ab8', '#c79bff'], ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
const ERRS = { bad_name: 'الاسم من حرفين إلى 14 حرف، بدون رموز', no_room: 'ما لقينا غرفة بهذا الكود', full: 'الغرفة مليانة، خمسة لاعبين حدها', bad_key: 'رمز الحساب غير صحيح', busy: 'فيه ضغط على الدخول، جرّب بعد دقيقة' };
const NET = { on: false, key: null, id: 0, name: '', peers: new Map(), rtc: new Map(), room: null, busy: false, final: null, brk: false, sendT: 0, infoT: 0, relT: 0, stats: { tx: 0, rx: 0, rel: 0 } };
const remotes = () => NET.on ? [...NET.peers.values()].filter(r => r.S && r.seen) : [];
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } }, lsSet = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
NET.key = lsGet('hajwala1_key'); NET.name = lsGet('hajwala1_name') || '';
async function rpc(f, a = {}, keep) {
  const r = await fetch(NETC.url + '/rest/v1/rpc/' + f, { method: 'POST', keepalive: !!keep, headers: { apikey: NETC.key, 'content-type': 'application/json' }, body: JSON.stringify(a) }), t = await r.text(), j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error(j?.message || 'net'); return j;
}
const netErr = e => ERRS[e.message] || 'ما قدرنا نوصل للسيرفر. تأكد من النت وجرّب مرة ثانية';

/* ---------- الحساب والحفظ ---------- */
const SAVEK = ['cash', 'xp', 'car', 'owned', 'up', 'paint', 'smoke', 'best', 'combo', 'seen', 'pt', 'ru', 'rim', 'lift', 'ts'];
const saveSig = () => JSON.stringify([save.cash, save.xp, save.owned, save.pt, save.ru, save.rim, save.lift, save.best, save.combo, save.smoke, Object.values(save.up).flat().reduce((a, b) => a + b, 0)]);
let _sig = null;
function touchSave() { if (_sig === null) return; const s = saveSig(); if (s !== _sig) { _sig = s; save.ts = Date.now(); NET.dirty = true; } } // يناديها store() قبل الحفظ
function pushSave(keep) { if (!NET.key || !NET.dirty) return; NET.dirty = false; const o = {}; for (const k of SAVEK) o[k] = save[k]; rpc('hj_save', { p_key: NET.key, p_save: o }, keep).catch(() => { NET.dirty = true; }); }
function takeSave(s) {
  for (const k of SAVEK) if (s[k] !== undefined && s[k] !== null) save[k] = s[k]; const ok = id => CARS.some(c => c.id === id); save.owned = [...new Set(['wanit', 'classic', 'jeep', ...(Array.isArray(save.owned) ? save.owned : [])])].filter(ok); if (!save.owned.includes(save.car)) save.car = 'wanit'; for (const k of ['cash', 'xp', 'combo']) save[k] = Math.max(0, +save[k] || 0);
  _sig = saveSig(); NET.dirty = false; if (game.state === 'menu') { calcStats(); setCar(); drawMenu(); } store();
}
async function login(key, force) {
  const u = await rpc('hj_login', { p_key: key }); NET.key = key; NET.id = u.id; NET.name = u.name; NET.me = u; lsSet('hajwala1_key', key); lsSet('hajwala1_name', u.name);
  if (u.save && (force || (u.save.ts || 0) > (save.ts || 0))) takeSave(u.save); else if (!u.save || (save.ts || 0) > (u.save.ts || 0)) { NET.dirty = true; pushSave(); } return u;
}
async function account(name) { // يضمن وجود حساب بالاسم المكتوب
  name = name.trim().replace(/\s+/g, ' '); if (NET.key && !NET.id) try { await login(NET.key); } catch (e) { if (e.message !== 'bad_key') throw e; NET.key = null; }
  if (!NET.key) { const r = await rpc('hj_register', { p_name: name }); NET.key = r.key; NET.id = r.id; NET.name = r.name; lsSet('hajwala1_key', r.key); lsSet('hajwala1_name', r.name); if (!save.paint && !Object.keys(save.pt).length) save.paint = Math.random() * PAINTS.length | 0; NET.dirty = true; pushSave(); }
  else if (name !== NET.name) { NET.name = await rpc('hj_rename', { p_key: NET.key, p_name: name }); lsSet('hajwala1_name', NET.name); }
}

/* ---------- الغرفة ---------- */
async function goOnline(kind, code) {
  if (NET.busy) return; NET.busy = true; netMsg('ندوّر لك غرفة...'); initAudio();
  try {
    await account($('oname').value); const r = await rpc('hj_join', { p_key: NET.key, p_code: kind === 'code' ? code : null, p_private: kind === 'new' }); if (NET.on) dropRoom(); enterRoom(r); NET.busy = false; netMsg('');
  } catch (e) { NET.busy = false; netMsg(netErr(e)); if (NET.on) { dropRoom(); toMenu(); } } NET.busy = false;
}
function enterRoom(r) {
  Object.assign(NET, { on: true, room: r, sid: r.sid, id: r.me, final: null, brk: false, round: r.round, sendT: 0, infoT: 0, relT: 0, retry: 0 }); NET.t0 = performance.now() - r.t * 1000; NET.now0 = r.now - performance.now() / 1000; NET.brk = r.t >= PLAY;
  NET.npcs = npcs; npcs = []; for (const n of NET.npcs) n.c.root.visible = false; document.body.classList.add('online'); roster(r.members); openChannel(); startMode('free'); $('obj').textContent = 'أونلاين'; const seat = r.members.find(m => m.id === NET.id)?.seat || 0; placePlayer(-24 + seat * 12, 172, Math.PI); cam.init = false; NET.score0 = 0; setCode();
  ui.toast(r.code ? 'غرفتك الخاصة: ' + r.code + '، أرسل الكود لأخوياك' : r.members.length > 1 ? 'دخلت غرفة فيها ' + r.members.length + ' لاعبين' : 'أنت أول واحد في الغرفة، والباقين يدخلون عليك', 6);
  clearInterval(NET.iv); NET.iv = setInterval(() => { roundTick(); if (++NET.bn % 5 === 0) beat(); }, 1000); NET.bn = 0;
}
function setCode() { $('bcode').textContent = NET.room.code ? 'الكود ' + NET.room.code : 'غرفة عامة'; $('copyRoom').hidden = !NET.room.code; }
function dropRoom() {
  if (!NET.on) return; NET.on = false; clearInterval(NET.iv); clearTimeout(NET.wsT); const w = NET.ws; NET.ws = null; try { w?.close(); } catch { } for (const id of [...NET.rtc.keys()]) dropRtc(id); for (const id of [...NET.peers.keys()]) dropPeer(id);
  npcs = NET.npcs; for (const n of npcs) n.c.root.visible = true; document.body.classList.remove('online'); $('res').className = ''; $('board').className = '';
}
function leaveRoom() { if (!NET.on) return; const s = NET.sid; dropRoom(); rpc('hj_leave', { p_key: NET.key, p_sid: s }, true).catch(() => { }); pushSave(); }
async function beat() {
  if (!NET.on || NET.beating) return; NET.beating = true; const sid = NET.sid;
  try {
    const r = await rpc('hj_beat', { p_key: NET.key, p_sid: sid, p_round: NET.round, p_score: Math.round(myScore()) }); if (!NET.on || NET.sid !== sid) return; NET.fail = 0;
    if (r.gone) { const c = NET.room.code; NET.beating = false; ui.toast('رجّعناك للغرفة'); return goOnline(c ? 'code' : 'quick', c); }
    const t0 = performance.now() - r.t * 1000; if (r.round !== NET.round && r.t > 3 && r.t < CYC - 3) { NET.round = r.round; NET.t0 = t0; NET.brk = r.t >= PLAY; NET.final = NET.brk ? game.score : null; if (!NET.brk) { game.score = 0; clearChain(); $('res').className = ''; } } else if (Math.abs(t0 - NET.t0) > 400 && r.round === NET.round) NET.t0 = t0; roster(r.members);
  } catch { if (++NET.fail > 2) ui.toast('النت ضعيف، نحاول نرجّعك', 3); } finally { NET.beating = false; }
}
const myScore = () => NET.final ?? game.score;
function roster(l) {
  const ids = new Set(l.map(m => m.id)); for (const id of [...NET.peers.keys()]) if (!ids.has(id)) { if (NET.peers.get(id).seen) ui.toast(NET.peers.get(id).name + ' طلع من الغرفة', 2.5); dropPeer(id); dropRtc(id); }
  for (const m of l) if (m.id !== NET.id) { let r = NET.peers.get(m.id); if (!r) { r = { id: m.id, name: m.name, seat: m.seat, score: m.score, since: performance.now(), buf: [], off: null, S: null, c: null, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, vy: 0, w: 0, wk: 0, stun: 0, foot: { on: false, x: 0, y: 0, z: 0, yaw: 0, sp: 0, ph: 0, down: 0, downT: 0, wave: 0, dance: 0 } }; NET.peers.set(m.id, r); if (NET.wsOk) link(m.id); } r.name = m.name; r.seat = m.seat; r.dbScore = m.score; }
  NET.mySeat = l.find(m => m.id === NET.id)?.seat || 0; NET.wins = Object.fromEntries(l.map(m => [m.id, m.wins]));
}
function roundTick() { // 180 ثانية لعب و20 نتائج
  if (!NET.on) return; let t = (performance.now() - NET.t0) / 1000; if (t >= CYC) { const n = Math.floor(t / CYC); NET.t0 += n * CYC * 1000; NET.round += n; t -= n * CYC; NET.brk = false; NET.final = null; clearChain(); game.score = 0; for (const r of NET.peers.values()) r.score = r.dbScore = 0; $('res').className = ''; ui.toast('بدت الجولة! أعلى نقاط يفوز', 3.5); sfx('beep', 1.5); }
  if (t >= PLAY && !NET.brk) { NET.brk = true; if (T.chain) bank(); NET.final = game.score; beat(); setTimeout(beat, 9500); sfx('bank'); }
  NET.left = NET.brk ? CYC - t : PLAY - t; const now = NET.now0 + performance.now() / 1000; sky.target = Math.floor(now / 170) % 3; if (game.state === 'play') sky.rate = .3; setWx([0, 0, 2, 0, 1, 0, 0, 3][Math.floor(now / 60) % 8]);
}
function ranking() { return [{ id: NET.id, name: NET.name, seat: NET.mySeat, score: myScore(), me: 1, mob: TC.on }, ...[...NET.peers.values()].map(r => ({ id: r.id, name: r.name, seat: r.seat, mob: r.mob, score: Math.max(r.score || 0, r.live ? 0 : r.dbScore || 0) }))].sort((a, b) => b.score - a.score); }
function drawBoard() {
  const l = ranking(), li = (e, i) => { const q = document.createElement('li'); q.className = e.me ? 'me' : ''; q.style.setProperty('--c', SEATC[e.seat]); const a = document.createElement('span'), b = document.createElement('b'); a.textContent = (i + 1) + '. ' + e.name; if (e.mob) { const m = document.createElement('i'); m.className = 'ph'; m.title = 'على الجوال'; a.append(m); } b.textContent = fmt(e.score); q.append(a, b); return q; }, s = Math.max(0, Math.ceil(NET.left ?? 0)), mm = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); $('board').className = 'on'; $('btime').textContent = NET.brk ? 'راحة' : mm; $('blist').replaceChildren(...l.map(li));
  if (NET.brk) { const w = l[0]; $('res').className = 'on'; $('rwin').textContent = l.length < 2 ? 'خلصت الجولة' : !w.score ? 'ما أحد جمع نقاط' : w.me ? 'فزت بالجولة!' : 'الفائز ' + w.name; $('rlist').replaceChildren(...l.map(li)); $('rnext').textContent = 'الجولة الجاية بعد ' + s; }
}

/* ---------- قناة التعارف ---------- */
function openChannel() {
  NET.wsOk = false; const w = NET.ws = new WebSocket(NETC.url.replace('http', 'ws') + '/realtime/v1/websocket?apikey=' + NETC.key + '&vsn=1.0.0'), tp = NET.tp = 'realtime:hj:' + NET.room.topic; let ref = 1;
  w.onopen = () => { w.send(JSON.stringify({ topic: tp, event: 'phx_join', ref: '1', join_ref: '1', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } })); w.hb = setInterval(() => w.readyState === 1 && w.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', ref: String(++ref), payload: {} })), 25000); };
  w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.topic !== tp) return; if (m.event === 'phx_reply' && m.ref === '1' && m.payload.status === 'ok' && !NET.wsOk) { NET.wsOk = true; NET.retry = 0; cast('s', { f: NET.id, k: 'h' }); for (const id of NET.peers.keys()) link(id); } else if (m.event === 'broadcast') onCast(m.payload.event, m.payload.payload); else if (m.event === 'phx_close' || m.event === 'phx_error') w.close(); };
  w.onclose = () => { clearInterval(w.hb); if (NET.ws !== w || !NET.on) return; NET.wsOk = false; NET.wsT = setTimeout(openChannel, Math.min(15000, 1500 * 2 ** NET.retry++)); };
}
function cast(ev, p) { const w = NET.ws; if (w && w.readyState === 1) w.send(JSON.stringify({ topic: NET.tp, event: 'broadcast', ref: null, join_ref: '1', payload: { type: 'broadcast', event: ev, payload: p } })); }
async function onCast(ev, m) {
  if (!m || typeof m.f !== 'number' || m.f === NET.id) return; if (ev === 'r') { const r = NET.peers.get(m.f), q = NET.rtc.get(m.f); if (r && !(q && q.ok)) recv(m.f, m.d, true); return; }
  if (ev !== 's' || (m.to && m.to !== NET.id)) return;
  try {
    if (m.k === 'h') { dropRtc(m.f); if (!NET.peers.has(m.f)) beat(); else link(m.f); }
    else if (m.k === 'o') { const q = mkRtc(m.f); await q.pc.setRemoteDescription({ type: 'offer', sdp: m.s }); await q.pc.setLocalDescription(await q.pc.createAnswer()); await gathered(q.pc); cast('s', { f: NET.id, to: m.f, k: 'a', s: q.pc.localDescription.sdp }); }
    else if (m.k === 'a') { const q = NET.rtc.get(m.f); if (q && q.pc.signalingState === 'have-local-offer') await q.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); }
  } catch (e) { console.warn('rtc', e.message); }
}

/* ---------- الاتصال المباشر ---------- */
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
function mkRtc(id) {
  const old = NET.rtc.get(id), tries = old ? old.tries : 0; dropRtc(id); const pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel('g', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), q = { pc, dc, ok: false, tries, at: performance.now() }; NET.rtc.set(id, q);
  dc.onopen = () => { q.ok = true; q.tries = 0; NET.infoT = 0; }; dc.onclose = () => { q.ok = false; }; dc.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 2000) try { recv(id, JSON.parse(e.data)); } catch { } }; pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') q.ok = false; }; return q;
}
function dropRtc(id) { const q = NET.rtc.get(id); if (q) { NET.rtc.delete(id); q.dc.onclose = null; try { q.pc.close(); } catch { } } }
async function link(id) { // صاحب الرقم الأصغر يبدأ
  if (NET.id > id || typeof RTCPeerConnection === 'undefined') return; const q = mkRtc(id); q.tries++; try { await q.pc.setLocalDescription(await q.pc.createOffer()); await gathered(q.pc); if (NET.rtc.get(id) === q) cast('s', { f: NET.id, to: id, k: 'o', s: q.pc.localDescription.sdp }); } catch (e) { console.warn('rtc', e.message); }
}

/* ---------- الإرسال والاستقبال ---------- */
const r2 = v => Math.round(v * 100) / 100;
function packet() {
  const st = game.state === 'play', f = foot, fl = (f.on ? 1 : 0) | (inp.th < 0 || inp.hb ? 2 : 0) | (P.nit ? 4 : 0) | ((P.sl || 0) > .15 || (P.sand && P.sp > 7) ? 8 : 0) | (P.air ? 16 : 0) | (f.down > 0 ? 32 : 0) | (f.wave > 0 ? 64 : 0) | (f.dance > 0 ? 128 : 0) | (game.horn > .9 ? 256 : 0), ski = P.ski ? P.ski.a * P.ski.side : P.crash > 0 ? Math.min(Math.PI, Math.abs(P.flip || 0)) * Math.sign(P.flip || 1) : 0;
  const a = [1, Math.round(performance.now()), fl, r2(P.x), r2(P.y - P.sink * .3), r2(P.z), r2(angDiff(P.yaw, 0)), st ? r2(P.vx) : 0, st ? r2(P.vz) : 0, st ? r2(P.w) : 0, r2(P.de || 0), r2(P.roll), r2(P.pit), st ? r2(P.vw) : 0, r2(ski), r2(car.health ?? 1), Math.round(myScore())]; if (f.on) a.push(r2(f.x), r2(f.y), r2(f.z), r2(angDiff(f.yaw, 0)), r2(f.sp)); return a;
}
const carInfo = () => { const o = game.ride ? {} : carOpt(stats.id); return [2, stats.id, car.color, r2(o.rust ?? stats.rust ?? 0), o.rim ?? -1, car.lift || 0, SMOKES[save.smoke], TC.on ? 1 : 0]; };
function recv(id, d, rel) {
  const r = NET.peers.get(id); if (!r || !Array.isArray(d)) return; NET.stats.rx++;
  if (d[0] === 2) { const [, cid, col, rust, rim, lift, smk] = d, hex = /^#[0-9a-f]{6}$/i; if (!CARS.some(c => c.id === cid) || !hex.test(col) || !hex.test(smk)) return; const k = JSON.stringify(d); if (r.ik === k) return; r.ik = k; r.mob = !!d[7]; const lk = JSON.stringify(d.slice(0, 7)); if (r.lk === lk) return; r.lk = lk; r.smk = new THREE.Color(smk); if (r.c) scene.remove(r.c.root); r.c = buildCar(cid, col, undefined, { rust: clamp(+rust || 0, 0, 1), rim: [0, 1, 2].includes(rim) ? rim : undefined }); r.c.lift = clamp(+lift || 0, -1, 1); r.c.root.visible = false; r.S = r.c.S; r.q = null; scene.add(r.c.root); return; }
  if (d[0] !== 1 || d.length < 17 || !d.every(Number.isFinite) || Math.abs(d[3]) > LIMIT + 9 || Math.abs(d[5]) > LIMIT + 9) return; const now = performance.now(), o = now - d[1]; if (r.rel !== !!rel) { r.rel = !!rel; r.off = null; r.buf = []; } r.off = r.off === null || Math.abs(o - r.off) > 4000 ? o : Math.min(r.off + .4, o); const b = r.buf; if (b.length && d[1] <= b[b.length - 1][1]) return; b.push(d); if (b.length > 30) b.shift(); r.last = now; r.score = clamp(d[16], 0, 1e7); r.live = true;
}
function netStep(dt) { // كل إطار
  if (!NET.on) return; const now = performance.now(); roundTick(); let un = false; for (const [id, r] of NET.peers) { const q = NET.rtc.get(id); if (!(q && q.ok)) { if (now - r.since > 6000) un = true; if (NET.wsOk && NET.id < id && (!q || now - q.at > 9000) && (q ? q.tries : 0) < 4) link(id); } }
  if (car && now > NET.sendT) { NET.sendT = now + 62; const s = JSON.stringify(packet()), inf = now > NET.infoT; if (inf) NET.infoT = now + 2000; const i = inf && JSON.stringify(carInfo()); for (const q of NET.rtc.values()) if (q.ok && q.dc.readyState === 'open' && q.dc.bufferedAmount < 9000) { if (i) q.dc.send(i); q.dc.send(s); NET.stats.tx++; } }
  if (car && un && now > NET.relT) { NET.relT = now + 650; NET.reln = (NET.reln || 0) + 1; cast('r', { f: NET.id, d: NET.reln % 6 === 1 ? carInfo() : packet() }); NET.stats.rel++; }
  for (const r of NET.peers.values()) moveRemote(r, dt, now); if ((NET.bdT = (NET.bdT || 0) - dt) < 0) { NET.bdT = .25; drawBoard(); }
}
function moveRemote(r, dt, now) {
  if (!r.c || !r.buf.length) return; const t = now - r.off - (r.rel ? 900 : 130), b = r.buf; while (b.length > 2 && b[1][1] <= t) b.shift(); const A = b[0], B = b[1] || A; let k, x, z, y, yaw;
  if (B !== A && t < B[1]) { k = clamp((t - A[1]) / (B[1] - A[1]), 0, 1); const h = (B[1] - A[1]) / 1000, k2 = k * k, k3 = k2 * k, h00 = 2 * k3 - 3 * k2 + 1, h10 = k3 - 2 * k2 + k, h01 = -2 * k3 + 3 * k2, h11 = k3 - k2, far = Math.hypot(A[3] - B[3], A[5] - B[5]) > 60 * h + 6; if (far) { x = B[3]; z = B[5]; } else { x = h00 * A[3] + h10 * h * A[7] + h01 * B[3] + h11 * h * B[7]; z = h00 * A[5] + h10 * h * A[8] + h01 * B[5] + h11 * h * B[8]; } y = lerp(A[4], B[4], k); yaw = A[6] + angDiff(B[6], A[6]) * k; }
  else { const L = t < A[1] ? A : B, e = clamp((t - L[1]) / 1000, 0, r.rel ? .7 : .3); k = 1; x = L[3] + L[7] * e; z = L[5] + L[8] * e; y = L[4]; yaw = L[6] + L[9] * e; }
  const L = B, stale = now - r.last > 1600, g = groundH(x, z); if (!(L[2] & 16) && Math.abs(y - g) < 1.2) y = g; r.seen = true; r.x = x; r.y = y; r.z = z; r.yaw = yaw; r.vx = stale ? 0 : lerp(A[7], B[7], k); r.vz = stale ? 0 : lerp(A[8], B[8], k); r.w = r.wk = 0; r.air = !!(L[2] & 16); r.sp = Math.hypot(r.vx, r.vz); const c = r.c, S = r.S; c.root.visible = true; poseCar(c, r, dt);
  const ski = L[14]; if (ski) { _v.q2.setFromEuler(_v.e.set(0, 0, -ski)); c.root.quaternion.multiply(_v.q2); const a = Math.abs(ski); c.root.position.y += Math.sin(Math.min(a, Math.PI)) * S.W / 2 + (a > 1.57 ? -Math.cos(a) * 1.75 : 0); }
  c.body.rotation.set(L[12], 0, L[11]); c.body.position.y = c.lift * .075; r.spin = (r.spin || 0) + L[13] / S.R * dt; r.spinF = (r.spinF || 0) + (Math.sin(yaw) * r.vx + Math.cos(yaw) * r.vz) / S.R * dt; c.wheels.forEach((w, i) => { w.rotation.y = i < 2 ? L[10] : 0; w.children[0].rotation.x = i < 2 ? r.spinF : r.spin; }); c.tail.emissiveIntensity = L[2] & 2 ? 4 : .5 + (sky.cur?.night || 0); if (c.blob) c.blob.visible = !r.air && !ski;
  const hp = clamp(L[15], 0, 1), mine = c.health ?? 1; if (hp > .98 && mine < .97) repairCar(c); else if (hp < mine - .07) { const a = Math.random() * 6.28; dent(c, r, r.x + Math.sin(a) * S.L / 2, r.z + Math.cos(a) * S.L / 2, Math.sin(a), Math.cos(a), 9); c.health = hp; }
  const near = Math.hypot(x - camera.position.x, z - camera.position.z); if (L[2] & 8 && !r.air && !stale && near < 130 && r.sp + Math.abs(L[13]) > 3) { r.em = (r.em || 0) + dt * (game.low ? 30 : 90); const s0 = { r: smokeC.r, g: smokeC.g, b: smokeC.b }, sn = Math.sin(yaw), cs = Math.cos(yaw), sand = !onAsphalt(x, z); smokeC.copy(r.smk); while (r.em > 1) { r.em--; const s = Math.random() < .5 ? -.8 : .8; dustPuff(x - sn * S.wb + cs * s, z - cs * S.wb - sn * s, r.vx * .25 - sn * 2 + rr(-1, 1), .8 + Math.random() * 1.5, r.vz * .25 - cs * 2 + rr(-1, 1), sand, 1.15); } smokeC.setRGB(s0.r, s0.g, s0.b); }
  if (L[2] & 256) { if (!r.hn && near < 90) play('horn', .5 * (1 - near / 100)); r.hn = true; } else r.hn = false;
  const f = r.foot; f.on = !!(L[2] & 1) && L.length > 21; if (f.on) { if (!r.hero) { r.hero = makeHero(); scene.add(r.hero.root); } const q = 1 - Math.exp(-dt * 12); if (!f.was) { f.x = L[17]; f.y = L[18]; f.z = L[19]; } f.x = lerp(f.x, L[17], q); f.y = lerp(f.y, L[18], q); f.z = lerp(f.z, L[19], q); f.yaw += angDiff(L[20], f.yaw) * q; f.sp = L[21]; f.ph += f.sp * dt * (f.sp > 4 ? 2 : 2.7); if (L[2] & 32) { f.down = 1; f.downT = (f.downT || 0) + dt; } else f.down = f.downT = 0; f.wave = L[2] & 64 ? 1 : 0; f.dance = L[2] & 128 ? 1 : 0; } f.was = f.on; if (r.hero) poseHero(dt, r.hero, f);
  const tk = r.name + r.seat + !!r.mob; if (r.tk !== tk) { r.tk = tk; if (!r.tag) { r.tag = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); r.tag.renderOrder = 9; r.tag.center.set(.5, 0); scene.add(r.tag); } r.tag.material.map = nameTex(r.name, SEATC[r.seat], r.mob); r.tag.material.needsUpdate = true; } const o = f.on ? f : r, d = Math.max(4, Math.hypot(o.x - camera.position.x, o.z - camera.position.z)), h = clamp(d * .042, .34, 6); r.tag.visible = d < 260 && game.state === 'play'; r.tag.position.set(o.x, o.y + (f.on ? 2.05 : 2.25), o.z); r.tag.scale.set(h * r.tag.material.map.userData.a, h, 1);
}
function nameTex(t, col, mob) { const m = document.createElement('canvas').getContext('2d'); m.font = '800 42px Tajawal, sans-serif'; const w = Math.ceil(m.measureText(t).width) + 52 + (mob ? 34 : 0), x = canvasTex(w, 70, (g, W) => { g.fillStyle = '#2b100fd8'; g.beginPath(); g.roundRect(2, 2, W - 4, 62, 14); g.fill(); g.fillStyle = col; g.fillRect(18, 58, W - 36, 6); g.fillStyle = '#fff'; g.font = '800 42px Tajawal, sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(t, W / 2 + (mob ? 17 : 0), 46); if (mob) { g.lineWidth = 4; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(20, 16, 20, 34, 5); g.stroke(); g.fillRect(27, 42, 6, 3); } }); x.userData = { a: w / 70 }; return x; }
function dropPeer(id) { const r = NET.peers.get(id); if (!r) return; NET.peers.delete(id); if (r.c) scene.remove(r.c.root); if (r.hero) { scene.remove(r.hero.root); r.hero.skirt.geometry.dispose(); } if (r.tag) { scene.remove(r.tag); r.tag.material.map?.dispose(); r.tag.material.dispose(); } }

/* ---------- الصفحة ---------- */
const netMsg = t => { $('omsg').textContent = t; for (const b of ['oquick', 'onew', 'ojoin']) $(b).disabled = NET.busy && !!t; };
function openOnline() { $('oname').value = NET.name; netMsg(''); drawAcc(); show('online'); if (!NET.name && !TC.on) $('oname').focus(); rpc('hj_top').then(l => { $('otop').replaceChildren(...l.map((e, i) => { const q = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = (i + 1) + '. ' + e.name + (e.wins ? '، فاز ' + e.wins : ''); b.textContent = fmt(e.best); q.append(a, b); return q; })); $('otopw').hidden = !l.length; }).catch(() => netMsg('ما قدرنا نوصل للسيرفر. الأونلاين يحتاج نت، وشغّله من صفحة الموقع')); }
function drawAcc() { $('okey').textContent = NET.key ? NET.key.replace(/(.{4})(?=.)/g, '$1-') : ''; $('ohave').hidden = !NET.key; }
const netBtn = {
  toOnline: openOnline, oquick: () => goOnline('quick'), onew: () => goOnline('new'), ojoin() { const c = $('ocode').value.trim().toUpperCase(); if (c.length !== 5) return netMsg('الكود خمس خانات'); goOnline('code', c); }, oback: () => show('menu'),
  ocopy() { copyT(NET.key, 'انسخ رمز الحساب', $('ocopy')); }, copyRoom() { copyT(NETC.site + '?room=' + NET.room.code, '', $('copyRoom')); },
  async oimp() { const k = $('oimpk').value.replace(/[^a-z0-9]/gi, '').toUpperCase(); if (k.length !== 12) return netMsg('رمز الحساب 12 خانة'); try { await login(k, true); $('oname').value = NET.name; $('oimpk').value = ''; drawAcc(); netMsg('هلا ' + NET.name + '، رجع لك حسابك وسياراتك'); } catch (e) { netMsg(netErr(e)); } },
};
function copyT(t, _, b) { const o = b.dataset.t ||= b.textContent, ok = () => { b.textContent = 'انتسخ'; setTimeout(() => b.textContent = o, 1600); }; const old = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); ok(); } catch { } a.remove(); }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old(); }
function netBoot() { // بعد ما تجهز اللعبة
  _sig = saveSig();
  if (NET.key) login(NET.key).catch(e => { if (e.message === 'bad_key') { NET.key = null; lsSet('hajwala1_key', null); } }); setInterval(pushSave, 12000); addEventListener('pagehide', () => { store(); pushSave(true); leaveRoom(); }); for (const [i, b] of [['ocode', 'ojoin'], ['oimpk', 'oimp'], ['oname', 'oquick']]) $(i).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $(i === 'oname' && $('ocode').value.trim() ? 'ojoin' : b).click(); } });
  const c = new URLSearchParams(location.search).get('room'); if (c && /^[A-Za-z0-9]{5}$/.test(c)) { openOnline(); $('ocode').value = c.toUpperCase(); netMsg('اكتب اسمك واضغط "ادخل بالكود"'); }
}
