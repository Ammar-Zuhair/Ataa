# عطاء — backend

مجلد خادم NestJS مستقل، بإصدارات مثبتة وlockfile خاص. التنفيذ الحالي تأسيس تقني محدود: `GET /health` فقط. لا مصادقة أو قاعدة بيانات أو ledger أو قبول تبرع أو RLS أو اتصال بالخدمتين التجريبيتين. API المالي الموصوف في وثائق المشروع لم ينفذ بعد.

```sh
cd backend
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

يستمع افتراضياً على `0.0.0.0:4000`، ويمكن اختيار PORT من البيئة. تستجيب `/health` بحالة الخادم و`mode=preview-foundation` و`financialApi=false`. لا أسرار مطلوبة في هذه المرحلة.

```sh
pnpm typecheck
pnpm test
```

الاختبار يحتاج ناتج `pnpm build`، ويشغل نسخة معزولة على 4001 ويتحقق من health ومن عدم وجود endpoint مالي. `pnpm dev` يراقب JavaScript المبني؛ نفذ `pnpm build` بعد تعديل TypeScript، أو استعمل `pnpm exec tsc --watch` في طرفية أخرى.

لنقل الخادم انسخ المجلد وحده عدا node_modules/dist. التطبيقان قابلان للمعاينة دون تشغيله؛ الربط الحقيقي والـAuth والمال في مراحل التنفيذ التالية ضمن الخطة، بعد قراراتها وفحوصها.

## أساس P3

readConfig يتحقق من APP_ENV/HOST/PORT/CORS_ORIGINS. config templates في .env.example؛ GET /health وGET /health/ready يمثلان العملية فقط، وكل capabilities المالية/السحابية false. الأخطاء منقحة مع X-Request-Id، والسجلات لا تتضمن headers/body/query. [OpenAPI الأساس](openapi.json)، و[دليل التشغيل والـDocker](../docs/p3/SETUP.md). Docker غير root، ولا قاعدة أو Auth أو خدمات مالية مهيأة.
