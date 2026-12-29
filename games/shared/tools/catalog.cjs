// يولّد server/catalog.sql من catalog.js: node tools/catalog.cjs
const { CLUB_ITEMS: I, CLUB_PRICE: P } = require('../catalog.js'), fs = require('fs'), path = require('path');
fs.writeFileSync(path.join(__dirname, '../server/catalog.sql'), '-- مولّد من catalog.js\ninsert into public.hj_club_catalog (id, game, kind, rarity, price) values\n' + I.map(i => `  ('${i.id}', '${i.g}', '${i.k}', ${i.r}, ${P[i.r]})`).join(',\n') + '\non conflict (id) do update set rarity = excluded.rarity, price = excluded.price;\n');
const n = {}; for (const i of I) n[i.g] = (n[i.g] || 0) + 1; console.log(n, new Set(I.map(i => i.id)).size === I.length ? 'ids ok' : 'DUPLICATE');
