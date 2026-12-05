# تشغيل أساس P3

الإصدارات: Node 24.22.3، pnpm 11.25.0، JDK 21، Android min24/target36/compile37، build-tools37.0.0 وNDK27.1.12297006 بحسب RN0.88.1. Android هو المستهدف؛ تصدير iOS لا يعني اختباره أو إضافته للنطاق.

## الخادم

داخل backend: `pnpm install --frozen-lockfile` ثم `pnpm run lint` و`pnpm typecheck` و`pnpm test`. انسخ .env.example إلى .env محليًا، ثم `pnpm build` و`node --env-file=.env dist/main.js`. للتطوير شغّل build:watch وdev بطرفيتين.

GET /health لحياة العملية، وGET /health/ready لأساس العملية فقط: database/storage/authentication/push/financialApi كلها false. لا تدل على جاهزية المال. HOST محلي افتراضيًا؛ 0.0.0.0 داخل Docker/شبكة اختبار. CORS_ORIGINS قائمة origins صريحة؛ HTTP محلي في local/test فقط وHTTPS للبيئات الأخرى. لا تطبع البيئة أو بيانات الطلب.

Docker: `docker build -t ataa-backend backend` ثم `docker run --rm -p 127.0.0.1:4000:4000 ataa-backend`. الصورة متعددة المراحل تعمل بمستخدم node بعد إزالة تبعيات التطوير. في Cloud ذي proxy يمكن تمرير CA كـBuildKit secret باسم proxy_ca، لا داخل الصورة. نتيجة الصورة الفعلية في P3_REVIEW؛ Dockerfile وحده ليس دليل نجاح.

## تطبيق العميل أو الإدارة

داخل كل مجلد: `pnpm install --frozen-lockfile` ثم run lint وtypecheck وtest و`pnpm exec expo install --check` و`pnpm prebuild:android` و`pnpm dev:android`.

android/ios مولدان بـCNG وغير محفوظين؛ لا تعدل ملفاتهما يدويًا. الهويات org.ataa.customer.dev وorg.ataa.admin.dev للتطوير، وorg.ataa.customer.preview وorg.ataa.admin.preview للمعاينة. scheme يتغير مع variant. `APP_VARIANT=preview EXPO_PUBLIC_APP_ENV=staging pnpm prebuild:android` ثم `./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a` داخل android يبني APK داخليًا مستقلًا؛ توقيع CNG الافتراضي debug، فلا يرفع كإصدار متجر.

.env.example يشير إلى http://10.0.2.2:4000/api/v1 لمحاكي Android. الهاتف الفعلي يحتاج عنوانًا مناسبًا/HTTPS أو شبكة محلية مضبوطة. لا تتصل الشاشات الحالية بـAPI أعمال؛ الإعداد يجهز الربط اللاحق دون تغيير بيانات المعاينة.

eas.json يضم development/dev-client وpreview/APK داخلي فقط. لا project ID أو production profile مختلق. بعد توفير الحسابات تضبط EAS_PROJECT_ID الصحيح وGOOGLE_SERVICES_FILE كملف محلي/EAS آمن خارج Git، وتطابق Firebase مع package الخاص بكل تطبيق وvariant. اسم المشروع وحده لا يمنح وصولًا أو يهيئ credentials.

## FCM والملفات

EXPO_PUBLIC_ENABLE_PUSH=false افتراضيًا؛ true دون ملف Firebase مطابق يرفض config. EXPO_PUBLIC قيم عامة داخل الحزمة؛ لا مفاتيح خادم أو service_role فيها. prepareNativePush غير مستدعى عند startup أو من الشاشات الحالية، ويرفض Expo Go وغير Android. الإذن من opt-in صريح فقط. device token من FCM مباشرة دون Expo relay، ولا يطبع أو يرسل لخادم غير موجود. registered_locally يعني token محليًا، وليس اشتراك backend أو نجاح إرسال. يلزم مشروع وجهاز واختبار سحب الإذن وتدوير token والإرسال لاحقًا.

`node --test scripts/spikes/upload-spike.test.mjs` ينقل PNG اصطناعيًا عبر loopback إلى ملف مؤقت خاص، يفحص البصمة والنوع والحجم ومنع GET/overwrite وينظف الملف. هو spike نقل، لا endpoint إنتاج أو فحص صورة كامل أو Supabase Storage/RLS.

GitHub Actions يفحص المشاريع والشاشات والأسرار وصورة الخادم وAPK arm64 بعد push/main؛ artifact الداخلي يحتفظ به 7 أيام. نجاحه يقرأ من GitHub؛ وجود YAML لا يثبته. `python3 scripts/quality/scan_secrets.py` يكشف أنماطًا معروفة وملفات credentials دون طباعة قيم، ولا يضمن كشف كل سر ممكن.

## الحزم الناتجة

نجحت حزم العميل والمدير على [CI](https://github.com/Ammar-Zuhair/Ataa/actions/runs/47523081549). روابط artifacts وبصمات APK في [تقرير P3](../P3_REVIEW.md). Android7/min24 فأحدث وARM64 للحزمتين الحاليتين. الملفات مستقلة ذات بيانات معاينة مصطنعة؛ لا تحوّل الـAPK إلى دليل إرسال FCM أو تجربة هاتف.
