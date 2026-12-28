# سيرفر الأونلاين
- `schema.sql`: كل الجداول والدوال. النقل لمشروع Supabase ثاني: شغّل الملف هناك، ثم غيّر `NETC` في أول `src/js/net.js` (الرابط والمفتاح العام publishable)، وابنِ اللعبة.
- نقل اللاعبين: انسخ `hj_players` و`hj_devices` فقط (الغرف والباركود مؤقتة)، ثم كمّل العدّاد: `select setval(pg_get_serial_sequence('public.hj_players','id'), max(id)) from hj_players`.
- الحذف: `drop function` لدوال `hj_*` ثم `drop table hj_members, hj_rooms, hj_devices, hj_links, hj_tries, hj_players`.
