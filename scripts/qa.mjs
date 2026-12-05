import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const fail = (message) => { console.error('✗ ' + message); process.exitCode = 1; };
const pass = (message) => console.log('✓ ' + message);

function readRequired(file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    fail('Missing required file: ' + file);
    return '';
  }
  return fs.readFileSync(full, 'utf8');
}

const html = readRequired('index.html');
const appScript = readRequired('app.js');
const audioWorkflows = readRequired('audio-workflows.js');
const projectLibrary = readRequired('project-library.js');
const sceneRenderer = readRequired('scene-renderer.js');
const appCss = readRequired('app.css');
const studioProCss = readRequired('studio-pro.css');
const youtubeStudio = readRequired('youtube-studio.js');
const youtubeStudioCss = readRequired('youtube-studio.css');
const sceneEditor = readRequired('scene-editor.js');
const sceneEditorCss = readRequired('scene-editor.css');
const workspaceUI = readRequired('workspace-ui.js');
const source = html + '\n' + sceneRenderer + '\n' + appScript + '\n' + audioWorkflows + '\n' + projectLibrary + '\n' + appCss + '\n' + studioProCss + '\n' + youtubeStudio + '\n' + youtubeStudioCss + '\n' + sceneEditor + '\n' + sceneEditorCss + '\n' + workspaceUI;
const appScriptPath = html.match(/<script\b[^>]*src=["']\.\/(app\.js(?:\?[^"']*)?)["']/i)?.[1];
const appShellPath = appScriptPath?.replace(/^\.\//, '');
const storage = readRequired('storage.js');
const ttsEngine = readRequired('tts-engine.js');
const realAvatar = readRequired('real-avatar-studio.js');
const avatarStudio = readRequired('avatar-studio.js');
const buildWorkflow = readRequired('.github/workflows/build-tts.yml');
const manifest = readRequired('manifest.webmanifest');
const serviceWorker = readRequired('service-worker.js');
const videoStudioHtml = readRequired('video-studio.html');
const videoStudioJs = readRequired('video-studio.js');
const musicStudioHtml = readRequired('music-studio.html');
const musicStudioJs = readRequired('music-studio.js');
const musicStudioCss = readRequired('music-studio.css');
const musicEngineNotebook = readRequired('music-engine/ACE-Step-Free-GPU.ipynb');
const quranStudioHtml = readRequired('quran-studio.html');
const quranStudioJs = readRequired('quran-studio.js');
const quranStudioCss = readRequired('quran-studio.css');

if (html) {
  if (!/<html\b[^>]*lang=["']ar["']/i.test(html)) fail('index.html should declare Arabic language.');
  else pass('Arabic document language is declared.');

  if (!/<meta\s+name=["']viewport["']/i.test(html)) fail('Mobile viewport metadata is missing.');
  else pass('Mobile viewport metadata is present.');

  if (!/<script\b[^>]*src=["']\.\/storage\.js["']/i.test(html)) fail('index.html does not load ./storage.js.');
  else pass('Storage adapter is linked from the app shell.');
  if (!/<script\b[^>]*src=["']\.\/app\.js(?:\?[^"']*)?["']/i.test(html)) fail('index.html does not load ./app.js.');
  if (!/<link\b[^>]*href=["']\.\/app\.css(?:\?[^"']*)?["']/i.test(html)) fail('index.html does not load ./app.css.');
  else if (!process.exitCode) pass('Main app logic and styles are separated into version-controlled files.');

  const visibleMarkup = html.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  const ids = [...visibleMarkup.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const seen = new Set();
  const duplicates = new Set();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  if (duplicates.size) fail('Duplicate static HTML id(s): ' + [...duplicates].join(', '));
  else pass('No duplicate IDs in static HTML markup.');

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zereos-qa-'));
  let inlineCount = 0;
  try {
    const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
    let match;
    while ((match = scriptPattern.exec(html))) {
      const attrs = match[1] || '';
      const source = match[2] || '';
      if (/\bsrc\s*=/.test(attrs) || !source.trim()) continue;
      const isModule = /\btype\s*=\s*["']module["']/i.test(attrs);
      const file = path.join(tempDir, `inline-${inlineCount++}.${isModule ? 'mjs' : 'js'}`);
      fs.writeFileSync(file, source, 'utf8');
      const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
      if (result.status !== 0) {
        fail(`Inline ${isModule ? 'module' : 'script'} syntax check failed for script #${inlineCount}:\n${result.stderr || result.stdout}`);
      }
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
  if (inlineCount && !process.exitCode) pass(`JavaScript syntax validated for ${inlineCount} inline script(s).`);
  const syntaxFiles = [
    'storage.js', 'scene-renderer.js', 'app.js', 'audio-workflows.js',
    'project-library.js', 'tts-engine.js', 'real-avatar-studio.js', 'youtube-studio.js', 'scene-editor.js',
    'avatar-studio.js', 'video-studio.js', 'music-studio.js',
    'quran-studio.js', 'photo-studio.js', 'studio-pro.js', 'service-worker.js'
  ];
  const syntaxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zereos-js-check-'));
  try {
    for (const relativePath of syntaxFiles) {
      const absolutePath = path.join(root, relativePath);
      if (!fs.existsSync(absolutePath)) {
        fail('JavaScript source file is missing: ' + relativePath);
        continue;
      }
      const checkPath = path.join(syntaxDir, relativePath.replace(/[\\/]/g, '_') + '.mjs');
      fs.copyFileSync(absolutePath, checkPath);
      const result = spawnSync(process.execPath, ['--check', checkPath], { encoding: 'utf8' });
      if (result.status !== 0) fail('JavaScript syntax check failed for ' + relativePath + ': ' + (result.stderr || result.stdout));
      else pass('JavaScript syntax is valid: ' + relativePath);
    }
  } finally {
    fs.rmSync(syntaxDir, { recursive: true, force: true });
  }
}

if (videoStudioHtml && videoStudioJs) {
  for (const id of ['vsVideoFile','vsAudioFile','vsVideo','vsNarration','vsExportBtn','vsStatus','vsProgressBar']) {
    if (!videoStudioHtml.includes('id="' + id + '"') && !videoStudioHtml.includes("id='" + id + "'")) fail('Video Studio is missing required control: ' + id);
  }
  if (!videoStudioHtml.includes('src="./video-studio.js"')) fail('Video Studio page does not load its controller.');
  if (!videoStudioJs.includes('await waitForVideoMetadata()')) fail('Video export must wait for valid video metadata before recording.');
  if (!videoStudioJs.includes('video.onended=null;') || !videoStudioJs.includes('video.currentTime>=duration-.2')) fail('Video export must clear preview end handlers and detect the actual end of playback without relying only on the ended event.');
  if (!videoStudioJs.includes('function inferMediaType(file,kind)') || !videoStudioJs.includes('new Blob([file],{type})') || !videoStudioJs.includes('if(!file.size)')) fail('Phone media import must normalize generic Android MIME types while rejecting empty files.');
  if (!videoStudioJs.includes('async function waitForVideoFrame()') || !videoStudioJs.includes("mediaError(video,videoInput.files?.[0],'video')")) fail('Video import must verify a decodable first frame and report media error details.');
  if (!videoStudioJs.includes('if(!narrationSource){narrationSource=audioContext.createMediaElementSource(audio)')) fail('Narration MediaElementSource must be created once and reused after audio removal.');
  if (videoStudioJs.includes('narrationSource=null;narrationGain=null')) fail('Clearing narration must not discard the reusable MediaElementSource node.');
  if (!videoStudioJs.includes('توقف تشغيل الفيديو قبل نهايته')) fail('Video export must have a bounded wait and a useful playback-stall error.');
  if (!videoStudioJs.includes('beginStreamDownload(mime)') || videoStudioJs.includes('new Blob(chunks')) fail('Video export must stream chunks directly to the download instead of buffering the complete movie in RAM.');
  if (!serviceWorker.includes('ZEREOS_STREAM_START') || !serviceWorker.includes('new ReadableStream') || !serviceWorker.includes('event.waitUntil(keepAlive)')) fail('Service worker streaming download endpoint is incomplete.');
  if (!serviceWorker.includes('zereosStreams.delete(streamMatch[1])') || !serviceWorker.includes('entry.requested = true') || !serviceWorker.includes('event.respondWith(new Response(entry.stream')) fail('The service worker must hand the registered stream to the fetch response and keep its message event alive.');
  for (const safeguard of ['const maxEdge=mobile?720:1280,fps=mobile?20:24;', 'canvas.captureStream(fps)', 'videoBitsPerSecond:quality', "navigator.wakeLock?.request('screen')", 'await wakeLock?.release()']) {
    if (!videoStudioJs.includes(safeguard)) fail('Mobile video export safeguard is missing: ' + safeguard);
  }
  if (!process.exitCode) pass('Video Studio controls, metadata guard, reusable audio graph and export timeout are covered.');
}

if (storage) {
  for (const token of ['indexedDB.open', 'listProjects', 'saveProject', 'saveMedia', 'getMedia', 'estimate']) {
    if (!storage.includes(token)) fail('Storage adapter is missing expected capability: ' + token);
  }
  if (!process.exitCode) pass('Local project/media storage API contract checks passed.');
}

if (buildWorkflow) {
  for (const token of ['Oddadmix/nabra-tts', '16b5281ce61993df3526740990cf845a3f3036f4', 'vendor/nabra-tts.bundle.js', 'ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
    if (!buildWorkflow.includes(token)) fail('Local Arabic TTS workflow is missing expected build step: ' + token);
  }
  if (!process.exitCode) pass('Local Arabic TTS build workflow contract checks passed.');
}

if (ttsEngine && realAvatar && avatarStudio && html) {
  if (!serviceWorker.includes("new URL('tts-engine.js?v=1', BASE_URL).href") || serviceWorker.includes("new URL('tts-engine.js', BASE_URL).href")) fail('The versioned local TTS module URL must exactly match the service-worker cache entry.');
  if (!html.includes("import('./tts-engine.js?v=1')") || !realAvatar.includes('import("./tts-engine.js?v=1")')) {
    fail('The main editor and real-avatar studio must use the shared local TTS loader.');
  }
  if (html.includes("import('./vendor/nabra-tts.bundle.js") || realAvatar.includes('vendor/nabra-tts.bundle.js')) {
    fail('Duplicate direct TTS runtime loading found outside tts-engine.js.');
  }
  for (const token of ["dtype: 'fp16'", "wasmPaths: new URL('./vendor/ort/'", 'enginePromise']) {
    if (!ttsEngine.includes(token)) fail('Shared TTS loader is missing expected runtime configuration: ' + token);
  }
  if (!html.includes('href="#mainContent"') || !html.includes('id="mainContent"') || !html.includes('class="nav-group"') || !html.includes("searchWrap.className='nav-search'")) {
    fail('The main workspace must include a skip link and compact grouped navigation.');
  }
  const navMarkup = html.match(/<aside class="tool-nav"[\s\S]*?<\/aside>/i)?.[0] || '';
  const primaryNav = navMarkup.replace(/<details class="nav-group">[\s\S]*?<\/details>/gi, '');
  if (!navMarkup || (primaryNav.match(/class="nav-item/g) || []).length > 1) fail('Only the main content action should remain outside the collapsible tool groups.');
  if (!studioProCss.includes('.app-layout > #editorWorkspace { grid-row: 2; }') || !studioProCss.includes('.app-layout > .preview { grid-row: 3; }')) fail('Mobile layout should show editing controls before the tall video preview.');
  if (html.includes('id="saveFromPageBtn"') || html.includes('id="saveProjectBtn"') || !html.includes("id='workspaceQuickSave'")) {
    fail('Project saving should use one canonical visible save action.');
  }
  if (!avatarStudio.includes("import('https://esm.sh/@met4citizen/talkinghead@1.8.0?bundle')") ||
      avatarStudio.includes("import { TalkingHead } from") ||
      !avatarStudio.includes('await loadTalkingHead()')) {
    fail('The optional 3D avatar dependency should load lazily only when the avatar feature is used.');
  }
  if (!process.exitCode) pass('Shared TTS runtime, lazy avatar dependency, grouped navigation, skip link and single-save UX checks passed.');
}

if (manifest) {
  try {
    const data = JSON.parse(manifest);
    if (data.name !== 'ZEREOS AI Shorts' || data.display !== 'standalone' || data.dir !== 'rtl') {
      fail('Web app manifest is missing the expected app name, standalone display or RTL direction.');
    } else if (!process.exitCode) pass('Installable web app manifest is valid.');
  } catch (error) {
    fail('Web app manifest is not valid JSON: ' + error.message);
  }
}

if (serviceWorker) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, 'service-worker.js')], { encoding: 'utf8' });
  if (result.status !== 0) fail('Service worker JavaScript syntax check failed: ' + (result.stderr || result.stdout));
  else if (!process.exitCode) pass('Offline app-shell service worker syntax is valid.');
  if (!fs.existsSync(path.join(root, 'assets/zereos-icon.svg'))) fail('PWA icon is missing.');
  if (!html.includes('rel="manifest"') || !html.includes("serviceWorker.register('./service-worker.js'")) {
    fail('index.html must link the app manifest and register the service worker.');
  }
}

if (html) {
  const requiredIds = [
    'appCover', 'startAppBtn', 'videoCanvas', 'playBtn', 'resetBtn',
    'exportBtn', 'narrationFile', 'neuralTtsStatus', 'generateNeuralTtsBtn',
    'fillTtsFromScenesBtn', 'voiceLibraryList', 'mediaList', 'projectsPanel',
    'exportSrtBtn', 'exportWordSrtBtn', 'exportWordVttBtn',
    'liveVoiceRecorder', 'liveRecordingPrompt', 'recordVoiceBtn', 'stopVoiceRecordingBtn',
    'useVoiceRecordingBtn', 'liveVoicePreview', 'liveVoiceStatus',
    'audioTimelineEditor', 'narrationWaveform', 'narrationSeek', 'narrationTrimStart',
    'narrationTrimEnd', 'playNarrationSelectionBtn', 'resetNarrationTrimBtn',
    'musicFile', 'musicFadeIn', 'musicFadeOut', 'musicFileStatus',
    'subtitleTimingFile', 'subtitleTimingStatus', 'useTimedSubtitles', 'clearTimedSubtitlesBtn',
    'avatarPage', 'avatarEnabled', 'avatarImageFile', 'avatarScale', 'avatarPositionY',
    'avatarMouthX', 'avatarMouthY', 'avatarMouthIntensity', 'avatarApplyBtn', 'avatarResetBtn'
  ];
  for (const id of requiredIds) {
    if (!source.includes('id="' + id + '"') && !source.includes("id='" + id + "'")) {
      fail('Essential UI element is missing: #' + id);
    }
  }
  if (!process.exitCode) pass('Essential editor, voice, media and export controls are present.');
  for (const token of ['navigator.mediaDevices?.getUserMedia', 'new MediaRecorder(microphoneStream', 'ac.decodeAudioData(await blob.arrayBuffer())', 'voiceCategory:\'human\'', 'narrationBuffer=recordedVoiceBuffer', 'const activeProjectId=await window.ZereosStorage.local.activeProjectId()']) {
    if (!source.includes(token)) fail('Direct microphone recording workflow is incomplete: missing ' + token);
  }
  if (!process.exitCode) pass('Direct microphone recording, decoding and video narration handoff are covered.');
  if (!appScript.includes('window.ZereosApplyNarrationBlob=async function(blob,mediaId,filename)') ||
      !appScript.includes('narrationBuffer=decoded') ||
      !appScript.includes('importedNarrationMediaId=mediaId||null') ||
      !html.includes('await window.ZereosApplyNarrationBlob(blob,saved.id,saved.name)')) {
    fail('Locally generated neural narration must be attached to the active video project after it is saved.');
  }
  if (!process.exitCode) pass('Generated neural narration is automatically attached to the video export workflow.');
  for (const token of ['window.ZereosSetVideoFormat', 'outputFormat', 'youtubeTitle', 'youtubeDescription', 'youtubeTags', 'youtubeChapters']) {
    if (!source.includes(token)) fail('YouTube production workflow is incomplete: missing ' + token);
  }
  if (!sceneRenderer.includes('let W=canvas.width,H=canvas.height') || !sceneRenderer.includes('width=youtube?1280:720,height=youtube?720:1280')) {
    fail('The renderer must switch its backing canvas between Shorts and 1280×720 YouTube output.');
  }
  if (!youtubeStudio.includes('function makeChapters(') || !youtubeStudio.includes('item.end-item.start<10000') || !youtubeStudio.includes('zereos-youtube-publish-kit-')) {
    fail('YouTube chapters and publishing-kit download safeguards are incomplete.');
  }
  if (!serviceWorker.includes("new URL('youtube-studio.js?v=20261123-youtube', BASE_URL).href") || !serviceWorker.includes("new URL('youtube-studio.css', BASE_URL).href")) {
    fail('The YouTube studio controls and styles must be available from the offline app shell.');
  }
  if (!process.exitCode) pass('YouTube landscape export, thumbnail, editable publishing kit and chapter constraints are covered.');

  if (!html.includes('id="sceneEditorList"') || !html.includes('src="./scene-editor.js?v=20261204-four-scenes-fix"')) fail('Dynamic scene editor is missing from the app shell.');
  for (const feature of ['window.ZereosSetSceneTexts=setSceneTexts', 'data-scene-remove', 'data-scene-up', 'data-scene-down', 'length>=40']) {
    if (!sceneEditor.includes(feature)) fail('Dynamic scene editing is missing: ' + feature);
  }
  if (!sceneRenderer.includes("querySelectorAll('[data-scene-text]')")) fail('Renderer does not read a variable number of scenes.');
  if (!projectLibrary.includes('sceneTexts:window.ZereosGetSceneTexts?.()') || !projectLibrary.includes('sceneDurations:window.ZereosGetSceneDurations?.()') || !projectLibrary.includes('window.ZereosSetSceneDurations?.(Array.isArray(p.sceneDurations)?p.sceneDurations:[])') || !projectLibrary.includes('window.ZereosSetSceneTexts?.(Array.isArray(p.sceneTexts)?p.sceneTexts:texts())')) fail('Project save/restore does not preserve the scene list.');
  if (!serviceWorker.includes("new URL('scene-editor.js?v=20261204-four-scenes-fix', BASE_URL).href") || !serviceWorker.includes("new URL('scene-editor.css', BASE_URL).href")) fail('Scene editor assets are missing from the offline app shell.');
  if (!sceneEditor.includes('while(scenes.length<1)') || !sceneEditor.includes('sceneCountSelect') || !sceneEditor.includes('remove.disabled=scenes.length<=1')) fail('Scene count must be user-selectable down to one scene.');
  if (!sceneEditor.includes("const initial=[$('scriptTitle'),$('scriptBody1'),$('scriptBody2'),$('scriptCta')];")) fail('The four starter scenes must all be preserved when no saved draft exists.');
  if (!appScript.includes("Number($('sceneCountSelect')?.value)||1") || !appScript.includes('Math.min(timeline.length-1')) fail('Bulk distribution and scene preview must honor the selected scene count.');
  if (!html.includes('src="./workspace-ui.js?v=20261202-window2"') || !workspaceUI.includes('servicesMenuToggle') || !workspaceUI.includes('service-window-close') || !serviceWorker.includes("new URL('workspace-ui.js?v=20261202-window2', BASE_URL).href")) fail('Compact service launcher and offline window UI are missing.');
  if (!html.includes('id="sceneInputGrid"') || !html.includes('id="sceneQuickPreviewList"') || !sceneRenderer.includes('data-scene-input-card') || !sceneRenderer.includes('sceneImageCount') || !appScript.includes("button.dataset.previewScene")) fail('Scene image cards, preview controls and timeline must follow the selected scene count.');
  if (!html.includes('src="./scene-renderer.js?v=20261202-sceneimage1"') || !serviceWorker.includes("new URL('scene-renderer.js?v=20261202-sceneimage1', BASE_URL).href") || !serviceWorker.includes("new URL('app.js?v=20261205-original-video-pipeline', BASE_URL).href")) fail('The updated dynamic scene and workspace assets must be available offline.');
  if (!sceneEditor.includes('data-scene-duration') || !sceneEditor.includes('zereos-scene-durations-v1') || !sceneRenderer.includes('durations.join')) fail('Per-scene duration controls must persist and drive the rendered timeline.');
  if (!sceneEditor.includes('data-scene-toggle') || !sceneEditor.includes("classList.toggle('is-collapsed')") || !sceneEditor.includes("addEventListener('focusin'") || !sceneEditor.includes('aria-expanded')) fail('Scene cards must support accessible collapse/expand and auto-expand when editing.');
  if (!sceneEditor.includes('data-scene-text') || !sceneEditorCss.includes('.scene-editor-card.is-collapsed>[data-scene-text]')) fail('Collapsed scene cards must hide every scene text input type, including the legacy final-scene input.');
  if (!sceneRenderer.includes('scene-card-media-shortcut') || !sceneRenderer.includes('zereos-open-scene-media') || !sceneEditor.includes('data-open-scene-image') || !sceneEditorCss.includes('.scene-card-media-shortcut img')) fail('Scene cards must show their assigned image and offer a direct image replace/add shortcut.');
  if (!html.includes('scene-editor.js?v=20261204-four-scenes-fix') || !serviceWorker.includes("new URL('scene-editor.js?v=20261204-four-scenes-fix', BASE_URL).href") || !serviceWorker.includes("zereos-shell-v32")) fail('The mobile scene-card update must refresh in the offline app shell.');
  if (!process.exitCode) pass('Variable scene editor, per-scene timing, dynamic image cards, preview controls, project persistence and offline assets are covered.');

  if (!source.includes('function wordTimings(') || !source.includes('function exportWordSubtitles(') || !source.includes('lineTimingWeight(')) fail('Estimated word timing and word-level subtitle export are missing.');
  for (const feature of [
    'function drawNarrationWaveform()',
    'function updateNarrationEditor()',
    'function connectNarrationEditor()',
    'effectiveNarrationDuration()',
    'narrationSource.start(0,trimStart,effectiveNarrationDuration())',
    'musicBufferSource=ac.createBufferSource()',
    'musicGain.gain.linearRampToValueAtTime(0,ac.currentTime+duration/1000)',
    'function parseTimedSubtitleText(',
    'function connectTimedSubtitles()',
    'activeTimedCue=timedSubtitlesEnabled?timedSubtitleCues.find(',
    'timedSubtitleCues.map(cue=>({line:cue.text'
]) {
    if (!source.includes(feature)) fail('Audio editing/export workflow is incomplete: missing ' + feature);
  }
  if (!process.exitCode) pass('Waveform, trim range, preview seek, local music file and fade controls are wired.');
  const parserStart = appScript.indexOf('function parseTimedSubtitleText(');
  const parserEnd = appScript.indexOf('function connectTimedSubtitles()', parserStart);
  if (parserStart < 0 || parserEnd < 0) {
    fail('Timestamped subtitle parser could not be isolated for behavior tests.');
  } else {
    try {
      const parserSource = appScript.slice(parserStart, parserEnd);
      const parseTimedSubtitleText = new Function(parserSource + '; return parseTimedSubtitleText;')();
      const srtCues = parseTimedSubtitleText('1\n00:00:01,000 --> 00:00:02,500\nمرحبا بالعالم');
      const vttCues = parseTimedSubtitleText('WEBVTT\n\n00:00:03.000 --> 00:00:04.200\nSecond caption');
      if (srtCues.length !== 1 || srtCues[0].start !== 1000 || srtCues[0].end !== 2500 || srtCues[0].text !== 'مرحبا بالعالم') {
        fail('SRT timestamp parsing regression: unexpected parsed cue.');
      } else if (vttCues.length !== 1 || vttCues[0].start !== 3000 || vttCues[0].end !== 4200 || vttCues[0].text !== 'Second caption') {
        fail('VTT timestamp parsing regression: unexpected parsed cue.');
      } else if (!process.exitCode) pass('SRT and VTT timestamp parsing behavior tests passed.');
    } catch (error) {
      fail('Timestamped subtitle parser behavior test crashed: ' + error.message);
    }
  }

  if (!process.exitCode) pass('Estimated word timing and SRT/VTT word-level export are present.');
  for (const feature of ['function drawAvatar(elapsed)', 'function avatarAmplitude(elapsed)', 'function connectAvatarStudio()', "data-avatar-preset=\"animeWoman\"", "data-avatar-preset=\"hologram\""]) {
    if (!source.includes(feature)) fail('Talking-avatar studio is incomplete: missing ' + feature);
  }
  if (!process.exitCode) pass('Six-profile talking-avatar controls and renderer are present.');

  const drawTextStart = sceneRenderer.indexOf('function drawTextBlock(');
  const drawTextEnd = sceneRenderer.indexOf('let importedSceneImage=', drawTextStart);
  const drawTextSource = drawTextStart >= 0 && drawTextEnd > drawTextStart ? sceneRenderer.slice(drawTextStart, drawTextEnd) : '';
  const templateRoute = drawTextSource.indexOf("if(isImageTemplate(activeTemplate)&&frame!=='none'&&frame!=='elegantFrame')");
  const animationMutation = drawTextSource.indexOf("if(anim==='wordByWord'");
  if (!source.includes('function selectTemplateCaptionPage(') || !source.includes('selectTemplateCaptionPage(pages,progress,anim)')) {
    fail('Template-specific caption pagination and page-local text animation are missing.');
  } else if (templateRoute < 0 || animationMutation < 0 || templateRoute > animationMutation) {
    fail('Template captions must paginate the complete scene text before applying page-local text animation.');
  } else if (!process.exitCode) pass('Template pagination preserves full text and animates each caption page independently.');
  if (!html.includes('<option value="elegantFrame">برواز أنيق</option>') || !html.includes('<option value="none">بدون إطار</option>') || !html.includes('كتابة تدريجية على الصفحة')) fail('The editor must offer typed-on-page text with elegant-frame and no-frame choices.');
  if (!drawTextSource.includes("frame!=='none'&&frame!=='elegantFrame'") || !drawTextSource.includes("else if(frame==='ornate'||frame==='elegantFrame')") || !drawTextSource.includes("else if(frame!=='none')")) fail('Text frame selection must apply consistently across image and standard templates.');
  if (!process.exitCode) pass('Typed-on-page text, elegant frame and transparent no-frame rendering are covered.');
  if (source.includes('function fitTemplateLines(')) fail('Unused fitTemplateLines helper should be removed to avoid duplicate layout paths.');

  if (/speechSynthesis|SpeechSynthesisUtterance|deviceVoicePanel|readSceneBtn|readAllBtn|stopVoiceBtn/.test(source)) {
    fail('Obsolete device-voice playback UI or handlers must not return; use the generated/local audio library instead.');
  } else if (!process.exitCode) pass('Obsolete device-voice playback and its unused handlers are removed.');

  const exportGuidance = html.includes('صيغة MP4') && html.includes('يستخدم WebM');
  if (!exportGuidance) fail('Export guidance should explain that MP4 is attempted when supported and WebM is the fallback.');
  const mp4Candidate = source.indexOf("'video/mp4;codecs=avc1.42E01E,mp4a.40.2'");
  const webmFallback = source.indexOf("'video/webm;codecs=vp9,opus'");
  if (mp4Candidate < 0 || webmFallback < 0 || mp4Candidate > webmFallback) {
    fail('Exporter should try supported MP4 candidates before WebM fallback candidates.');
  }
  if (!videoStudioJs.includes("const filename='zereos-gameplay-'+Date.now()+'.'+(mime.toLowerCase().includes('mp4')?'mp4':'webm')")) {
    fail('Export file extension should match the recorder MIME type.');
  }

  for (const feature of [
    'id="templatesPage"',
    'id="sceneStudioPage"',
    'id="textAnimation"',
    'id="graphicFrame"',
    'id="glowIntensity"',
    'id="sceneTransition"',
    'id="exportProfile"',
    'id="sceneTimelineStrip"',
    'id="mediaSearch"',
    'id="mediaTypeFilter"',
    'id="mediaSort"',
    'id="cleanMediaBtn"',
    'async function refreshMedia()',
    'const references=new Map()',
    'del.disabled=linked.length>0',
    'التنظيف الجماعي يحذف فقط الملفات التي لا يشير إليها أي مشروع',
    'function exportThumbnail()',
    'sceneImageMediaIds:{...sceneImageMediaIds}',
    'textAnimation:$(',
    'graphicFrame:$(',
    "sceneTransition:$(",
    "exportProfile:$(",
    'function exportProfileSettings()',
    'function updateTimelineUI(',
    "playSingleScene(button.dataset.timelineScene)",
    "function findQuietBoundary(",
    "function drawTemplateComposition(",
    '.template-card[data-template="nebula"] .template-swatch:after',
    '.template-card[data-template="cyber"] .template-swatch:after',
    '.template-card[data-template="ember"] .template-swatch:after',
    '.template-card[data-template="ocean"] .template-swatch:after',
    '.template-card[data-template="crystal"] .template-swatch:after',
    'data-template="zereosIvory"',
    'data-template="zereosNoir"',
    'function drawZereosTemplateBackground(id)',
    "activeTemplate==='zereosIvory'",
    "activeTemplate==='zereosNoir'",
    "assets/template-zereos-ivory.svg",
    "assets/template-zereos-noir.svg",
    "assets/template-zereos-royal.svg",
    "assets/template-zereos-nebula.svg",
    "assets/template-zereos-cyber.svg",
    "assets/template-zereos-ember.svg",
    "assets/template-zereos-ocean.svg",
    "assets/template-zereos-emerald.svg",
    "assets/template-zereos-manuscript.svg",
    "assets/template-zereos-minimal.svg",
    "assets/template-zereos-aurora.svg",
    "assets/template-zereos-crystal.svg",
    "function isImageTemplate(id)",
    "activeTemplate==='nebula'",
    "activeTemplate==='cyber'",
    "activeTemplate==='ocean'",
    "activeTemplate==='aurora'",
    "drawTemplateComposition(safeElapsed,scene,sceneElapsed,sceneLen)",
    "cachedTimelineKey",
    "const snapped=findQuietBoundary(cursor,total,channel,narrationBuffer.sampleRate,trimStart*1000)",
    "يحاول محاذاة حدودها مع فترات الهدوء في الصوت محليًا",
    "canvas.captureStream(profileSettings.fps)",
    "transition==='flash'",
    'Object.values(record.sceneImageMediaIds||{})',
    "window.addEventListener('zereos-template-change',scheduleAutoSave)"
  ]) {
    if (!source.includes(feature)) fail('Cinematic studio regression: missing expected feature or persistence hook: ' + feature);
  }
  if (!/const CACHE_NAME = 'zereos-shell-v[0-9]+'/.test(serviceWorker) ||
      !serviceWorker.includes("new URL('avatar-studio.js', BASE_URL).href") ||
      !appShellPath || !serviceWorker.includes("new URL('" + appShellPath + "', BASE_URL).href") ||
      !serviceWorker.includes("new URL('audio-workflows.js', BASE_URL).href") ||
      !serviceWorker.includes("new URL('project-library.js', BASE_URL).href") ||
      !serviceWorker.includes("new URL('app.css?v=20261202-window2', BASE_URL).href") ||
      !serviceWorker.includes("fetch(request, { cache: 'no-cache' })")) {
    fail('Service worker must refresh app-shell assets from the network before using cached copies.');
  }
  if (!process.exitCode) pass('Cinematic controls, scene-media persistence and app-shell update behavior are covered.');

  for (const asset of [
    'vendor/nabra-tts.bundle.js',
    'vendor/ort/ort-wasm-simd-threaded.jsep.mjs',
    'vendor/ort/ort-wasm-simd-threaded.jsep.wasm'
  ]) {
    const assetPath = path.join(root, asset);
    if (!fs.existsSync(assetPath)) fail('Required local TTS asset is missing: ' + asset);
    else if (fs.statSync(assetPath).size === 0) fail('Required local TTS asset is empty: ' + asset);
  }
  if (!process.exitCode) pass('Local TTS runtime assets are present and export-format messaging is consistent.');
}

if (musicStudioHtml && musicStudioJs && musicStudioCss) {
  for (const id of ['songTitle','musicStyle','musicTempo','musicMaqam','musicKey','musicLength','buildTrackBtn','playTrackBtn','vocalFile','exportWavBtn','songVerse','songChorus']) {
    if (!musicStudioHtml.includes('id="' + id + '"')) fail('Music Studio is missing required control: #' + id);
  }
  if (!musicStudioHtml.includes('src="./music-studio.js"')) fail('Music Studio page does not load its controller.');
  for (const feature of ['function scheduleArrangement(', 'async function buildMix()', 'function wavBlob(', 'createBufferSource()', 'decodeAudioData', 'audio/wav']) {
    if (!musicStudioJs.includes(feature)) fail('Music Studio audio workflow is incomplete: missing ' + feature);
  }
  if (!musicStudioHtml.includes('محرك غناء بالذكاء الاصطناعي')) fail('Music Studio must clearly disclose that the current synthesizer is not an AI singing engine.');
  if (!musicStudioCss.includes('@media(max-width:850px)')) fail('Music Studio mobile layout rules are missing.');
  if (!serviceWorker.includes("new URL('music-studio.html', BASE_URL).href")) fail('Music Studio page is not included in the offline app shell.');
  if (!process.exitCode) pass('Music Studio page, mobile layout, local arrangement rendering and WAV export checks passed.');
}



if (quranStudioHtml && quranStudioJs && quranStudioCss) {
  for (const id of ['quranAudioFile','quranAudioUrl','quranAudioPlayer','quranPermission','quranAudioLoadBtn','quranAudioStatus','quranAiStatus']) {
    if (!quranStudioHtml.includes('id="' + id + '"')) fail('Quran Studio is missing required control: #' + id);
  }
  if (!quranStudioHtml.includes('src="./quran-studio.js"')) fail('Quran Studio page does not load its controller.');
  for (const feature of ['new URL(raw)', 'URL.createObjectURL', 'player.load()', 'permission.checked']) {
    if (!quranStudioJs.includes(feature)) fail('Quran Studio audio workflow is incomplete: missing ' + feature);
  }
  if (!quranStudioHtml.includes('محرك تحويل النص العادي') || !quranStudioHtml.includes('quran.com')) {
    fail('Quran Studio must disclose the recitation-accuracy safeguard and link to the verified Quran reader.');
  }
  if (!/const CACHE_NAME = 'zereos-shell-v\d+'/.test(serviceWorker) || !serviceWorker.includes("new URL('quran-studio.html', BASE_URL).href") || !serviceWorker.includes("new URL('quran-studio.js', BASE_URL).href")) {
    fail('Quran Studio must be included in the refreshed offline app shell.');
  }
  if (!process.exitCode) pass('Quran Studio audio import, permission gate, mobile layout and accuracy safeguards are covered.');
}

  const shareStart = appScript.indexOf('async function shareVideoFile()');
  const shareEnd = appScript.indexOf('function prepareVideoDownload(', shareStart);
  const shareSource = shareStart >= 0 && shareEnd > shareStart ? appScript.slice(shareStart, shareEnd) : '';
  if (!shareSource.includes("saveVideoToDevice();return 'download'") || !shareSource.includes("return 'cancelled'")) {
    fail('Video sharing must fall back to direct download when native sharing is unavailable or denied.');
  }
  const saveStart = appScript.indexOf('function saveVideoToDevice()');
  const saveEnd = appScript.indexOf('async function shareVideoFile()', saveStart);
  const saveSource = saveStart >= 0 && saveEnd > saveStart ? appScript.slice(saveStart, saveEnd) : '';
  if (!saveSource.includes('link.download=activeVideoFilename') || !saveSource.includes('link.click()') || saveSource.includes('await window.showSaveFilePicker')) {
    fail('Phone video saving must use a synchronous native download fallback without a delayed permission prompt.');
  }


/* Cross-page integrity: every local page asset must exist, and literal DOM IDs
   referenced by each standalone controller must be present in its HTML page. */
const standalonePairs = [
  ['video-studio.html', 'video-studio.js'],
  ['photo-studio.html', 'photo-studio.js'],
  ['music-studio.html', 'music-studio.js'],
  ['quran-studio.html', 'quran-studio.js'],
  ['real-avatar-studio.html', 'real-avatar-studio.js']
];
for (const [pagePath, scriptPath] of standalonePairs) {
  const markup = readRequired(pagePath);
  const controller = readRequired(scriptPath);
  const ids = [...markup.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const idSet = new Set(ids);
  const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicateIds.length) fail(pagePath + ' contains duplicate IDs: ' + duplicateIds.join(', '));
  const referencedIds = [...new Set([...controller.matchAll(/(?:\$\(|getElementById\()\s*['"]([^'"]+)['"]\s*\)/g)].map(match => match[1]))];
  const missingIds = referencedIds.filter(id => !idSet.has(id));
  if (missingIds.length) fail(scriptPath + ' references missing HTML IDs in ' + pagePath + ': ' + missingIds.join(', '));
}
for (const pagePath of ['index.html', 'video-studio.html', 'photo-studio.html', 'music-studio.html', 'quran-studio.html', 'real-avatar-studio.html']) {
  const markup = readRequired(pagePath);
  for (const match of markup.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    const raw = match[1];
    if (/^(?:https?:|data:|#|mailto:|tel:|javascript:)/i.test(raw)) continue;
    const localPath = raw.split(/[?#]/)[0].replace(/^\.\//, '');
    if (localPath && !fs.existsSync(path.join(root, localPath))) fail(pagePath + ' references missing local asset: ' + raw);
  }
}
for (const match of serviceWorker.matchAll(/new URL\(['"]([^'"]+)['"], BASE_URL\)/g)) {
  const localPath = match[1].split(/[?#]/)[0];
  if (localPath && !fs.existsSync(path.join(root, localPath))) fail('Service worker precaches a missing asset: ' + match[1]);
}
if (!process.exitCode) pass('All standalone pages, controller IDs, local HTML assets and service-worker shell files are cross-checked.');

if (process.exitCode) {
  console.error('ZEREOS QA failed.');
} else {
  console.log('ZEREOS QA passed.');
}
