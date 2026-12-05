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

## إصدار التصميم التعبيري — 2026-12-05

أعيد تصميم التطبيقين ونشرت النسختان من commit `5a6c82a` على main. الروابط في الجدول أدناه تخص المظهر الجديد. [تقرير التصميم واللقطات](EXPRESSIVE_REDESIGN.md) يشرح الألوان والرسوم والمحتوى والحركة المحدودة والإيقاف اليدوي وتقليل حركة النظام؛ لا تغيير في المال أو المصادقة أو استقلال المجلدات. إصلاح URI للأصول وروابط QR الثابتة باقٍ.

## التشغيل والروابط

التفصيل في [customer/README](../customer/README.md) و[admin/README](../admin/README.md) و[backend/README](../backend/README.md). أمر `pnpm start` داخل كل تطبيق ينتج QR محلياً يمكن فتحه في Expo Go على الشبكة نفسها. `pnpm tunnel` يستخدم نفق Expo الافتراضي ويتطلب حساب Expo؛ لا نضع جلسة أو token في Git.

حالة الرابطين عن بُعد: **نُشرت النسختان في 2026-12-05 بموافقة المستخدم الصريحة «موافق انشر الشيفره»**. رفض الرفع السابق حُلّ بهذه الموافقة؛ لا حاجة لموافقة مكررة على النطاق نفسه.

