# قرية الحياة: تطبيق آيفون بدون ماك

## المرحلة 1: تجربة مجانية قبل ما تدفع لـApple
1. سوّ حساب مجاني في github.com ومستودع جديد (Private)، وارفع كل ملفات هذا المجلد. لازم `codemagic.yaml` يكون بأول المستودع مو داخل مجلد.
2. سوّ حساب شخصي في codemagic.io بتسجيل دخول GitHub، وأضف المستودع.
3. شغّل «1 - Test build». إذا صار أخضر فالمشروع ينبني. إذا طلع أحمر، انسخ آخر السجل وأرسله لـClaude.

## المرحلة 2: حساب Apple
4. اشترك في Apple Developer Program من تطبيق Apple Developer.
5. من developer.apple.com: Certificates, Identifiers & Profiles > Identifiers > App ID جديد بالمعرّف `com.qaryatalhayat.game`. إذا كان محجوز، غيّره في `capacitor.config.json` و`codemagic.yaml` بنفس القيمة.
6. من App Store Connect: My Apps > تطبيق جديد بنفس المعرّف، واللغة العربية.
7. من App Store Connect: Users and Access > Integrations > App Store Connect API، سوّ مفتاح بصلاحية App Manager. ملف .p8 ينزل مرة وحدة، احفظه ولا ترسله لأحد ولا ترفعه على GitHub.
8. في إعدادات Codemagic أضف المفتاح وسمّه `qaryat-key`.
9. في Codemagic: codemagic.yaml settings > Code signing identities > Generate certificate، نوع Apple Distribution.
10. من developer.apple.com > Profiles سوّ ملف App Store Connect لنفس المعرّف والشهادة، ثم اضغط Fetch profiles في Codemagic.

## المرحلة 3: النشر
11. شغّل «2 - TestFlight and App Store»، والنسخة توصل App Store Connect.
12. جرّبها على جوالك من تطبيق TestFlight قبل كل شي.
13. عبّ صفحة المتجر من `store/listing.md` والصور من `store/screenshots`.
14. اكتب بريدك في `docs/privacy.html`، وانشر الصفحة بأي استضافة وحط رابطها في خانة الخصوصية.
15. اضغط Submit for Review.

## وين كل شي
- `www` اللعبة نفسها، `scripts` تجهيز مشروع Xcode على جهاز البناء، `assets` الأيقونة وشاشة البداية، `store` نصوص وصور المتجر.
- مجلد `ios` ما هو موجود عن قصد، لأنه ينولد وقت البناء.

## نسخة الويب
مجلد `docs` هو اللعبة كموقع. لتشغيله: Settings > Pages > Deploy from a branch > main > /docs. في الحساب المجاني لازم المستودع يكون Public.
