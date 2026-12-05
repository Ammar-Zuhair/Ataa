# مواصفات API الأولية

الحالة: عقد مستهدف محدث بقرارات P1 وتفويض التفاصيل، المسارات المالية مستهدفة، بينما health/ready وعقد أساس P3 منفذة دون Swagger ديناميكي. المصدر الأولي [نموذج API](../04_التنفيذ_والتقنية/02_نموذج_API.md)، والقرارات الحالية في [سياسات التشغيل](OPERATING_POLICIES.md). الأساس `/api/v1` عبر HTTPS؛ يثبت OpenAPI النهائي مع التنفيذ.

الصلاحيات التفصيلية في [ROLE_PERMISSION_MATRIX.md](ROLE_PERMISSION_MATRIX.md)، وانتقالات الأوامر في [STATE_TRANSITIONS.md](STATE_TRANSITIONS.md)؛ لا يسمح endpoint عام بتجاوزهما.

## منفذ في P3 فقط

`GET /health` لحياة العملية، و`GET /health/ready` لأساس العملية مع capabilities معطلة صراحة. [عقد الأساس](../backend/openapi.json) لا يضم مسارات مالية. الأخطاء العامة `{error:{code,message,request_id}}` ومعرف X-Request-Id، وJSON بحد32KiB. لا bodies/headers/query أو أسرار موارد مجهولة في السجلات. بقية المسارات أدناه مواصفات مستقبلية غير منفذة.

## القواعد المشتركة المقترحة

- Bearer access token موثق من Supabase Auth للحسابات؛ قدرة ضيف/جلسة scoped معتمدة وفق ADR-008/014. المرجع العام والهاتف ليسا اعتماداً.
- DTO whitelist ورفض الحقول غير المسموح بها؛ العميل لا يحدد status أو confirmed_amount أو reviewed_by أو ledger أو snapshot. الخادم ينسخ بيانات الدفع المعتمدة.
- `amount_yer` في JSON سلسلة أرقام صحيحة موجبة مثل `"3000"` دون كسور وفق القرار المفوض؛ الحدود في OPERATING_POLICIES. `currency` ثابت YER؛ إرساله بغيرها يرفض. لا مبالغ IEEE-754 غير منضبطة.
- `Idempotency-Key` على الإنشاء والإرسال والاعتماد/الرفض والعكس حيث ينشأ أثر؛ namespace بالفاعل والعملية وبصمة الحمولة. تطابق => نفس الكيان/النتيجة، اختلاف => 409؛ لا يعوضه تعطيل الزر.
- مراجع UUID/عشوائية لا تضمن التفويض. Pagination افتراضي 20 وحد أقصى 100، UTC/ISO-8601 للتواريخ، أخطاء موحدة `{code,message,request_id}` بلا stack/PII، و429 مع Retry-After.
- الأخطاء: 400 حمولة غير صالحة، 401 هوية غائبة/منتهية، 403 صلاحية ناقصة، 404 مورد غير متاح (لا تكشف ملكية الغير)، 409 تعارض حالة/مفتاح، 413 حجم، 415 نوع، 429 حد. تثبت الدلالة في OpenAPI.

## المسارات الواردة في الحزمة

كل صف مستهدف وغير منفذ. صلاحيات الجدول ملخص للمصفوفة الحالية؛ دور المدير الإلزامي للسلطات المحجوزة لا يعوض بوجود permission مفردة.

