# ZEREOS AI Shorts

**استوديو عربي لصناعة فيديوهات قصيرة بطابع سينمائي** — واجهة تعمل من المتصفح، مع معاينة رأسية 9:16، أدوات نصوص ومشاهد، مكتبة وسائط وأصوات محلية، وتوليد صوت عربي محلي عند توفر ملفات المحرك.

Live app: https://arkanws513-spec.github.io/Zereos-AI-Shorts/

## Current live short-video studio

The root page (`index.html`) is the lightweight ZEREOS Shorts editor currently published on GitHub Pages. It offers 12 generated cinematic backgrounds, 1 to 20 independently timed scenes, adjustable text size, optional local audio, a 9:16 canvas preview, and browser-based WebM export with the ZEREOS maker seal. This root editor is intentionally separate from the larger standalone workspaces listed below; those tools are not loaded into the root page.

## What is included

- Arabic RTL interface designed for desktop and mobile, with an installable web-app manifest and lightweight offline shell.
- Vertical 9:16 scene preview and video export tools.
- The separate advanced editor includes an expandable scene editor for up to 40 scenes, with reordering, audio-timed scenes and custom images attached to individual scene slots.
- Project save/restore and media library using browser IndexedDB.
- Project JSON export/import, with associated media included up to the app's built-in size limits.
- Per-scene images, selected cinematic templates, text animation, frame style, glow, and caption style are saved with the project and restored when reopened.
- Shared local Arabic TTS loader used by the main studio and real-avatar studio; Nabra model assets are cached by the browser after first use.
- Voice generated in the main studio is saved to the local voice library and immediately attached to the active video as narration, ready for preview and export.
- The WevoLabs Arabic voice link remains available as an external tool; its voice is separate from the local Nabra engine.
- Audio import and local voice-library workflow.
- Audio editor with a rendered narration waveform, seek position, adjustable start/end trim, and selected-range preview.
- Optional local background-music file, looped under the video, with adjustable fade-in/fade-out; supported audio decoding depends on the browser.
- Import timestamped SRT/VTT captions to display and export captions using their supplied timestamps. A local Whisper transcription workflow is documented in the audio editor; its model is downloaded on demand and performance depends on the device.
- Captions/subtitle export and scene timing tools. Without an imported SRT/VTT file, caption timing is estimated from scene duration and narration length; imported timed captions retain their supplied timestamps.
- Optional six-profile talking-avatar studio (modern man, modern woman, older man, hologram, anime man, anime woman), whose external 3D runtime is loaded only when the feature is used, with local portrait upload, size/position controls, mouth-position calibration and audio-level-reactive mouth movement. Portrait uploads remain in the current browser session. The current mouth animation is approximate, not phoneme-accurate AI lip-sync; anime profiles use a lightweight built-in illustration unless a custom image is uploaded.
- Video export selects a browser-supported MP4 recording format first when available, then falls back to WebM. The actual format depends on the browser/device; verify the downloaded file before publishing.
- The main editor can switch between vertical Shorts (720×1280) and horizontal YouTube (1280×720). YouTube mode includes a 1280×720 thumbnail export and an editable local publishing kit for a title, description, tags, and chapters. Review generated metadata before publishing; the app does not upload or publish to a YouTube channel.

## Real-person avatar studio (temporary free GPU option)

