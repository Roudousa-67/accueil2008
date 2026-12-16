# IRON CODE

تطوير: **hassane** (Sinou_zr)

تطبيق شخصي لكمال الأجسام واللياقة (مستخدم واحد)، يعمل على الهاتف كتطبيق PWA قابل للتثبيت، بدون خادم وبدون حساب. كل البيانات محفوظة على الجهاز (IndexedDB).

## التشغيل

```bash
cd ironcode
npm install
npm run dev        # تطوير: http://localhost:5173
npm test           # اختبارات الحسابات (التغذية، البرنامج، التقدم، الوجبات)
npm run build      # نسخة الإنتاج في dist/
npm run preview    # تجربة نسخة الإنتاج
```

مجلد `dist/` ملفات ثابتة: يمكن رفعه على أي استضافة HTTPS (GitHub Pages، Netlify، Cloudflare Pages…). على Android: افتح الرابط في Chrome ← «إضافة إلى الشاشة الرئيسية». بعد أول فتح يعمل بدون إنترنت.

## البنية

| المجلد | المحتوى |
|---|---|
| `src/domain/` | المنطق: السعرات (Mifflin-St Jeor)، المراحل الخمس وتقييم الجاهزية، التقدم المزدوج، مولّد الوجبات، الاستشفاء، المدرب، محرك الرسوم المتحركة |
| `src/data/` | التمارين (62)، الأطعمة (USDA + أطباق جزائرية تقديرية)، المكملات، المراجع |
| `src/lib/` | IndexedDB، التشفير (PBKDF2 + AES-GCM)، النسخ الاحتياطي، الموجّه، الحالة |
| `src/pages/` | 17 صفحة |
| `tests/` | `node --test` |

التقنيات: Vite، Preact + Signals، TypeScript، idb، lucide، vite-plugin-pwa.

## الخصوصية

- لا خادم ولا تتبع. الرمز السري يشتق مفتاح تشفير الصور (لا استرجاع عند النسيان).
- النسخ الاحتياطي ملف JSON قابل للتشفير بكلمة مرور. مفتاح Anthropic لا يُصدَّر أبداً.
- المدرب «Claude» اختياري: يرسل الرسائل وملخص البيانات (بدون صور) إلى Anthropic بمفتاح المستخدم.

## حدود معروفة

- لا توجد فيديوهات أصلية بعد: انظر `docs/MEDIA.md`.
- صور الأطعمة: أيقونات حسب الفئة فقط.
- روابط DOI في `src/data/sources.ts` و`supplements.ts` يجب التحقق منها قبل أي استشهاد رسمي.
- المحتوى تعليمي ولا يعوّض طبيباً أو أخصائياً.

## تطبيق Android (APK)

التطبيق مغلّف بـ Capacitor في المجلد `android/`. البناء يحتاج JDK 21 وAndroid SDK (platform 36):

```bash
cd ironcode
export ANDROID_HOME=/chemin/vers/android-sdk
export IRONCODE_KEYSTORE=/chemin/vers/ironcode-release.jks
export IRONCODE_KEY_PASSWORD='…'
npm run apk   # → android/app/build/outputs/apk/release/app-release.apk
```

مفتاح التوقيع **ليس** في المستودع. احتفظ به: كل تحديث يجب أن يُوقّع بنفس المفتاح، وإلا يرفض Android التثبيت فوق النسخة القديمة (ويجب حذفها مع بياناتها).
في النسخة APK: النسخ الاحتياطي والـ CSV تُفتح عبر نافذة المشاركة (Drive، الملفات، البريد).

## Langues et apparence (v1.4)

- Réglages → **اللغة / Language** : langue principale (العربية, English, Français) et deuxième langue affichée en petit sous chaque texte (mode apprentissage).
- Le code garde ses textes arabes ; `src/lib/i18n.ts` traduit l'affichage via le dictionnaire `src/i18n/dict.tsv` (`arabe<TAB>anglais<TAB>français`, `{0}` = valeur insérée). Un texte arabe modifié ou ajouté dans le code doit avoir sa ligne dans ce fichier, sinon il reste en arabe.
- Réglages → **المظهر / Appearance** : couleur d'accent, teinte du fond, taille du texte (`src/lib/theme.ts`, variables CSS `--accent-rgb`).
