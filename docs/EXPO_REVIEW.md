# تقرير المشاريع المستقلة ومعاينة Expo

التاريخ: 2026-12-04 (UTC). نقطة البداية `2bcd5f5` بعد دمج PR #1. طلب المستخدم مجلدات customer/admin/backend ورابطَي Expo؛ التنفيذ في فرع `feature/separate-expo-apps`. لا نعلن اكتمال P2 أو P3 أو تشغيل مالي.

## تحديث النشر — 2026-12-05

وافق صاحب المشروع صراحة على نشر شيفرة المعاينة وأصولها على Expo Snack. حُلّ الحظر السابق ونشرت [نسخة العميل](https://snack.expo.dev/wFHXehwST8VpqEAjVRrpf) و[نسخة الإدارة](https://snack.expo.dev/oMRPC53fmnuYjb5zNuqwU). [دليل النشر والروابط](EXPO_PREVIEW.md) و[التحقق](review/expo/snack-verification.json) هما الحالة الحالية. الفقرة «الرابطان وحظر النشر» أدناه تسجل حالة تقرير التأسيس قبل هذه الموافقة، ولا تعني استمرار الحظر.

نجح فحص HTTP 200 للصفحتين، وبصمة الشيفرة المحفوظة ومحلول اعتماديات Snack، ومطابقة الأصول الأربع، وmanifest Android لـSDK 58 وحزمة تشغيل Expo وبصمتها. لم يتم تشغيل جهاز فعلي أو اختبار مال. طلب HTTP العام أعاد أولاً 429 ثم نجح طلب الهاتف الفعلي بـEXPO_DEVICE؛ تفويض تنزيل الأصول استهلك في الذاكرة ولم يحفظ في الأدلة.

## التنفيذ

- [customer](../customer/README.md): تطبيق عميل Native من 12 شاشة، Expo Go وRN primitives، RTL وخط عربي وsafe areas ولوحة مفاتيح، تبرع ضيف/تعليمات تجريبية/إيصال محلي/تتبع/متأخر/توثيق/حساب غير متاح ومقدمة اختيارية ومشاركة.
- [admin](../admin/README.md): 13 شاشة Native للمراجعة والأدوار والحالات والحسابات والإثبات والعكس والفتح والموظفين والتقارير والتدقيق. قرارات المال والأدوار في الذاكرة، لا معاملات أو Auth فعلياً.
- [backend](../backend/README.md): NestJS مستقل مع `GET /health` يصرح `financialApi:false`؛ لا قاعدة أو ledger أو API تبرع. لا اتصال من التطبيقين إليه ضمن المعاينة.

جرّبت نقل كل مجلد إلى جذر مؤقت مستقل خارج المستودع، ثم تثبيت frozen-lockfile وفحص TypeScript للتطبيقين وبناء الخادم؛ نجحت الثلاثة مع التحقق المعتاد من السجل. احتاجت المحاولة دون شبكة metadata غير مخزنة، فأعيد الفحص عبر السجل دون تعطيل أي سياسة.

كل مجلد مستقل في package.json وpnpm-lock.yaml وsrc/assets/README، ولا يحتاج root workspace أو حزمة من مجلد شقيق ليعمل. نسخة tokens/UI محلية لكل تطبيق وفحص البصمات يمنع انحرافهما الصامت. حفظت الحزمة الأصلية وSQL والهوية ونموذج HTML السابق. لا WebView أو حزم Nativewind/Uniwind أو Clerk أضيفت؛ طبقت عقود المكونات وتعليمات RNR/Unprompted على RN primitives، ولم أدع نسخ مكونات RNR رسمية أو تجربتها على جهاز.

اختيرت النسخ من القالب الرسمي Expo 58.0.37 وbundledNativeModules لـExpo 58.1.1: React 19.3.0 وRN 0.88.1 وTypeScript 6.0.3، مع وحدات Font/Video/ImagePicker/Clipboard وsafe-area بحسب ما يستورده التطبيق. NestJS 12.6.3. بيئة الفحص Node 24.22.3 وpnpm 11.25.0. حُذف @expo/ngrok القديم من حزم التطبيقين بعد فشل النفق، فلا نضيف اعتماداً غير لازم لتشغيل المعاينة.

## الفحوص والأدلة

| الفحص المشغل | النتيجة وحدودها |
|---|---|
| `pnpm --dir customer typecheck` و`pnpm --dir admin typecheck` | TypeScript strict؛ صُححت أنواع ScrollView الجديدة في RN 0.88 دون any |
| `expo install --check` داخل التطبيقين | الحزم مطابقة لنسخ SDK 58 المدعومة؛ ليس اختبار تشغيل هاتف |
| `expo export --platform all --max-workers 2` لكل تطبيق | صدرت حزم Web وAndroid/Hermes وiOS؛ لا APK أو Xcode/Gradle/device builds |
| `pnpm --dir backend build/typecheck/test` | بناء واختبار health حقيقي مع process معزول و404 لمسار مالي غير منفذ |
| `python3 scripts/design/check_expo_structure.py` | ثلاثة مشاريع، manifests وlockfiles وهويات مميزة وimports داخل كل جذر وبصمات UI/tokens/الأصول |
| `python3 scripts/design/check_expo_previews.py` | خمس مجموعات تحقق على تصديري RN Web، و25 شاشة عبر 320/390/800 أفقي، دون أعطال JS أو تمرير أفقي غير مقصود |
| `python3 scripts/design/check_documents.py` | روابط محلية/JSON/UTF-8 وتباين static tokens وحفظ مصادر الحزمة؛ استثنيت node_modules/.expo/dist من عد وثائق المشروع |
| Unprompted slop-audit على أربع ملفات TSX | 100/100 Grade A بلا أخطاء/تحذيرات؛ لا تكفي الدرجة لإتاحة Native أو UX على جهاز |

تغطي فحوص التفاعل: حدود المبلغ والأرقام العربية/الضيف/الإيصال وتصحيحه، منع تحويل جديد للمغلق مع بلاغ سابق دون حساب دفع، OTP غير متاح، مطابقة الإيصال وسبب القرار، اعتماد وعكس مرتبط مرة واحدة في النموذج، رفض غير المدير، إذن التصدير المستقل، نشر إثبات يحتاج صورة وفيديو وسحبه يزيل ادعاء التنفيذ. ليست هذه اختبارات ذرية/idempotency/RLS أو سلطة مالية في الموبايل.

أدلة الفحوص واللقطات في [مجلد التحقق](review/expo/structure-checks.json)، [فحوص الويب](review/expo/web-checks.json)، [بناء المنصات](review/expo/build-checks.json)، [فحص الوثائق](review/expo/document-checks.json)، و[تدقيق Unprompted](review/expo/slop-audit.json). تمت مراجعة لقطات العميل والإدارة بصرياً، بما في ذلك RTL والمبالغ وتسلسل الإجراءات. هذه مراجعة الوكيل للنسخ الفعلية المصدرة، لا اعتماد صاحب المشروع.

## الرابطان وحظر النشر

لم ينشأ رابطا Expo عن بُعد. خادما Metro عملا محلياً وmanifest Android يحدد SDK 58 واسم كل تطبيق ونقطة دخول مستقلة. نفق Expo الجديد اشترط حساباً، ونفق ngrok لم يثبت جلسة من Cloud حتى بعد إعداد proxy وCA النظام مع إبقاء TLS مفعلاً. لم نسلم عنوان localhost كرابط هاتف أو رابطاً غير مفحوص.

اقترح Expo Snack الرسمي بديلاً لا يحتاج استمرار النفق. **رفضت المراجعة الآلية عملية رفع شيفرة التطبيق والأصول إلى Expo Snack لغياب تصريح صريح بالحمولة والوجهة**. لم ينفذ الرفع أو أي بديل التفاف؛ لا رابط Snack محفوظ. الخطوة تحتاج موافقة المستخدم على نشر نسخة المعاينة للشيفرة والأصول لدى هذه الخدمة، مع احتمال اطلاع حاملي الرابط على الشيفرة. لا تتضمن النسخة بيانات متبرعين أو مفاتيح أو حسابات مالية حقيقية. الملفات جاهزة وقابلة للمراجعة قبل طلب الموافقة.

## ما لم يختبر وبوابة المرحلة

Expo Go على هاتف فعلي، Android/TalkBack وFontScale النظام ولوحة مفاتيح الجهاز، APK وتوقيع ونشر، FCM وOTP/TOTP وSupabase وDB/RLS والمال والتزامن والاستعادة، الصوت وحقوق الأصول واختبار الاستخدام البشري. هذه `not_run/pending`، لا passed. لا تزال P2-07/08 مفتوحة، وP3 تأسيس معاينة جزئي فقط وفق التفويض اللاحق.

لا تحديث لـDATABASE_SCHEMA/API_SPECIFICATION/OPERATING_POLICIES/OPERATIONS_READINESS لأن هذا العمل لم يغير العقود المالية أو شروط الجهة. حدثت الخطة والمعمارية وتعليمات العمل والتقدم والتغييرات والمشكلات والتصميم والقرارات ADR-021/022 لتسجيل الهيكل والمعاينات وما بقي محجوباً.

```text
UNPROMPTED DELIVERY GATE
- Direction : DESIGN.md applied
- Tier 1    : PASS (source/RN Web scope; native device not_run)
- Tier 2    : PASS (source/RN Web scope; native device not_run)
- Audit CLI : 100/100 Grade A
- Verdict   : LIMITED — device/Expo Go/owner approval pending
```
