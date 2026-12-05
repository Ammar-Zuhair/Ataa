# معاينتا عطاء والإدارة على Expo

آخر تحديث: 2026-12-05. المصدر الحالي `6c4a3ae` على `main`؛ أُصلح تشغيل Expo وفُصلت الصفحات والمكونات وأزيلت التسمية غير المطلوبة من المنتج. [دليل التنظيم والإصلاح](APP_STRUCTURE.md)، [التصميم المعتمد](EXPRESSIVE_REDESIGN.md)، و[سجل القرارات](ARCHITECTURE_DECISIONS.md) ADR-021..027.

## الروابط الحالية

| التطبيق | صفحة المعاينة | فتح مباشر في Expo Go |
|---|---|---|
| عطاء | [افتح معاينة عطاء](https://snack.expo.dev/_jv6BVzAxWFk9dKxhsaxi) | [افتح عطاء في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=_jv6BVzAxWFk9dKxhsaxi) |
| الإدارة | [افتح معاينة الإدارة](https://snack.expo.dev/54xLyVPbqTGQEE6KJnZ5i) | [افتح الإدارة في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=54xLyVPbqTGQEE6KJnZ5i) |

| التطبيق | QR ثابت للنسخة المحفوظة |
|---|---|
| عطاء | ![QR عطاء](review/expo/snack-customer-qr.svg) |
| الإدارة | ![QR الإدارة](review/expo/snack-admin-qr.svg) |

حدّث Expo Go إلى نسخة تدعم SDK 58، وأغلق الجلسة السابقة واستعمل الرابط/QR الجديد. هذه snapshots محفوظة لا تحتاج خادم Cloud أو جلسة متصفح مفتوحة؛ لا تتحدّث تلقائيًا بتعديل GitHub. روابطها لا تحتوي `snack-channel` الذي يعتمد على جلسة Snack حية. المعاينة المنشورة تحت موافقة المالك الصريحة على الشيفرة والأصول في ADR-023، وبها بيانات مصطنعة فقط.

## التشغيل من الشيفرة

اتبع [دليل عطاء](../customer/README.md) أو [دليل الإدارة](../admin/README.md). ثبت الحزم داخل **كل** مجلد مستقل:

```sh
cd customer
pnpm install --frozen-lockfile
pnpm typecheck
pnpm start
```

كرر داخل `admin` في طرفية ثانية. عطاء على المنفذ 8100 والإدارة 8101. `pnpm start` و`pnpm tunnel` و`pnpm web` تستهدف Expo Go صراحة بـ`--go`. `pnpm start:dev` لنسخة Development Build المثبتة؛ `exp+…://` لا يفتحها Expo Go. استعمال `expo start` دون --go مباشرة قد يختار Development Build لأن حزمة expo-dev-client موجودة لأساس P3.

الهاتف والحاسوب في الشبكة نفسها مع السماح بالوصول للشبكة المحلية على الهاتف. للشبكات المختلفة استعمل `pnpm tunnel` بعد تسجيل حساب Expo محليًا، دون حفظ token في Git. الرابط المحلي يتوقف بتوقف الخادم. إعداد TypeScript المحلي صريح لكنه لا يغني عن تثبيت الحزم؛ بعد التثبيت أعد تشغيل TS Server إذا بقيت تشخيصات قديمة.

## النطاق الفعلي

- `customer`: 12 صفحة Native منفصلة للحالات والتفاصيل والمساهمة والتعليمات والإيصال والتتبع والمتأخر والتوثيق والحساب المؤجل والدعم والمشاركة والمقدمة، واسم التطبيق الظاهر **عطاء**. المجلد التقني يحتفظ باسمه وفق طلب الاستقلال.
- `admin`: 13 صفحة Native مستقلة لموظفي الإدارة؛ عمليات المراجعة والعكس والفتح والإثبات في صفحاتها، وحالة المسودات مشتركة لحفظ المدخلات بين الصفحات.
- `backend`: NestJS health/config أساس P3، ولا API مالي أو Auth/DB/RLS/رفع خاص عامل حتى مراحله. لا ارتباط مالي بين نسختي المعاينة.

التطبيقان ليسا WebView؛ لكل منهما حزم وأصول وlockfile واستيرادات داخل مجلده. OTP والإشعارات الحقيقية والمال غير متاحة. الصورة المختارة محلية لا تُرفع، وإيصال المتبرع لا ينشر كتوثيق تنفيذ. أمثلة قرارات الإدارة لا تتحقق من بنك أو تنشئ معاملات؛ إعادة التحميل تمسح الحالة.

## النشر والتحقق

`scripts/expo/publish.cjs` يتتبع imports/exports المحلية من App.tsx، ويحوّل TS/TSX إلى JavaScript للنشر فقط. يتحقق من أن المصدر والأصول ضمن commit مثبت ومرفوع، ويستبدل require للأصول في نسخة Snack بكائنات URI من GitHub عند ذلك الـcommit، ويضم ترخيص الخط OFL. لا ملفات ثنائية مقدمة كوحدات JavaScript؛ هذا يحفظ إصلاح خطأ NotoSansArabic السابق. المجلدان المحليان يستعملان أصول Metro المحلية كما هي.

أدلة الإصدار الحالي:

- [مصدر عطاء المنشور](review/expo/snack-customer.json) و[مصدر الإدارة](review/expo/snack-admin.json): الملفات والاعتماديات والـcommit وبصمة المصدر واستراتيجية الأصول.
- [فحص القراءة وAndroid](review/expo/snack-verification.json): تطابق API الصفحة/الهاتف وبصمات المصدر والأصول، واعتماديات Snack، وغياب binary require وlive channel، وmanifest وحزمة Expo وبصمتها.
- [فحص التنفيذ الرسمي](review/expo/snack-runtime-checks.json): أربع تجارب محفوظة/حية، مع ظهور التطبيقين والخط والشعار ورحلة المساهمة والإيصال وقرار الإدارة ومعلومات الفيديو. اختبار المتصفح المحفوظ يجسر CORS باستجابة API الحقيقية؛ ليس اختبار هاتف.
- [فحص CI وبناء Android للتطبيقين](review/expo/refactor-ci.json): جميع المهام ناجحة؛ artifacts داخلية محدودة المدة، ولا فحص هاتف مزعوم.
- [فحص تشغيل CLI](review/expo/startup-checks.json)، [اختبارات الشاشات](review/expo/web-checks.json)، [الحركة والتكبير](review/expo/expressive-ui-checks.json)، و[الهيكل](review/expo/structure-checks.json).

رُوجعت [رئيسية عطاء](review/expo/snack-customer-home.png) و[رئيسية الإدارة](review/expo/snack-admin-home.png) بصريًا. لم يختبر الوكيل QR على هاتف فعلي أو TalkBack أو fontScale Native. نجاح الويب أو manifest لا يغلق هذه الفحوص ولا يثبت التشغيل المالي. تحفظ الروابط السابقة كتاريخ في CHANGELOG؛ استخدم الجدول الحالي لإعادة التجربة.
