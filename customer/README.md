# عطاء — تطبيق العميل

[افتح معاينة العميل على Expo Snack](https://snack.expo.dev/yCA9xjCHB8HZCzRHbBM4D) — النسخة المصححة لخطأ تحميل الأصول. نسخة منشورة ثابتة من d2524bd؛ تعديل ملفات GitHub لا يحدثها تلقائياً.

[فتح مباشر في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=yCA9xjCHB8HZCzRHbBM4D) · [QR ثابت دون انتظار جلسة اتصال](../docs/review/expo/snack-customer-qr.svg). أغلق الجلسة القديمة وافتح الرابط الجديد؛ SDK 58 مطلوب.

تطبيق React Native/Expo مستقل لمعاينة رحلات P2 بالعربية وRTL. بياناته مصطنعة في الذاكرة، ولا يتصل بـbackend أو OTP أو خدمات تحصيل أو رفع. يستطيع اختيار صورة محلياً دون إرسالها لخدمة، أو استعمال مثال وصفي؛ لا تدخل بيانات حقيقية.

## التشغيل

يتطلب Node.js 24.3 أو أحدث ضمن سلسلة متوافقة مع Expo 58، وpnpm 11.25.0، وExpo Go يدعم SDK 58 على الهاتف.

```sh
cd customer
pnpm install --frozen-lockfile
pnpm start
```

افتح Expo Go وامسح QR الظاهر في الطرفية؛ الهاتف والحاسوب على شبكة واحدة. للمعاينة عبر شبكة مختلفة: `pnpm tunnel`، ويحتاج نفق Expo الافتراضي حساب Expo مسجلاً محلياً (`pnpm exec expo login`). لا تضع بيانات الدخول أو token في Git. لا تعني روابط dev أنها دائمة؛ تتوقف بتوقف الخادم.

```sh
pnpm typecheck
pnpm exec expo install --check
pnpm exec expo export --platform android --max-workers 2
pnpm web
```

المجلد قابل للنقل إلى مستودع منفصل مع كل محتوياته عدا `node_modules` و`.expo` و`dist`. لديه package.json وpnpm-lock.yaml وأصول ونسخ UI/fixtures/tokens محلية؛ لا imports من `../admin` أو `../backend` أو `../packages`. لا يحتاج تشغيل الإدارة أو الخادم لمعاينته.

من «أدوات المعاينة» يمكن اختيار الشاشات وحالات التحميل/الشبكة، ومن المتابعة تجربة نتائج الرفض/القبول المصطنعة. ليست هذه حالات مالية من خادم. الحساب مؤجل، ومشاركة المثال لا تحتوي سر تتبع. تصوير الإيصال ليس نشره لتوثيق التنفيذ.

الأيقونة والمقدمة نسخ دون تعديل من أصول المشروع، والخط Noto Sans Arabic مع OFL في assets. اعتماد مشتقات Android والصوت/الحقوق وTalkBack والأجهزة ما زال مفتوحاً. التصدير البرمجي لا يعادل نجاح بناء APK أو اختبار هاتف فعلي.
