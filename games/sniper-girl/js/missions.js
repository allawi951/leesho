// المهمات الخمس. wind: موجب = الهوا لليمين، سالب = لليسار، وكل درجة خط. par = عدد الطلقات لثلاث نجوم.
export const MISSIONS = [
  { n: 'أول طلقة', b: 'روبوتين حراسة، وما فيه هوا. كل 100 متر = ارفع خط واحد.', wind: 0, ammo: 5, par: 2, help: 2, T: [{ kind: 'robot', spot: 'A' }, { kind: 'robot', spot: 'B' }] },
  { n: 'عكس الهوا', b: 'الهوا يدف الطلقة. كل درجة = خط واحد عكس اتجاهه.', wind: 2, ammo: 5, par: 2, help: 1, T: [{ kind: 'robot', spot: 'C' }, { kind: 'robot', spot: 'D' }] },
  { n: 'الحمولة', b: 'دروعهم ترد الطلقات. فوقهم حمولة معلقة بحبل واحد، اقطعه.', wind: -1, ammo: 3, par: 1, crane: 1, rope: 1, T: [{ kind: 'robot', spot: 'E', look3: 'guard', shield: 1 }, { kind: 'robot', spot: 'E', look3: 'guard', shield: 1, da: -.5, dd: 2 }, { kind: 'robot', spot: 'E', look3: 'guard', shield: 1, da: .5, dd: -1.5 }] },
  { n: 'اثنين بطلقة', b: 'درونين يتقابلون كل كم ثانية. انتظر لين يصيرون ورا بعض، وطلقة وحدة تكفي.', wind: 3, ammo: 4, par: 1, T: [{ kind: 'drone', d: 300, az: 1, y: 60, path: 'cross', amp: 6 }, { kind: 'drone', d: 312, az: 1, y: 59.86, path: 'cross', amp: -6 }] },
  { n: 'القائد', b: 'مولّد الدرع جنب القائد: فجّره أول، بعدها القائد. والهوا يتغير، راقبه.', wind: 2, winds: [2, -3, 1, -2], every: 14, ammo: 6, par: 3, time: 120, T: [{ kind: 'robot', spot: 'F', look3: 'boss', s: 1.45, shield: 1, boss: 1, da: -.35, patrol: 2.4, cy: 11 }, { kind: 'gen', spot: 'F', da: 1.25, dd: 3 }, { kind: 'robot', spot: 'G', patrol: 3, cy: 12 }] }];
export const RIGHT = d => d > 0 ? 'يمين' : 'يسار';
