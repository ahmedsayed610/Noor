# NOOR Ultimate 3.5 — نور

تتضمن هذه النسخة شاشة ترحيب سينمائية للمرة الأولى في كل جلسة، مع هوية بصرية زمردية وذهبية محسّنة، ودعم أفضل لتجربة التثبيت كتطبيق.

موقع إسلامي عربي متجاوب، يعمل كصفحة ثابتة ويمكن نشره مجانًا على GitHub Pages.

## التشغيل
1. فك ضغط الملف.
2. افتح `index.html` في المتصفح. يلزم اتصال إنترنت لتحميل بيانات القرآن والصوت ومواقيت الصلاة.
3. للنشر: ارفع محتويات المجلد إلى مستودع GitHub، ثم من Settings → Pages اختر Deploy from a branch وحدد `main` و`/(root)` ثم Save.

## المميزات
- فهرس السور والبحث والتصفية مكية/مدنية.
- نص القرآن بالرسم العثماني من AlQuran Cloud.
- مشغل تلاوات للسور الكاملة عبر MP3Quran API، مع اختيار القارئ المتاح لكل سورة، وحفظ القارئ المفضل، واستكمال موضع الاستماع الأخير، والتحكم في السرعة والتكرار والتنزيل المحلي للسورة.
- تحكم بالتشغيل والتقديم والسرعة والتكرار والصوت.
- أذكار صباح ومساء ونوم وأدعية.
- مواقيت الصلاة حسب الموقع الجغرافي، مع قيمة تقريبية افتراضية لدسوق يمكن تحديثها بزر تحديد موقعي.
- حساب اتجاه القبلة بعد تحديد الموقع.
- حفظ آخر سورة، والإشارات المرجعية، والآيات المحفوظة وملاحظاتها، والمظهر وحجم الخط والملاحظات الشخصية محليًا.
- عدّاد للصلاة القادمة، ومسبحة بأهداف جلسات واهتزاز اختياري وسجل إنجازات.
- بحث شامل في نصوص القرآن والأذكار والأدعية والأحاديث المضمنة.
- مسابقة إسلامية بمستويات ونقاط محفوظة، وخطة ختمة، وأكاديمية التجويد وأعمال الخير.

## ملاحظات مهمة
- الصوت والنص والخدمات الخارجية تتطلب اتصال إنترنت وقد تتأثر بتوفر مزودي الخدمة.
- مواقيت الصلاة الافتراضية تقريبية؛ استخدم زر تحديد موقعي للتحقق من مواقيت مدينتك وطريقة الحساب.
- الأذكار المعروضة مجموعة مختصرة؛ راجع مصادرها وتخريجها قبل اعتماد الموقع للنشر العام.
- لا يتم جمع بيانات شخصية أو إرسال موقع المستخدم إلى خادم الموقع؛ الموقع يُرسل الإحداثيات إلى خدمة مواقيت الصلاة عند طلب تحديد الموقع.
- هذه نسخة أولية عملية قابلة للتطوير، وليست بديلًا عن اختبار شامل على أجهزة ومتصفحات متعددة.


الصوت: ملفات السور الكاملة من MP3Quran API (بدون مفتاح API)، مع قائمة قراء تتغير حسب السورة المتاحة.

## NOOR 2.0 additions
- Installable PWA with a service worker that caches the site shell and previously visited Quran/prayer API responses.
- Download the currently selected complete surah audio to this device for offline playback (browser storage limits apply).
- Quran khatma planner with 30/60/90-day targets and locally saved page progress.
- A small hadith library with source references.
- Daily browser reminders at a chosen time while the site is open. Closed-site scheduled notifications require a push-notification backend and are not claimed by this static version.
- Offline use requires opening the site online at least once; full Quran text/audio is not pre-downloaded automatically.


## NOOR 3.0 — رحلة المستخدم

