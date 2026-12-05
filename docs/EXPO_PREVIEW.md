# الهيكل المستقل ومعاينة Expo

طلب صاحب المشروع في 2026-12-04 مجلدات جذر باسم customer وadmin وbackend ورابطين للعرض في تطبيق Expo. هذا تفويض لتأسيس معاينة Native محدودة قبل إغلاق مراجعة P2، وليس اعتماداً لتصميمها أو اكتمال P3 أو تشغيل أموال حقيقية. ADR-021/022 يحفظان التغيير وأسبابه.

```text
Ataa/
  customer/    # تطبيق العميل، package.json وlockfile وsrc/assets خاصة
  admin/       # تطبيق الإدارة، package.json وlockfile وsrc/assets خاصة
  backend/     # NestJS مستقل؛ health فقط حالياً
  docs/        # السياق والتصميم والأدلة
  packages/ui/ # مرجع tokens وعقود المكونات، لا تبعية runtime مطلوبة للمعاينتين
  scripts/     # التحقق والتطوير، ليست جزءاً لازماً لنقل أي تطبيق
```

يمكن فصل أي مجلد من الثلاثة ونقله مع lockfile ثم تشغيل `pnpm install --frozen-lockfile` داخله. لا workspace root مطلوب أو imports إلى مجلد شقيق. pnpm باقٍ مدير الحزم المختار؛ المخزن المحلي يشارك ملفات الحزم دون إلزام المستودعات بتبعية متبادلة. نسخ UI وtokens والأصول متماثلة وفحصها آلي؛ يراجع أي تغيير لاحق في نسختي المعاينة أو يوزع عبر حزمة مستقلة معتمدة عند الحاجة.

## الموجود فعلاً

- `customer`: 12 شاشة React Native للضيف والحالات والتحويل/الإيصال/التتبع/المتأخر/التوثيق والحساب المؤجل والمقدمة والمشاركة. منتقي الصور محلي فقط؛ لا رفع لخدمة. تغيير نتيجة المراجعة من أدوات التجربة ليس اعتماداً مالياً.
- `admin`: 13 شاشة React Native للمراجعة والأدوار والحالات والحسابات والإثبات والعكس والفتح والتقارير والتدقيق. الحالة في الذاكرة ومستقلة عن تطبيق العميل؛ لا مزامنة تبرعات أو مصادقة مخفية.
- `backend`: خادم NestJS مع health صريح بأن API المالي غير منفذ؛ لا ارتباط إنتاجي بالعميل أو الإدارة.

كل تطبيق مسجل مستقلاً بـregisterRootComponent، وله slug وscheme وAndroid package مختلف، ونقطة تشغيل وlockfile وأصول محلية. ليس WebView للنموذج HTML. استعملت مكونات RN الأساسية وفق عقد RNR/الإتاحة، دون نسخ مكونات Tailwind أو افتراض توافق Nativewind/Uniwind قبل تجربتها. Expo Font وImagePicker وClipboard وVideo وsafe-area وحدات متوافقة مع SDK 58 وفق bundledNativeModules والقالب الرسمي؛ لا FCM أو OTP أو Supabase مهيأ.

## التشغيل والروابط

التفصيل في [customer/README](../customer/README.md) و[admin/README](../admin/README.md) و[backend/README](../backend/README.md). أمر `pnpm start` داخل كل تطبيق ينتج QR محلياً يمكن فتحه في Expo Go على الشبكة نفسها. `pnpm tunnel` يستخدم نفق Expo الافتراضي ويتطلب حساب Expo؛ لا نضع جلسة أو token في Git.

حالة الرابطين عن بُعد: **نُشرت النسختان في 2026-12-05 بموافقة المستخدم الصريحة «موافق انشر الشيفره»**. رفض الرفع السابق حُلّ بهذه الموافقة؛ لا حاجة لموافقة مكررة على النطاق نفسه.

| التطبيق | صفحة المعاينة وQR | فتح مباشر من هاتف يحتوي Expo Go |
|---|---|---|
| العميل customer | [معاينة العميل](https://snack.expo.dev/wFHXehwST8VpqEAjVRrpf) | [افتح العميل في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=wFHXehwST8VpqEAjVRrpf) |
| الإدارة admin | [معاينة الإدارة](https://snack.expo.dev/oMRPC53fmnuYjb5zNuqwU) | [افتح الإدارة في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=oMRPC53fmnuYjb5zNuqwU) |

حدّث Expo Go إلى إصدار يدعم SDK 58. افتح صفحة المعاينة ثم اختر تشغيلها على جهازك وامسح QR من Expo Go، أو استخدم الرابط المباشر من الهاتف. لا يحتاج تشغيل هذه النسخ إلى بقاء خادم Cloud أو نفق ngrok قيد التشغيل.

المصدر snapshot من commit `4715f50`؛ حُوّلت TSX إلى JavaScript دون تغيير الواجهة، وحُلّت اعتماديات Snack قبل الحفظ. الأصول تشير إلى ملفات GitHub المثبتة عند commit نفسه؛ شملت نسخة الشيفرة فقط التطبيق وUI/tokens/fixtures/metadata، ولا backend أو أسراراً أو بيانات تشغيل حقيقية. لم تُنشأ خدمات مال أو OTP/FCM.

الروابط نسخ ثابتة؛ تعديل GitHub لا يحدثها تلقائياً. صفحة Snack تتيح فحص/نسخ الشيفرة، ويمكن حفظ fork في حساب Expo عند الرغبة. [دليل النشر والتحقق](review/expo/snack-verification.json) يثبت صفحتين HTTP 200، وبصمة الشيفرة، وحزم الفيديو/الصور/النسخ، والأصول الأربع لكل تطبيق، وmanifest Android لـ`exposdk:58.0.0` وحزمة التشغيل وبصمتها.

التحقق استخدم بروتوكول عميل Expo Go وترويساته الفعلية وتفويض الأصول الذي تعيده الخدمة. طلب الويب العام وحده أعاد أولاً 429؛ لم يتكرر مع طلب الهاتف الصحيح. لا تحفظ ترويسات التفويض المؤقتة في Git أو الأدلة. لم تختبر نسخة على هاتف فعلي أو TalkBack؛ الروابط والفحوص الشبكية لا تغلق بوابات P2/P3.

## التحقق وحدوده

تثبت الإصدارات من القالب الرسمي Expo 58.0.37: Expo 58.1.1، React 19.3.0، React Native 0.88.1، TypeScript 6.0.3؛ وNestJS 12.6.3. هذه نسخ معاينة مختبرة للبناء البرمجي، ولا تغلق تجربة production Expo Development Build/FCM ورفع الملفات والأجهزة في P3.

الأدلة في [تقرير التأسيس](EXPO_REVIEW.md) وdocs/review/expo. تصدير Android/Hermes واختبار React Native Web لا يعادلان بناء APK أو تشغيل Expo Go على هاتف أو TalkBack. اختبار الاستخدام البشري واعتماد التصميم والأصول النهائية باقية في P2-07/08.
