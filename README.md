# ساحة رجل

دليل عربي مصوّر لتمارين الكالستنكس، من موقع [رجل](https://rajol.com).

## فتح الموقع

افتح `index.html` مباشرة، أو شغّل `python3 -m http.server 8000` من هذا المجلد. لا يحتاج الموقع إلى تثبيت حزم أو إلى اتصال خارجي لعرض التمارين والخطط.

## تعديل المحتوى

توجد التمارين والخطط والتصنيفات في `exercises.js`. يحتوي كل تمرين على رسمين. يحدّد كل رسم إحداثيات الرأس والكتف والورك والركبة والقدم والمرفق والرسغ بالترتيب، من اليسار إلى اليمين داخل لوحة الرسم.

## نشره على GitHub Pages

ارفع محتويات المجلد إلى جذر المستودع. من **Settings → Pages** اختر **Deploy from a branch**، ثم **main** و **/ (root)**.

بعد اختيار النطاق الفرعي، أضفه في **Custom domain** بالمستودع. ثم أضف سجل `CNAME` بالاسم المختار لدى مزوّد DNS، واجعل قيمته `attahawy.github.io`. بعد اكتمال فحص النطاق وتوفّر الشهادة، فعّل **Enforce HTTPS**. راجع [توثيق GitHub Pages للنطاقات المخصصة](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
