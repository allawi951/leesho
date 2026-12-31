// التحكم: سحب بالإصبع أو الماوس، وتحريك الجوال (جيروسكوب) للتصويب الدقيق.
import * as THREE from './three.js';
const D = Math.PI / 180, E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Quaternion(), T = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), TILT = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);
export const gyro = { on: false, live: false, x: 0, y: 0, has: false };
const ang = () => ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * D;
// نحسب الفرق بين وضعية الجوال الحين والوضعية اللي قبلها، فما نحتاج معايرة ولا يهم كيف ماسك الجوال
function read(e) { if (e.alpha == null || e.beta == null || e.gamma == null) return; gyro.live = true; E.set(e.beta * D, e.alpha * D, -e.gamma * D, 'YXZ'); Q.setFromEuler(E).multiply(TILT).multiply(T.setFromAxisAngle(Z, -ang())); if (gyro.has) { T.copy(P).invert().multiply(Q); const s = T.w < 0 ? -2 : 2, x = T.x * s, y = T.y * s; if (Math.hypot(x, y) < .35) { gyro.x += x; gyro.y += y; } } P.copy(Q); gyro.has = true; }
export async function startGyro() {
  gyro.live = false; gyro.has = false; gyro.x = gyro.y = 0; if (!('DeviceOrientationEvent' in window)) return false;
  try { const f = DeviceOrientationEvent.requestPermission; if (typeof f === 'function' && await f.call(DeviceOrientationEvent) !== 'granted') return false; } catch { return false; }
  removeEventListener('deviceorientation', read); addEventListener('deviceorientation', read); for (let i = 0; i < 12 && !gyro.live; i++) await new Promise(r => setTimeout(r, 100)); gyro.on = gyro.live; if (!gyro.on) removeEventListener('deviceorientation', read); return gyro.on;
}
export const stopGyro = () => { gyro.on = false; removeEventListener('deviceorientation', read); };
export function takeGyro() { const r = [gyro.x, gyro.y]; gyro.x = gyro.y = 0; return r; }
// السحب: كل إصبع لحاله، وإصبع الزناد يحرّك التصويب بعد
export function drags(el, move, down, up) { const m = new Map(); el.addEventListener('pointerdown', e => { if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch { } m.set(e.pointerId, [e.clientX, e.clientY]); down && down(e); }); el.addEventListener('pointermove', e => { const p = m.get(e.pointerId); if (!p) return; move(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; }); const end = ok => e => { if (m.delete(e.pointerId) && up) up(ok, e); }; el.addEventListener('pointerup', end(true)); el.addEventListener('pointercancel', end(false)); }
