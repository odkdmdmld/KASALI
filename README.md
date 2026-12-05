# KASALI PRO
موقع ثابت للنشر على GitHub Pages. لا يحتاج Backend أو Node أو API Keys.

## النشر
1. فك ZIP وارفع محتوياته إلى جذر مستودع GitHub.
2. Settings > Pages > Deploy from a branch > main > /(root) > Save.
3. افتح رابط الموقع بعد النشر.

## الخدمات والوظائف
- البحث داخل الموقع: Crossref REST API وEurope PMC REST API بلا مفتاح.
- روابط بحث خارجية: Google Scholar وPubMed وDOAJ وScienceDirect وSpringerLink وResearchGate وSemantic Scholar وarXiv.
- تصفية نتائج البحث حسب السنة والنوع والوصول المفتوح.
- حفظ مراجع APA مبدئية محلياً وتصديرها TXT.
- إعادة صياغة قواعدية محلية بقاموس مرادفات محدود، وليست ذكاءً اصطناعياً.
- LanguageTool public endpoint للتدقيق بلا مفتاح، بحدود استخدام؛ النص يرسل إلى الخدمة.
- رفع TXT/MD/CSV/PDF/DOCX/صور. PDF.js وMammoth وTesseract تُحمّل تلقائياً من CDN عند الحاجة.
- أسئلة وبطاقات ومخطط مفاهيم استخراجية من النص.
- ترجمة 24 لغة عبر MyMemory بلا مفتاح. الحصة المجانية اليومية محدودة.
- Service Worker لتخزين ملفات الموقع بعد أول زيارة.

## حدود وشفافية
البحث والترجمة والتدقيق واستخراج نصوص PDF/DOCX/الصور تحتاج الإنترنت عند أول تحميل أو الاستخدام. لا توجد خدمة API Key أو خادم خاص. Crossref وEurope PMC يعرضان بيانات وصفية وروابط، ولا يضمنان مجانية النص الكامل. Google Scholar والمواقع الأخرى روابط بحث خارجية ولا يتم كشط نتائجها. APA تنسيق أولي ويحتاج مراجعة. إعادة الصياغة ليست نموذجاً توليدياً. أسئلة المساعد ومخططه استخراجية ولا تفهم المادة مثل المدرس الذكي.

## روابط التوثيق
- Crossref API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/
- Crossref authentication: https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/
- Europe PMC: https://dev.europepmc.org/RestfulWebService
- LanguageTool public API: https://dev.languagetool.org/public-http-api
- MyMemory: https://mymemory.translated.net/doc/
- PDF.js: https://mozilla.github.io/pdf.js/
- Mammoth.js: https://github.com/mwilliamson/mammoth.js
- Tesseract.js: https://tesseract.projectnaptha.com/
