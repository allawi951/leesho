# أصل الشخصيات

الشخصيات مبنية على نماذج VRoid الرسمية من pixiv، ومعدّلة للعبة (ألوان، طبعة، حجاب وكاب منحوتين هنا):

- `HairSample_Male.vrm` و`HairSample_Female.vrm`: رخصة CC0، من https://github.com/madjin/vrm-samples
- الحذاء من `VRM1_Constraint_Twist_Sample.vrm` (© 2022 pixiv Inc.، رخصة VRM Public License 1.0: يسمح بالاستخدام التجاري والتعديل وإعادة النشر وبدون ذكر إلزامي)، من https://github.com/pixiv/three-vrm

البناء: حط الملفات في مجلد (الثالث باسم `twist.vrm`) ثم:

```bash
node tools/hijab.mjs hijab.json && python3 tools/avatar.py <المجلد> hijab.json
```

الناتج `js/body.bin` و`img/rider.webp`.
