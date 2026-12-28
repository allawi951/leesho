// التحكم: كيبورد (4 أماكن)، يد تحكم، جوال، لمس، وبوت. كلهم يطلعون نفس الشكل
const KEYS = [['KeyA', 'KeyD', 'KeyW', 'KeyS'], ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], ['KeyJ', 'KeyL', 'KeyI', 'KeyK'], ['Numpad4', 'Numpad6', 'Numpad8', 'Numpad5']];
const KN = [['A', 'D', 'W', 'S'], ['←', '→', '↑', '↓'], ['J', 'L', 'I', 'K'], ['4', '6', '8', '5']], KT = ['كيبورد: A D W S', 'كيبورد: الأسهم', 'كيبورد: J L I K', 'كيبورد: أرقام 4 6 8 5'];
const down = new Set(), hit = new Set(), TOUCH = { b: 0, h: 0 }, blank = () => ({ x: 0, y: 0, jump: 0, jp: 0, ap: 0, L: 0, R: 0, pb: 0 });
const typing = () => /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '');
addEventListener('keydown', e => { wake(); if (typing()) return; if (/^(Arrow|Space|Numpad)/.test(e.code)) e.preventDefault(); if (!e.repeat) hit.add(e.code); down.add(e.code); });
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); TOUCH.b = 0; });
const gpad = i => { const g = navigator.getGamepads ? navigator.getGamepads()[i] : null; return g && g.connected ? g : null; };
const gbits = g => { const b = k => g.buttons[k]?.pressed, x = g.axes[0] || 0, y = g.axes[1] || 0; return (x < -.4 || b(14) ? 1 : 0) | (x > .4 || b(15) ? 2 : 0) | (b(0) || b(12) || y < -.65 ? 4 : 0) | (b(3) || b(2) || b(1) || b(13) || y > .65 ? 8 : 0) | (b(2) ? 16 : 0) | (b(1) ? 32 : 0); };
const kbits = a => { const k = i => down.has(a[i]) || hit.has(a[i]); return (k(0) ? 1 : 0) | (k(1) ? 2 : 0) | (k(2) ? 4 : 0) | (k(3) ? 8 : 0); };
function bitsOf(src, solo) { // يسار1 يمين2 قفز4 تفاعل8
  let b = 0; if (src.t === 'kb') { b = kbits(KEYS[src.i]); if (solo) { b |= kbits(KEYS[1]) | (down.has('Space') || hit.has('Space') ? 4 : 0) | (down.has('KeyE') || hit.has('KeyE') ? 8 : 0) | touchBits(); for (let i = 0; i < 4; i++) { const g = gpad(i); if (g) b |= gbits(g); } } else if (src.i === 0) b |= (down.has('Space') || hit.has('Space') ? 4 : 0) | touchBits(); }
  else if (src.t === 'gp') { const g = gpad(src.i); if (g) b = gbits(g); } else if (src.t === 'pad') b = padBits(src.id); return b;
}
const touchBits = () => { const b = TOUCH.b | TOUCH.h; TOUCH.h = 0; return b; };
function readIn(p, solo) { // الضغطات الجديدة تنحسب مرة وحدة
  const b = bitsOf(p.src, solo), n = p.in, o = n.pb, e = b & ~o; n.x = (b & 2 ? 1 : 0) - (b & 1 ? 1 : 0); n.jump = b & 4; n.y = (b & 8 ? 1 : 0) - (b & 4 ? 1 : 0); if (e & 4) n.jp = 1; if (e & 8) n.ap = 1; if (e & 17) n.L = 1; if (e & 34) n.R = 1; n.pb = b;
}
const keyName = (p, k) => p.src.t === 'kb' ? (TC ? ['‹', '›', 'قفز', 'تفاعل'] : KN[p.src.i])[k] : p.src.t === 'gp' ? ['X', 'B', 'A', 'Y'][k] : ['‹', '›', 'قفز', 'تفاعل'][k];
const TC = matchMedia('(pointer:coarse)').matches;
