# عطاء — عقد UI في P2

هذه حزمة تصميم، وليست مكتبة مثبتة. [tokens.json](tokens.json) مصدر القيم الرقمية، و[DESIGN](../../DESIGN.md) مرجع سبب الاختيار. [النموذج](../../docs/design/prototype/index.html) يستخدم نسخة CSS مولدة من هذا المصدر بواسطة `python3 scripts/design/build_tokens.py`؛ الفحص يمنع انحرافها. لا package.json أو React Native/Nativewind/Uniwind مثبتة الآن.

| المكوّن المقترح | العقد والسلوك | مرشح RNR/Native في P3 |
|---|---|---|
| ActionButton | label صريح، disabled/busy، هدف 48dp، ضغط 120ms لا يحرك التخطيط | Button مخصص فوق Pressable؛ accessibilityRole/state |
| FormField | label ثابت، hint/error مرتبطان، حفظ القيمة، نوع لوحة مفاتيح، خط قابل للتكبير | Label/Input/Textarea؛ تأكيد accessibilityLabelledBy على Android |
| ChoiceField | اختيار طريقة/هوية، كامل السطر 48dp، selected مسموع | RadioGroup/Checkbox مخصصان |
| CampaignSummary | عنوان، بيانات مال من الخادم، funding وfulfillment منفصلان، عنوان وصفي لزر التفاصيل | View/Text/Pressable؛ صورة ذات نسبة محفوظة عند توفرها |
| MoneySummary | strings من API، عرض أرقام معزولة LTR؛ كامل الإجمالي والفائض، progress بحد بصري 100% | Text مع تنسيق العرض فقط، لا اعتماد أو ledger في UI |
| StatusMessage | نص الحالة وسبب/استعادة، لا اعتماد على اللون، إعلان تغير غير مقاطع | accessibilityLiveRegion/status وfocus بعد التنقل |
| ReceiptPanel | صورة خاصة، تكبير وتحريك وأزرار بديلة، انتهاء رابط وتجديد تفويض، إصدار مراجعة | Image ومنتقي Android المخصص دون صلاحيات ملفات واسعة |
| ConfirmAction | ملخص الأثر، سبب، إلغاء آمن، طلب إعادة تحقق حديثة، لا ادعاء حذف تاريخ | Dialog؛ PortalHost واحد وsafe-area insets وعودة التركيز |
| ProofTimeline | صور وفيديو منشوران مستقلان عن الإيصالات، وصف فيديو وتشغيل يدوي | Image/Video بعد اختيار runtime في P3 |
| LedgerRow | سجل مقروء على الهاتف، مبلغ ومرجع وحالة دون جدول سطح مكتب مصغر | View/Text؛ لا زر تعديل/حذف القيد |

لا يثبت هذا العقد توافق API أو نسخة مكتبة. روجع المصدر الرسمي لـ[Input](https://reactnativereusables.com/docs/components/input) في 2026-12-04 مع مهارة RNR المثبتة. أمثلة overlays في المهارة تستخدم أسماء props غير متطابقة، لذلك يثبت اسم insets الفعلي من نسخة المكون المختارة في تجربة P3 قبل النسخ. لا نقل Clerk أو تركيب Nativewind وUniwind معاً. يحتفظ بترخيص أي مكون ينسخ لاحقاً.

Native: marginStart/End وwritingDirection وفق RTL، أرقام مراجع منفصلة دون تغيير القيمة المنسوخة، allowFontScaling دون حد منخفض، ScrollView/KeyboardAvoidingView مع safe areas، TalkBack وترتيب تركيز وإعادة تركيز بعد dialog. فحوص المتصفح لا تثبت هذه الخصائص على Android. الوضع الداكن غير داخل v1.