| الطريقة والمسار | الهوية/الإذن | المدخلات والنتيجة الجوهرية |
|---|---|---|
| GET /campaigns | عام | قائمة واحدة لحالات سبق نشرها: published/completed/paused/expired؛ لا draft أو archived في الاكتشاف؛ query لا يتجاوز فلتر الرؤية |
| GET /campaigns/:id | عام للمسموح عرضه | عنوان/وصف/وسائط ومبالغ مؤكدة/متبقي/فائض وحالة؛ لا هاتف/إيصال |
| GET /campaigns/:id/payment-methods | زائر | قائمة طرق مختصرة؛ تفاصيل المستفيد/الحساب في استجابة إنشاء الطلب بعد اختيار الطريقة وثبوت snapshot |
| POST /donations | ضيف محمي أو مستخدم | campaign_id، amount_yer، campaign_payment_method_id، الاسم/فاعل خير، الهاتف؛ 201 بمعرف ومرجع وawaiting_receipt وتعليمات snapshot في سياق مخول |
| POST /donations/:id/receipt-upload-url | مالك/قدرة ضيف للتبرع | metadata محدودة؛ تصريح مسار خاص عشوائي لا يقبل storage_path اعتباطياً |
| POST /donations/:id/submit-receipt | المالك نفسه | upload_id مفحوص؛ awaiting_receipt أو إعادة صورة rejected بإصدار جديد -> under_review مع حفظ الرفض السابق، دون تعديل مبلغ/طريقة صامت |
| GET /donations/track/:publicReference | تحقق إضافي، ADR-008 | status ومرجع وسبب رفض آمن؛ لا بيانات شخصية أو رابط إيصال عام |
| POST /auth/otp/request | زائر، rate limit | feature flag معطل حالياً؛ 503 OTP_UNAVAILABLE بلا ادعاء إرسال؛ عند التهيئة استجابة عامة لا تكشف وجود حساب |
| POST /auth/otp/verify | حامل challenge عند تفعيل المزود | 503 عند التعطيل؛ تحقق مزود موثوق ثم جلسة وربط بالهاتف المثبت فقط |
| GET /me/donations | مستخدم موثق | سجل donor_user_id المرتبط به فقط؛ لا بحث شامل بهاتف مطابق؛ الوصول للإيصال يُفوض منفصلاً |
| POST /admin/campaigns | campaigns.create | مسودة validated، actor من الجلسة |
| PATCH /admin/campaigns/:id | campaigns.edit؛ الحقول المالية المنشورة تتطلب المدير وcampaigns.financial_details.edit | لا إجماليات/status عام؛ الهدف/المستفيد المنشور بتغيير مدير مقفل ومدقق، ولا فتح تلقائي برفع هدف |
| POST /admin/campaigns/:id/publish | campaigns.publish | draft فقط؛ تحقق بيانات ووسائط وحساب/طريقة معتمدة ووقت؛ ليس بديلاً عن reopen |
| POST /admin/campaigns/:id/close | campaigns.close | سبب، إيقاف بدء الطلبات؛ لا محو التحويلات |
| POST /admin/campaigns/:id/payment-methods | payment_methods.manage | ربط طريقة معتمدة بنسخة معلومات؛ لا تعديل نسخ عمليات قديمة |
| GET /admin/donations | donations.view/review حسب الحقول | قائمة مراجعة بترقيم؛ لا رابط إيصال دائم |
| POST /admin/donations/:id/approve | donations.approve | receipt_id مفحوص ومراجعة حقول الصورة وملاحظات القرار؛ لا مرجع كشف إلزامي؛ كامل المبلغ المسجل وtransaction واحدة |
| POST /admin/donations/:id/reject | donations.reject | سبب إلزامي وaudit؛ لا تغيير الإجمالي |
| GET /admin/reports/summary | reports.view | نطاق تواريخ/حالة، صافي وإجمالي وفائض وتعريف المعايير |
| GET /admin/reports/export | reports.export | PDF/XLSX/CSV مصرح؛ صيغة ومجال؛ اقتراح job للتقارير الكبيرة لا تنزيل عام |
| GET /admin/audit-logs | audit.view | قراءة مرقمة بحدود تنقيح البيانات |
| POST /admin/users | users.manage | دعوة موظف/إنشاء مصرح؛ لا اختيار مستخدم لنفسه امتيازاً |
| PATCH /admin/users/:id/roles | users.manage | قائمة أدوار مسموحة وسبب وتدقيق ومنع تصعيد غير مخول |

## إضافات قرارات P1 للعقد المستهدف

كل المسارات التالية تصميم موثق غير منفذ، وتخضع لنفس validation/idempotency/RBAC وأثر التدقيق:

| الطريقة والمسار | التفويض | السلوك المطلوب |
|---|---|---|
| POST /campaigns/:id/late-donations | ضيف محمي/مالك | بلاغ «لدي تحويل سابق» حتى لو الحالة مغلقة وكانت منشورة سابقاً؛ مبلغ/طريقة أو بيانات مستفيد موثقة/تاريخ مبلّغ؛ awaiting_receipt ثم مسار رفع/إرسال معتاد، لا قبول أو فتح تلقائي |
| POST /admin/donations/late | donations.create_late | تسجيل تحويل واقع بالنيابة مع سبب/مصدر وإيصال مفحوص؛ لا إنشاء approved مباشرة |
| POST /admin/donations/:id/reverse | platform_manager وdonations.reverse وMFA حديث | عكس كامل مرتبط بسبب وأدلة، idempotent، لا حذف/تعديل أصل ولا فتح الحالة |
| POST /admin/campaigns/:id/reopen | platform_manager وcampaigns.reopen وMFA حديث | سبب وتاريخ نهاية جديد عند الحاجة، صافي أقل من الهدف، غير مؤرشفة وغير موثقة التنفيذ؛ لا تعديل ledger |
| GET /campaigns/:id/updates | عام للحالة المسموح عرضها | تحديثات التنفيذ المنشورة فقط، وصور/فيديوهات مراجعة ووصف وتاريخ؛ لا إيصالات أو drafts |
| POST /admin/campaigns/:id/updates | campaign_updates.create | مسودة نص/تاريخ تنفيذ وبيانات وصفية؛ لا نشر من حقل يرسله العميل |
| POST /admin/campaign-updates/:id/media-upload-url | campaign_updates.create على الحالة | رفع خاص لصورة/فيديو إثبات مع حدود وأصل/نسخة وفحص، منفصل عن receipts |
| POST /admin/campaign-updates/:id/submit-media | campaign_updates.create على الحالة | تثبيت upload_id مملوك ومفحوص، لا path يختاره العميل لمورد آخر |
| POST /admin/campaign-updates/:id/publish | platform_manager وcampaign_updates.publish | مراجعة/موافقة نشر ووسائط؛ عند تعليم التنفيذ documented يلزم صورة وفيديو منشوران على الأقل |
| POST /admin/campaign-updates/:id/withdraw | platform_manager وcampaign_updates.withdraw | سبب وإصدار محفوظ؛ سحب آخر إثبات يزيل ادعاء documented من العرض دون محو المال أو التاريخ |
| POST /admin/payment-methods/:id/versions/:versionId/approve | platform_manager وpayment_methods.approve | اعتماد رسمي من المدير لنسخة بمالك ومرجع دليل وقرار/وقت؛ نسخة معدلة لا ترث الاعتماد تلقائياً |
| POST /donations/:id/cancel | المالك | awaiting_receipt قبل إرسال صورة صالحة فقط؛ لا إلغاء under_review/approved أو حذف السجل |
| POST /me/donations/:id/claim | حساب موثق وهاتف مطابق وcapability المورد | بعد تفعيل OTP؛ سر المورد في header محمي ومنقح من logs لا URL؛ لا ربط أو سحب تاريخ بالهاتف وحده |

