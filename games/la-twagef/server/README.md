`ads_scores.sql` تنشئ جداول الإعلانات والمتصدرين (كلها تبدأ بـ `hj_`). مفتاح لوحة الإعلانات ينحفظ كـ hash فقط:

```sql
insert into public.hj_ads_key values (1, sha256(convert_to('المفتاح', 'UTF8')));
```

بعده نفّذ `modes.sql`: يفصل المتصدرين لكل وضع (مكس، سيكل، سكيت، جزم، طائرة).
