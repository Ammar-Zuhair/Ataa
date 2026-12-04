# نموذج API أولي

Base path: `/api/v1`

## Public / donor
- `GET /campaigns?status=published` — قائمة الحالات.
- `GET /campaigns/:id` — تفاصيل الحالة.
- `GET /campaigns/:id/payment-methods` — طرق الدفع المنشورة وتفاصيلها.
- `POST /donations` — إنشاء طلب تبرع.
- `POST /donations/:id/receipt-upload-url` — إنشاء رابط رفع مؤقت.
- `POST /donations/:id/submit-receipt` — تثبيت الإيصال وإرساله للمراجعة.
- `GET /donations/track/:publicReference` — حالة مختصرة بعد تحقق إضافي.
- `POST /auth/otp/request`, `POST /auth/otp/verify`.
- `GET /me/donations` — يتطلب حساباً موثقاً.

## Admin
- `POST /admin/campaigns`, `PATCH /admin/campaigns/:id`, `POST /admin/campaigns/:id/publish`, `POST /admin/campaigns/:id/close`.
- `POST /admin/campaigns/:id/payment-methods`.
- `GET /admin/donations?status=under_review`.
- `POST /admin/donations/:id/approve`.
- `POST /admin/donations/:id/reject`.
- `GET /admin/reports/summary`, `GET /admin/reports/export`.
- `GET /admin/audit-logs`.
- `POST /admin/users`, `PATCH /admin/users/:id/roles`.

## قواعد API
- تحقق DTO server-side لكل مدخل.
- Rate limit على OTP وإنشاء التبرعات ورفع الإيصالات.
- Idempotency-Key على إنشاء التبرع والاعتماد.
- لا تسمح للعميل بتحديد status=approved أو confirmed amount.
- لا تكشف بيانات المتبرعين أو الإيصالات عبر endpoints عامة.
- جميع نقاط الإدارة تتطلب RBAC وaudit.
