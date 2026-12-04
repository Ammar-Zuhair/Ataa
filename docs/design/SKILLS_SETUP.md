# مهارات التصميم المستمرة — عطاء

التاريخ: 2026-12-04. الطلب: قراءة وتثبيت Unprompted وUI/UX Pro Max وReact Native Reusables وتطبيقها طوال التطوير. التثبيت تم فعلياً عبر skill-installer الرسمي لـCodex إلى `C:/Users/amar7/.codex/skills` بإصدارات commit محددة؛ لا تثبيت npm global ولا hooks أو MCP ولا مكونات تطبيق أو تغيير مزود المصادقة.

## المصادر المثبتة

| المصدر | commit والمسار الأصلي | المثبت |
|---|---|---|
| [Unprompted](https://github.com/mocasus/unprompted) | `10cd9540403f389b618d216432f633f147726147`؛ مجلدات `skills/unprompted*` | 7 مهارات، الإصدار المعلن 3.2.0، مع مراجع وأدوات التدقيق والتباين التابعة لها |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `eceaaca451febd5d6928f7edde90809ad20d7831`؛ `.claude/skills/ui-ux-pro-max` | مهارة قابلة للنقل لـCodex مع data/references/scripts؛ اختيار مسار المصدر لا يغير بيئة العمل إلى Claude |
| [مهارة React Native Reusables المجتمعية](https://github.com/hairyf/skills/tree/ffa1f904012f48f5bdf34ebb692daa09c778d47f/skills/react-native-reusables) | `ffa1f904012f48f5bdf34ebb692daa09c778d47f`؛ `skills/react-native-reusables` | مهارة واحدة ومراجعها، metadata تشير لوثائق 2026-02-26 |

المجموع 9 مهارات. مصادر المستودعات الثلاثة تعلن MIT؛ تحفظ المراجع والتراخيص الأصلية عند نسخ مكونات لاحقاً. لا ندعي أن مهارة RNR صادرة من مؤلفي المكتبة: المصدر الرسمي للمكونات [founded-labs/react-native-reusables](https://github.com/founded-labs/react-native-reusables)، ونسخة مرجعه التي فحصت شجرتها `7df9e76c65c6f866a0865aa2697635c162d3484f` لا تحتوي SKILL.md. [الموقع الرسمي](https://reactnativereusables.com/docs) مصدر واجهات التشغيل الأحدث؛ لم نحمل أو نثبت مكونات runtime الآن.

الأسماء المثبتة: unprompted، unprompted-direction، unprompted-ui، unprompted-mobile، unprompted-a11y، unprompted-copywriting، unprompted-code، ui-ux-pro-max، react-native-reusables. المهارات تصبح متاحة للاكتشاف في الدور التالي؛ قرئت تعليماتها محلياً بالفعل في هذه الجلسة. بصمات SKILL.md وعدد الملفات وأدلة الفحوص في `docs/review/skills-verification.json`.

## طريقة إعادة التثبيت

استخدم `skill-installer/scripts/install-skill-from-github.py` الموجود ضمن مهارات Codex النظامية؛ لا تحتاج CLI خارجي. شغله ببايثون 3 مع خيارات:

```text
--repo mocasus/unprompted --ref 10cd9540403f389b618d216432f633f147726147
--path skills/unprompted skills/unprompted-direction skills/unprompted-ui skills/unprompted-mobile skills/unprompted-a11y skills/unprompted-copywriting skills/unprompted-code

--repo nextlevelbuilder/ui-ux-pro-max-skill --ref eceaaca451febd5d6928f7edde90809ad20d7831
--path .claude/skills/ui-ux-pro-max

--repo hairyf/skills --ref ffa1f904012f48f5bdf34ebb692daa09c778d47f
--path skills/react-native-reusables
```

كل مجموعة استدعاء مستقل، و`--dest` مجلد مهارات Codex في الجهاز المستهدف. المثبّت يتوقف إن وجد مجلد موجود؛ لا تستبدله بصمت ولا تستخدم أحدث main دون مراجعة فرق وتحديث manifest. لا تشغل أوامر الحزم/المزامنة/التحليلات لمجرد أنها مذكورة في مراجع المهارة.

## سير التطبيق في كل مرحلة

1. عند بدء أي عمل مرئي، بما فيه إصلاح شاشة قديمة: اقرأ DESIGN.md وقرار الشاشة/حالتها، ثم unprompted والمهارات الفرعية المناسبة. وضع `during` محفوظ في `.unpromptedrc.json` بناءً على طلب تطبيق القواعد أثناء التطوير؛ لا حاجة لسؤال متكرر عن الوضع.
2. قبل اتجاه جديد: بحث UI/UX Pro Max مصغر ومحدد، ثم `--design-system` عند الحاجة، و`--stack react-native` لتعليمات التنفيذ. product/style بالعربية/RTL تستعمل `--rtl`. افحص هوية النتيجة وملاءمتها قبل حفظها؛ نتيجة عامة ليست قرار تصميم.
3. راجع مكونات RNR المناسبة فقط، وانسخها/خصصها في packages/ui بعد تجربة الإصدارات في P3. تضبط theme وnavigation وportals من tokens مشتركة. لا تستخدم blocks المصادقة التي تغير Supabase إلى Clerk، ولا تضف Uniwind وNativewind معاً دون داعٍ؛ يختار adapter المتوافق في تجربة التأسيس.
4. صمم loading/empty/error/disabled/success وحالات الشبكة وإعادة المحاولة والاسم العربي الطويل والمال الكبير والفائض والملفات والتوثيق. كل شاشة جديدة ترجع للهوية نفسها دون نسخ قالب جاهز كما هو.
5. قبل التسليم: مراجعة بصرية للشاشات الفعلية، قياس تباين، native accessibility وRTL وsafe areas و48dp وreduced motion وتكبير النص، ثم فحوص الوظيفة. تستخدم أدوات Unprompted لما تستطيع قراءته، مع توثيق حدود فحص TSX/native tokens؛ درجة regex لا تثبت جودة تطبيق.
6. حدّث docs وPROGRESS وCHANGELOG وأي ADR متعلق. تقرير التسليم يتضمن المهارات المستخدمة والملفات والأدلة وما لم يختبر، وDelivery Gate صادق بلا PASS لشاشة غير موجودة.

`AGENTS.md` يربط هذه الخطوات بالجلسات اللاحقة. لا تنطبق فحوص الشاشة على تعديلات backend بحتة؛ تظل متطلبات المال والأمان والتوثيق نافذة. القواعد العامة لا تمحو RTL أو الهوية أو الأصول المرفقة أو اختيارات صاحب المشروع.

## ما اختبر في جلسة التثبيت

- وجود SKILL.md والمراجع والأدوات محلياً للمهارات التسع؛ تفاصيل التحقق المسجل في manifest النهائي.
- `search.py "donation nonprofit trust" --design-system -p ATAA --json` اشتغل لكنه أعاد General/LTR وألوان SaaS؛ استُبعد ولم يحفظ كنظام تصميم.
- إعادة المحاولة الموجهة `"charity fundraising" --domain product --rtl` أعادت Non-profit/Charity وrtl_level=full. استعملت كإرشاد لبنية قصة/ثقة وإتاحة، مع إبقاء هوية عطاء.
- `"Arabic" --domain typography` أعادت Arabic Elegant مع Noto Naskh Arabic وNoto Sans Arabic؛ اختير Sans لواجهة التطبيق. لم يحمل الخط أو يختبر بصرياً على جهاز بعد.
- `"accessibility touch targets" --stack react-native -n 3` أعاد نتائج Pressable وhitSlop وaccessibilityRole. بيانات الكتالوج تسمي إصدار RN خاصاً بها؛ لا يعني ذلك تثبيت نفس الإصدار في عطاء.
- `slop-audit.mjs --help` نجح؛ هذا فحص تشغيل أداة فقط وليس تدقيق واجهات. لم يعدّل أي ملف تلقائياً.
- فاحص التباين قاس الأبيض على #166534 بنسبة 7.13:1؛ ثم قيس 13 زوجاً من القيم المقروءة مباشرة من DESIGN.md، واجتازت كلها الحد الخاص بوظيفتها (نص رئيسي 7، بقية نصوص 4.5، حدود تحكم 3). دليل القياس `docs/review/design-contrast.json`؛ لا يثبت ذلك التباين فوق صور أو طبقات شفافة أو حالات تفاعل لم تصمم بعد.

لم توجد شاشة Native أو build أو UI tests أو فحص TalkBack يمكن تشغيله في نطاق هذه المهمة. تثبيت المهارات لا يكمل P2 تلقائياً.

## استعادة Cloud Linux في P2 — 2026-12-04

هذه الآلة تختلف عن جهاز Windows السابق. استعيدت المستودعات الثلاثة عند commits الجدول نفسه، ونسخت مجلدات المهارات التسع مع مراجعها إلى `/workspace/ataa-design-skills/` خارج المشروع. لم يوجد skill-installer النظامي هنا، لذلك استخدمت checkouts محددة ثم نسخ المجلدات بدلاً منه؛ لا تحميل مهارات أخرى أو تحديث main أو تبعيات تطبيق. [الدليل الجديد](../review/p2/skills-restored.json) يثبت تطابق 9/9 بصمات SKILL.md مع manifest السابق.

قرئت Unprompted وفروعه الستة وUI/UX Pro Max وRNR، ومراجع النماذج/overlays وقائمة تسليم Native. بحث charity fundraising أعاد Non-profit/Charity مع rtl_level=full؛ بحث react-native أعاد Pressable/hitSlop/accessibilityRole؛ بحث error summary validation أعاد ملخص خطأ قابل للتركيز وحفظ المدخلات. طبقت النتائج المناسبة دون توليد اتجاه جديد يخالف DESIGN. لا يفترض إصدار RN الوارد في كتالوج البحث إصداراً مثبتاً للمشروع.

روجعت وثيقة Input الرسمية من reactnativereusables.com؛ لا مكونات runtime نُسخت. استعمل slop-audit.mjs على HTML/CSS/JS، وcontrast-check.mjs على tokens.css، مع فحص جميع الأزواج الدلالية مستقلاً بدليل P2. درجة CLI لا تثبت جودة Native، وفحوص Android وTalkBack والحقوق والاستخدام البشري لم تُجرَ.
