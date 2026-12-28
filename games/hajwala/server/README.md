# سيرفر الأونلاين
- `schema.sql`: كل الجداول والدوال. النقل لمشروع Supabase ثاني: شغّل الملف هناك، ثم غيّر `NETC` في أول `src/js/net.js` (الرابط والمفتاح العام publishable)، وابنِ اللعبة.
- نقل اللاعبين: انسخ جدول `hj_players` فقط (الغرف مؤقتة).
- الحذف: `drop function` لدوال `hj_*` ثم `drop table hj_members, hj_rooms, hj_players`.
