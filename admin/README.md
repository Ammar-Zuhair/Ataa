# عطاء — تطبيق الإدارة

[افتح معاينة الإدارة على Expo Snack](https://snack.expo.dev/54xLyVPbqTGQEE6KJnZ5i) — النسخة الجديدة بالتصميم التعبيري وإصلاح تحميل الأصول. نسخة منشورة ثابتة من 6c4a3ae؛ تعديل ملفات GitHub لا يحدثها تلقائياً.

[فتح مباشر في Expo Go](exp://u.expo.dev/933fd9c0-1666-11e7-afca-d980795c5824?runtime-version=exposdk%3A58.0.0&channel-name=production&snack=54xLyVPbqTGQEE6KJnZ5i) · [QR ثابت دون انتظار جلسة اتصال](../docs/review/expo/snack-admin-qr.svg). أغلق الجلسة القديمة وافتح الرابط الجديد؛ SDK 58 مطلوب.

تطبيق React Native/Expo مستقل لمعاينة رحلة الموظف والمدير بالعربية وRTL. البيانات والأدوار والاعتماد والعكس والنشر هنا تمثيل في ذاكرة التطبيق. لا مصادقة أو عمليات مالية فعلية، ولا اتصال بطلبات تطبيق عطاء أو backend. لا تدخل كلمات مرور أو بيانات أشخاص فعلية.

## التشغيل

يتطلب Node.js 24.3 أو أحدث ضمن سلسلة متوافقة مع Expo 58، وpnpm 11.25.0، وExpo Go يدعم SDK 58.

```sh
cd admin
pnpm install --frozen-lockfile
pnpm start
```

افتح Expo Go وامسح QR من الطرفية على الشبكة نفسها. للاتصال من شبكة مختلفة: `pnpm tunnel`؛ نفق Expo الافتراضي يحتاج تسجيل حساب Expo محلياً (`pnpm exec expo login`). ملفات الجلسة ليست جزءاً من المستودع، ولا تحفظ token في الملفات.

```sh
pnpm typecheck
pnpm exec expo install --check
pnpm exec expo export --platform android --max-workers 2
pnpm web
```

يضم التطبيق 13 شاشة، ويمكن تبديل دور التجربة من الرئيسية واختيار الشاشات وحالة الشبكة من «أدوات المعاينة». المراجع لا يعكس أو يفتح أو يعتمد حساباً أو ينشر إثباتاً؛ المدير يراجع السبب ومحاكاة إعادة التحقق. التصدير يعرض طلباً تجريبياً ولا يولد تقارير حقيقية. المحاكاة لا تثبت RBAC/RLS أو ذرية المال.

يمكن نقل هذا المجلد وحده مع package.json وpnpm-lock.yaml وApp/src/assets إلى مستودع مستقل. جميع imports المحلية داخل المجلد؛ لا يحتاج تطبيق عطاء أو خادماً عاملاً. القيم المشتركة وUI نسخ مراجعة محلية لضمان الاستقلال، مع فحص اتساقها في أدوات المشروع.

أعيد التصميم بطلب المستخدم إلى خلفيات متدرجة ورسوم تعبيرية وأزرار إبراز وعبارات إنسانية. النبض بطيء ومحدود، ويتوقف بإعداد تقليل الحركة أو من أدوات المعاينة. [تقرير التصميم الجديد](../docs/EXPRESSIVE_REDESIGN.md) يوثق الفحوص والقيود.

## أساس P3 ونسخ Android

أضيفت app.config.js وeas.json وconfig/ وtest/ وsrc/config وsrc/platform. أوامر run lint وtest وprebuild:android وdev:android مستقلة. هويتا .dev و.preview للتطوير والمعاينة الداخلية، ومجلدا android/ios مولدان ومستثنيان من Git. FCM محضّر ومعطل افتراضيًا ولا يُستدعى من الشاشات؛ لا مشروع Firebase/Expo مختلق أو طلب إذن تلقائي. [دليل التهيئة اللاحقة للمشاريع](../docs/p3/SETUP.md). روابط Snack أعلاه snapshot التصميم المعتمد وليست build لقدرات Native الجديدة.

## تنظيم الصفحات والتشغيل الصحيح

`App.tsx` يركب المزوّد والتنقل فقط؛ `src/screens` يحوي ملفًا لكل صفحة وإجراءاتها، و`src/features` يحفظ الحالة المشتركة، و`src/ui` يفصل المكونات والأنماط. [دليل المسؤوليات وإصلاح أخطاء Expo/TypeScript](../docs/APP_STRUCTURE.md).

`pnpm start` و`pnpm tunnel` يستهدفان Expo Go صراحة. `pnpm start:dev` يستهدف نسخة Development Build المثبتة؛ لا تمسح رابط `exp+…` باستعمال Expo Go. ثبت الحزم داخل هذا المجلد أولًا، ثم أعد تشغيل TypeScript Server إذا بقيت أخطاء المحرر القديمة. إعداد JSX صريح ولا يعتمد على حل ملف expo/tsconfig.base.

لضبط قراءة المصدر: `pnpm format`، وللتحقق `pnpm format:check`.