approved لحالة مغلقة يقبل فقط مالاً وقع وأُرسل كمسار متأخر أو طلب سابق؛ لا endpoint يعيد تشجيع بدء تحويل جديد تحت اسم late. لا يُعامل تاريخ العميل دليلاً موثوقاً، ولا تُخترع نسخة حساب تاريخية غير متاحة. توثيق التنفيذ عرض منفصل لا يصدر قيد صرف.

## نواقص تفصيل العقد المتبقية

يلزم في P4 تثبيت DTO/OpenAPI لتفاصيل: دخول الموظف وتجديد/إنهاء الجلسة وتعطيله، CRUD طرق الدفع العامة وإيقافها، رفع/تثبيت وسائط تعريف الحالة، pause/archive، رابط قراءة إيصال مصرح، ربط تبرع ضيف بحساب بعد تفعيل OTP، تسجيل/سحب جهاز FCM، إصدارات/سحب تحديث تنفيذ، وحالة/تنزيل تقرير. العقود الجديدة أعلاه تغطي قرارات المال والتوثيق، ولا ندعي وجود تنفيذ لها أو اكتمال كل تفاصيل OpenAPI بعد.

أسماء claim/withdraw/approve-version/cancel أعلاه ثبتت كعقد P1؛ المتبقي DTO/استجاباتها ونقل الاعتماد الآمن وRLS/GRANT في P4..P6، لا اختراع اسم جديد لنفس الأمر دون تحديث السجل. سحب اعتماد إصدار حساب يعالج ضمن عقد إدارة/تعطيل الطرق مع إذن المدير؛ لا يلغى snapshot قديم أو مال متأخر.

مثال إنشاء مقترح (كل البيانات مصطنعة؛ UUID placeholder لا يصلح للتنفيذ):

```json
{
  "campaign_id": "<campaign-uuid>",
  "campaign_payment_method_id": "<method-link-uuid>",
  "amount_yer": "3000",
  "is_goodwill_donor": true,
  "donor_phone": "<synthetic-test-phone>"
}
```

لا تُرسل `confirmed_amount_yer` أو public payment snapshot في هذه الحمولة. تقديم إيصال لاحق لا يسمح بتغيير مبلغ/مستفيد snapshot دون تدفق تصحيح معتمد.

## حالات القبول الملزمة للعقد

رفض مبلغ سالب/صفر/كسور/عملة أخرى/عدد خارج الحدود؛ رفض طريقة من حملة أخرى أو معطلة لطلب جديد؛ رفض بدء تحويل جديد لحالة مغلقة مع قبول مسار إثبات التحويل الواقع؛ رفض رفع/تثبيت ملف الغير؛ المرجع وحده لا يكشف حالة خاصة؛ إعادة إنشاء بعد انقطاع تعيد نفس الطلب؛ approve بمفتاحين لا يضيف قيدين؛ متبرع لا يستدعي الإدارة؛ موظف سُحبت صلاحياته لا يعتمد بجلسة قديمة؛ under_review يتطلب صورة مفحوصة. رفض عكس/فتح/نشر إثبات من غير المدير، ومنع documented بلا صورة وفيديو، وعدم كشف drafts/receipts للعامة، وOTP معطل يعيد unavailable دون إرسال وهمي.

ينبغي توليد shared API client من OpenAPI المعتمد واختبار drift، مع توثيق schema/status/auth/examples لكل endpoint عند إنشائه. لا اختبارات HTTP ممكنة حالياً لأن الخادم لم ينشأ.