| التطبيق | صفحة المعاينة وQR | فتح مباشر من هاتف يحتوي Expo Go |
|---|---|---|
| العميل customer | [معاينة العميل](https://snack.expo.dev/IEFyegcz1FV_OxuBOe9Gz) | [افتح العميل في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=IEFyegcz1FV_OxuBOe9Gz) |
| الإدارة admin | [معاينة الإدارة](https://snack.expo.dev/Re6__GdNYOs_ru5fXlLC8) | [افتح الإدارة في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=Re6__GdNYOs_ru5fXlLC8) |

حدّث Expo Go إلى إصدار يدعم SDK 58، وأغلق جلسة المعاينة القديمة. **استعمل رابط Expo Go المباشر في الجدول أو QR الثابت أدناه** لفتح النسخة المحفوظة دون انتظار جلسة المتصفح. QR الذي تولده صفحة Snack أثناء «Run on device» قد يحتوي `snack-channel` لجلسة حية؛ إذا أغلقت الصفحة أو انقطع الاتصال قد يبقى الهاتف في Connecting. الرابطان المباشران وQR أدناه يحتويان `snack` فقط دون `snack-channel`، وتحقق منهما parser الرسمي.

| التطبيق | QR للنسخة المحفوظة |
|---|---|
| العميل | ![QR تطبيق العميل](review/expo/snack-customer-qr.svg) |
| الإدارة | ![QR تطبيق الإدارة](review/expo/snack-admin-qr.svg) |

### إصلاح بلاغ المستخدم — 2026-12-05

النسختان السابقتان لم تكونا سليمتين للتشغيل؛ فحص HTTP/manifest وحزمة Expo العامة لم يختبر تنفيذ شيفرة التطبيق. أبلغ المستخدم عن Connecting للعميل وخطأ تحليل NotoSansArabic.ttf للإدارة. أُعيد إنتاج الخطأ الأحمر نفسه داخل مشغل Snack في المتصفح. عند وصول الملفات عبر جلسة حية، يتعرف Snack على الأصول المرفوعة إلى مسار `~asset` الخاص به؛ روابط GitHub الخام في ملفات ASSET لا تحمل هذا الشكل، فحمّل الخط على أنه JavaScript.

الإصلاح في أداة النشر داخل `scripts/expo/`: تستبدل require للخط/الشعار/الفيديو في نسخة Snack بكائنات `{uri}` من GitHub عند commit ثابت، وتبقي ملفات Snack كلها CODE. ترخيص OFL كامل ضمن وحدة الأصول. لا تغيير للهوية أو الملفات المحلية في التطبيقين الأصليين؛ Metro المحلي يستمر في تضمين أصول كل تطبيق داخله.

المصدر snapshot من commit `5a6c82a` الموجود في main؛ حُوّلت TSX إلى JavaScript مع تكييف الأصول الموصوف أعلاه وحل الاعتماديات قبل الحفظ. لا backend أو أسرار أو بيانات تشغيل حقيقية في المنشور. الروابط نسخ ثابتة؛ تعديل GitHub لا يحدثها تلقائياً. snapshots القديمة محفوظة في سجل التغييرات فقط، ولا تستخدم لإعادة التجربة.

[التحقق الشبكي](review/expo/snack-verification.json) يفحص صفحة كل تطبيق وAPI النسخة المحفوظة الذي يستعمله الهاتف، ويطابق الشيفرة والاعتماديات وبصمات الأصول، ويتحقق من غياب binary require وsnack-channel ومن manifest Android وحزمة Expo وبصمتها. لا تحفظ ترويسات تفويض الأصول المؤقتة في Git.

[اختبار التنفيذ في Snack](review/expo/snack-runtime-checks.json) شغّل النسختين في المشغل الرسمي عبر الجلسة الحية والنسخة المحفوظة، وتحقق من ظهور الشاشتين والخط والشعار ورحلة ضيف/إيصال ومراجعة إدارة ومعلومات فيديو المقدمة. اختبار النسخة المحفوظة في متصفح مستقل يجسر CORS لخدمة exp.host باستجابة API الحقيقية دون تعديل الشيفرة؛ الهاتف لا يستعمل قيود CORS للمتصفح. لم تظهر أخطاء JS غير معالجة في التشغيل المعزول. صفحة Snack الحية أصدرت أخطاء مبهمة/تخزين مسجلة في التقرير مع نجاح العرض والتفاعل؛ لا ننسبها إلى إطار محدد دون دليل.

اللقطتان [العميل](review/expo/snack-customer-home.png) و[الإدارة](review/expo/snack-admin-home.png) من المشغل الرسمي، ورُوجعتا بصرياً. لم تُختبر النسختان المصححتان على هاتف فعلي أو TalkBack بواسطة الوكيل؛ هذا التحقق أوسع من السابق ولا يدعي إغلاق P2/P3 أو تشغيل المال.

### إعادة النشر

```sh
pnpm --dir customer install --frozen-lockfile
pnpm --dir admin install --frozen-lockfile
pnpm --dir scripts/expo install --frozen-lockfile
node scripts/expo/publish.cjs customer --check
node scripts/expo/publish.cjs admin --check
node scripts/expo/publish.cjs customer
node scripts/expo/publish.cjs admin
node scripts/expo/write_qr.cjs
python3 scripts/design/check_snack.py
python3 scripts/design/check_snack_runtime.py
```

تحتاج أوامر النشر شبكة، وPython/Playwright/Chromium لاختبار المشغل. في شبكة تستخدم proxy مع Node يمكن تعيين `NODE_USE_ENV_PROXY=1`. ثبّت مصدر التطبيق في commit وارفعه أولاً؛ ترفض الأداة ملفات تطبيق غير مثبتة أو أصولاً غير متاحة من GitHub، وتطابق محتواها قبل النشر. `--check` يتحقق دون إنشاء Snack جديد. تحفظ الأداة معرفات النشر وبصماتها في docs/review/expo. راجع الروابط الناتجة وحدّث الوثائق قبل رفعها. موافقة المستخدم على الوجهة والحمولة نفسها قائمة وفق ADR-023؛ ارفع إلى `main` مباشرة وفق توجيهه اللاحق وADR-024 دون force push.

## التحقق وحدوده

تثبت الإصدارات من القالب الرسمي Expo 58.0.37: Expo 58.1.1، React 19.3.0، React Native 0.88.1، TypeScript 6.0.3؛ وNestJS 12.6.3. هذه نسخ معاينة مختبرة للبناء البرمجي، ولا تغلق تجربة production Expo Development Build/FCM ورفع الملفات والأجهزة في P3.

الأدلة في [تقرير التأسيس](EXPO_REVIEW.md) وdocs/review/expo. تصدير Android/Hermes واختبار React Native Web لا يعادلان بناء APK أو تشغيل Expo Go على هاتف أو TalkBack. اختبار الاستخدام البشري واعتماد التصميم والأصول النهائية باقية في P2-07/08.