أضيف قسم «رحلتي» دون إزالة الأقسام السابقة، ويشمل: متابعة مهام يومية محفوظة محليًا، تسجيل تقدم الحفظ، تجهيز نص آية للمشاركة أو النسخ، عرض التاريخ الهجري عبر تقويم المتصفح (قد يختلف حسب الرؤية)، البحث في نص القرآن عبر API، التحكم في حجم خط الآيات، وحفظ آيات مختارة محليًا.

ملاحظات الخصوصية والاعتمادية: بيانات المتابعة والمفضلة محفوظة في Local Storage على الجهاز ولا تتم مزامنتها بين الأجهزة. البحث وعرض بيانات القرآن يحتاجان اتصالًا بالإنترنت. بطاقة المشاركة نصية وليست صورة مصممة. التاريخ الهجري تقريبي وفق تقويم الجهاز.


## NOOR 3.1 — Academy additions
- أكاديمية نور: مقدمة تعليمية في أحكام تجويد مختارة مع تنبيه أن التعلم العملي يكون بالتلقي على معلّم متقن.
- اختبار معلومات إسلامية بأسئلة عشوائية مع توضيح الإجابة ومرجعها.
- سجل أعمال خير يومي محفوظ محليًا على الجهاز.
- آية يومية قابلة للنسخ مع مرجعها.
- جميع الإضافات تعمل محليًا ولا تتطلب حسابًا؛ لا توجد مزامنة بين الأجهزة.


## NOOR Ultimate (3.2)
- Prayer countdown for the next prayer after loading local prayer timings.
- Favorite reciters stored locally, with a quick favorites panel.
- Tasbeeh session goals, optional vibration, and daily session log.
- Unified search across Quran, built-in adhkar/duas, and included hadith entries.
- Personal notes saved locally on the device.
- Reader size, theme, bookmarks, khatma and existing academy tools retained.

Personal data is stored in this browser only; it is not synchronized between devices. Prayer times depend on the selected location and calculation method.


## NOOR 3.5 — Welcome & App Identity
- شاشة افتتاحية أنيقة تظهر مرة واحدة في كل جلسة، مع إمكانية الدخول أو تخطيها.
- تعزيز الهوية البصرية على الهاتف والكمبيوتر مع احترام إعداد تقليل الحركة.
- تحديث إصدار التخزين المؤقت لضمان تحميل ملفات الواجهة الجديدة بعد التحديث.
- إضافة بيانات تعريف مناسبة لتجربة الويب المثبتة على أجهزة Apple.


## NOOR 3.6 — First-screen fix
- Fixed welcome overlay exit behavior to restore the viewport to the top and release focus cleanly.
- Initial section visibility is now applied synchronously to avoid a blank first transition frame.
- Improved welcome screen sizing on short mobile screens.
- Updated service-worker cache versions.


### NOOR 3.7 – Discover Navigation Fix
- إصلاح الانتقال بين صفحات الموقع، بما فيها رابط «اكتشف حكاية نور»؛ يتم إظهار القسم الجديد بشكل متزامن بدل الاعتماد على Native View Transitions التي قد تعرض إطارًا فارغًا في بعض المتصفحات.
- تحديث موضع الصفحة إلى أعلى القسم بعد تثبيت التخطيط، مع إعادة رسم الصفحة لتفادي الحاجة إلى تمرير المستخدم يدويًا.
- تحديث إصدار Service Worker لإجبار المتصفح على تحميل ملفات الإصلاح الجديدة.


## Mobile navigation and About page maintenance
- Consolidated the mobile navigation rules so the desktop section menu stays hidden on small screens while the bottom navigation and More panel remain available.
- Moved the About section into the main content container to keep section layout and spacing consistent.
- Added the expected `assets/logo.svg` file while preserving the root `logo.svg`, so the manifest, favicon, and service worker asset list resolve correctly.
- Bumped service-worker cache versions to refresh deployed assets.
