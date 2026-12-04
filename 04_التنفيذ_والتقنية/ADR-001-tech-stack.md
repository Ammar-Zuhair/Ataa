# ADR-001: اختيار التقنية
الحالة: مقترح

## القرار
React Native + TypeScript لتطبيقَي Android، NestJS + TypeScript للـ API، PostgreSQL على Supabase، Supabase Storage للوسائط، FCM للإشعارات.

## لماذا NestJS بدلاً من Express؟
Express مناسب وخفيف، لكنه يترك كثيراً من التنظيم والحوكمة للفريق. مشروع يتعامل مع بيانات متبرعين وصلاحيات ومراجعة مالية وسجل تدقيق يستفيد من وحدات NestJS وGuards وPipes وDI وتوثيق OpenAPI. NestJS يمكنه العمل فوق Express افتراضياً، لذا لا نخسر بيئة Express.

## حدود Supabase
Supabase يوفر PostgreSQL وAuth وStorage، لكنه لا يغني عن Backend موثوق للقرارات المالية. يجب تنفيذ الاعتماد المالي من الخادم داخل transaction مع قفل الحالة، واستخدام RLS كطبقة دفاع إضافية.