The real-person lip-sync studio uses a separate MuseTalk GPU worker; GitHub Pages cannot run CUDA inference itself. A Colab launcher notebook is included at [avatar-engine/Free_GPU_Colab_Launcher.ipynb](avatar-engine/Free_GPU_Colab_Launcher.ipynb). It can use a free GPU only when Google Colab grants one; access, runtime duration, and model-download success are not guaranteed. Keep the notebook session open while rendering. It creates a temporary Cloudflare URL and a random token for that session; never publish the token. Enter both in the [real avatar studio](https://arkanws513-spec.github.io/Zereos-AI-Shorts/real-avatar-studio.html). No paid inference API key is required, but this is a temporary session—not a permanent always-on service.

The notebook downloads large upstream model files. Run it only for media you own or have permission to use, and review upstream model/license notices before commercial use. The worker verifies that generated MP4s contain audio and video streams and have a duration close to the input narration.

## Run locally

Because the app uses browser modules and local assets, serve the repository through a local HTTP server rather than opening `index.html` as a `file://` URL.

With Python installed:

```bash
python -m http.server 8080
```

Then open http://localhost:8080.

The local TTS engine is built by GitHub Actions. To rebuild it, open **Actions → Build local Arabic TTS assets → Run workflow**. The workflow commits generated runtime assets to `main` when they change.

## Quality checks

A dependency-free static QA workflow runs on pushes and pull requests to `main`. It checks essential app metadata and controls, static HTML IDs, inline JavaScript syntax, the storage adapter's expected API, the local TTS assets/build workflow, the PWA manifest, and service-worker syntax.

You can run the same checks locally with Node.js 22 or newer:

```bash
node scripts/qa.mjs
```

A passing static check is not a substitute for testing audio generation and video export in a real browser and on a phone.

## Important storage note

Projects and media are stored locally in the current browser profile on the current device. They do **not** automatically sync across devices. Export project backups regularly before clearing browser data or changing browsers.

The app does not require a paid inference API key for its built-in local TTS workflow. The lightweight app shell can be available offline after the first visit, but voice generation still needs its model/runtime assets; those large files are intentionally not precached to avoid consuming phone storage. The first local voice generation may need an internet connection and the model can use substantial memory on older phones.

## Development principles

- Preserve the existing ZEREOS visual identity and evolve it incrementally.
- Prefer local/browser capabilities and open-source dependencies where practical.
- Do not make paid model APIs a requirement for core editing or export.
- Verify generated audio, export duration, subtitles, and mobile behavior before calling a release production-ready.


## جودة التصدير والانتقالات

- ملفات التصدير تتيح ثلاثة ملفات إعداد: خفيف (24 إطارًا/ثانية ومعدل بيانات أقل)، قياسي، ومرتفع الجودة. يظل اختيار MP4 أو WebM تابعًا لدعم المتصفح الفعلي.
- انتقالات المشاهد تشمل التلاشي الداكن، الومضة الضوئية، والقطع المباشر، وتُحفظ مع إعدادات المشروع.
- توقيت الكلمات في الترجمة المتحركة ما زال تقديريًا اعتمادًا على طول الكلمات وعلامات الترقيم؛ لا يُقدَّم على أنه محاذاة صوتية دقيقة. المحاذاة الحقيقية تحتاج إلى محرك تعرف/محاذاة صوتية مناسب واختبار ملفات فعلية.
- مكتبة الوسائط المحلية الحالية تعرض الاستخدام التقريبي للتخزين وتدعم تنزيل الملفات أو حذفها يدويًا؛ الملفات محفوظة على الجهاز وليست نسخة سحابية.


## تنسيق النصوص داخل القوالب

- الذهب الملكي وأعماق المحيط يعرضان سطرين في كل لقطة نصية، بينما السديم والمخطوطة يعرضان حتى ثلاثة أسطر؛ ويكمل النص في صفحات متتابعة داخل المشهد.
- السايبربانك يعرض نصوص جميع المشاهد معًا على شاشة واحدة ويحاول ملاءمتها لحجم الشاشة.
- تأثيرا الكتابة التدريجية والظهور كلمة بكلمة يعملان على الصفحة الحالية بدل إعادة تقسيم النص أثناء ظهوره.
- تمت إزالة قارئ أصوات النظام القديم؛ إنشاء الصوت المحلي ومكتبة التسجيلات واستيراد التعليق الصوتي تظل المسارات المعتمدة.

## إدارة مكتبة الوسائط

- يمكن البحث باسم الملف أو نوعه، والتصفية حسب الصور أو الفيديو أو الصوت، والترتيب بالأحدث أو الأقدم أو الحجم أو الاسم.
- تعرض المكتبة إجمالي أحجام الملفات، وتوضح الملفات المرتبطة بمشاريع محفوظة.
- زر الحذف الفردي يتوقف للملفات المشار إليها من مشروع محفوظ، لتجنب إفساد مشروع عند حذف أصل يعتمد عليه.
- أداة التنظيف تعرض عدد الملفات وحجمها قبل الحذف، ولا تزيل إلا الملفات التي لا تشير إليها المشاريع المحفوظة أو حالة المشروع الحالي. قد تشمل هذه الملفات عناصر رفعتها للمكتبة لاستخدامها لاحقًا، لذلك تظهر رسالة تأكيد قبل التنظيف.
- كل هذا التخزين محلي داخل متصفح الجهاز؛ مسح بيانات الموقع أو حذف بيانات المتصفح قد يزيل الملفات. لا توجد مزامنة سحابية مفعلة حاليًا.


## تسجيل الصوت الشخصي مباشرة

- يمكن تسجيل التعليق من الميكروفون داخل المتصفح بعد منح إذن الوصول، مع إظهار نصوص المشاهد الحالية أثناء القراءة.
- استمع إلى التسجيل قبل اعتماده، ثم يجهّز التطبيق الصوت للمعاينة والتصدير ويحفظ نسخة في مكتبة الأصوات المحلية عندما يكون التخزين متاحًا.
- يعتمد دعم التسجيل وترميز الصوت على المتصفح والجهاز؛ يتطلب الميكروفون عادةً HTTPS أو localhost. يجب تجربة التسجيل والتصدير فعليًا على الهاتف المستهدف قبل الاعتماد الإنتاجي.


## ZEREOS AI Music Studio

- The studio includes a real ACE-Step 1.5 generation connector for Arabic lyrics, style prompts, tempo, duration, and MP3 playback/download.
- Start a temporary GPU API session using [the free Colab launcher notebook](music-engine/ACE-Step-Free-GPU.ipynb). It checks for an available NVIDIA GPU, installs the open-source engine, allows the GitHub Pages origin, starts an API-key-protected server, and creates a temporary HTTPS tunnel. Free GPU access is not guaranteed; keep the Colab session running while generating.
- Paste the temporary URL and session token into the studio. The token is held in page memory only and is not saved in browser storage. Song prompts and lyrics are sent directly to the temporary engine session.
- ACE-Step 1.5 is MIT-licensed and its official musician guide lists Arabic among 50+ vocal languages. Arabic pronunciation and dialect quality still need listening tests; generation can fail or sound imperfect. The notebook is a launcher, not a guarantee of free compute or uninterrupted availability.
- The procedural browser arrangement and user audio import remain available as separate fallback tools; they are not AI singing.


- A separate Arabic RTL music workspace is available at [music-studio.html](https://arkanws513-spec.github.io/Zereos-AI-Shorts/music-studio.html).
- It includes lyric sections, Arabic style/maqam/tempo controls, a browser-local electronic arrangement sketcher, optional user-provided vocal/audio import, local mix rendering, and WAV export.
- Important limitation: the current arrangement engine is a procedural electronic sketch tool. It does **not** generate natural Arabic singing or a finished commercial-quality song. AI singing is not yet integrated; a candidate model must pass Arabic-language quality tests, model/weight license checks, and realistic hardware/runtime tests before being included.
- No paid inference API or third-party voice cloning is required by this workspace. Imported recordings remain in the browser session and are not uploaded.


## ZEREOS Quran

A separate Quran listening workspace is available at [quran-studio.html](https://arkanws513-spec.github.io/Zereos-AI-Shorts/quran-studio.html). It supports local audio files and user-supplied HTTPS audio URLs, with a permission confirmation before playback. It links to Quran.com for verified Quran text and recitation browsing. The browser's ordinary text-to-speech engine is intentionally not used for Quran recitation: no synthetic reciter is presented as accurate until a Quran-specific model, source text, tajweed review, and verse-by-verse audio validation are established. Recitation recordings remain subject to their own rights; do not redistribute or embed recordings without permission.


## Photo Slideshow Studio

- Standalone Arabic RTL editor at `photo-studio.html`, linked from the main navigation.
- Import up to 80 local photos, reorder them, add a local music track, and preview a 9:16, 16:9, or square slideshow.
- Controls include duration per photo, cross-fade / soft flash / cut transitions, contain or cover fit, gentle Ken Burns motion, optional title, and music level.
- Export uses the browser's MediaRecorder and canvas capture APIs, choosing MP4 only when the current browser supports it and otherwise falling back to WebM. Rendering is local; no paid API or upload is required.
- Save/open portable `.zereos-show` project backups that include the selected images, music, and settings.
- Browser codec support and available device memory determine maximum practical resolution and export duration; test the downloaded file before sharing.
