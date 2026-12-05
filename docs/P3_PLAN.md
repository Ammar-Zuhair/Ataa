# P3 — التأسيس التقني

التاريخ: 2026-12-05. وافق المالك على التصميم بقوله «ممتاز» وطلب المرحلة التالية والرفع إلى main. أكد عدم وجود مشاريع Expo/Firebase وطلب إكمال العمل المحلي حتى يزوّدها. ADR-026 يجيز التقدم مع تسجيل فحوص الاستخدام/حقوق الأصول/الأجهزة غير المنفذة، دون اختلاق نجاحها.

## قائمة القبول

1. مشاريع customer/admin/backend مستقلة، إصدارات وlockfiles وNode/pnpm وJDK/Android موثقة.
2. بيئات local/staging ونسخ development/preview بهويات منفصلة، بلا أسرار في Git أو إصدار مالي إنتاجي مفعّل.
3. Expo Development Build/CNG وEAS profiles، توليد Android، وبناء APK داخلي بدليل فعلي.
4. FCM مباشر خلف feature flag وإذن صريح؛ التسليم الفعلي ينتظر Firebase وجهازًا، ولا يعوضه Expo Go أو mock.
5. رفع ملف اصطناعي محلي عبر HTTP بحدود ونوع وبصمة ومنع قراءة عامة/overwrite؛ لا ادعاء Storage/RLS أو تفويض متبرع إنتاجي.
6. NestJS: إعدادات محققة، request IDs، أخطاء منقحة، سجلات محددة الحقول، health/readiness صريحتان بحدود الأساس، وصورة Docker غير root.
7. lint/typecheck/tests وتصدير المنصات وكشف الأسرار وGitHub Actions بصلاحيات محدودة وactions مثبتة commits.
8. تقرير نتائج فعلية يميز passed وblocked/not_run؛ لا فتح P4 أو تشغيل مال ضمن المهمة.

لا إنشاء حسابات أو شراء خدمات. Supabase Auth/Storage وpg وSQL migrations بلا ORM جديد تبقى للمرحلة التالية. OTP مؤجل حسب توجيه المالك.
