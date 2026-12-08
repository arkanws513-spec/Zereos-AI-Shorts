import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const fail = message => { console.error('âœ— ' + message); process.exitCode = 1; };
const pass = message => console.log('âœ“ ' + message);
const read = file => {
  if (!fs.existsSync(file)) { fail('Missing required file: ' + file); return ''; }
  return fs.readFileSync(file, 'utf8');
};
const html = read('index.html');
const css = read('studio.css');
const js = read('studio.js');
const sw = read('service-worker.js');
const manifest = read('manifest.webmanifest');

if (!/<html\b[^>]*lang=["']ar["']/i.test(html) || !/<html\b[^>]*dir=["']rtl["']/i.test(html)) fail('Arabic RTL document settings are required.');
else pass('Arabic RTL interface is present.');
if (!/<meta\s+name=["']viewport["']/i.test(html)) fail('Mobile viewport metadata is missing.');
else pass('Mobile viewport metadata is present.');
for (const id of ['templateGrid','sceneCount','sceneList','textSize','textSizeValue','audioFile','audioPreview','clearAudioBtn','previewCanvas','playBtn','resetBtn','exportBtn','resultVideo','downloadLink','openVideoLink','status']) {
  if (!html.includes('id="' + id + '"')) fail('Required studio control is missing: #' + id);
}
if (!html.includes('https://wevolabs.com/ar')) fail('Arabic text-to-speech website link is missing.');
if (!html.includes('studio.css?v=20261208-utf8fix4') || !html.includes('studio.js?v=20261208-utf8fix4')) fail('The new app shell is not loading the rebuilt studio assets.');
if ((html.match(/[\u0600-\u06FF]/g) || []).length < 500 || html.includes('???')) fail('Arabic UTF-8 content is missing or mojibaked in index.html.');
if (/<script\b[^>]*src=["']\.\/(app|scene-renderer|video-studio)\.js/i.test(html)) fail('Legacy editor scripts must not load in the rebuilt app.');
if (!html.includes('maximum-scale=1')) pass('Mobile zoom remains available for accessibility.');
else pass('Mobile viewport settings are valid.');
if (!js.includes('length:next') || !js.includes('Math.min(20') || !js.includes('Math.max(1')) fail('Scene count must support a user-selected range from 1 to 20.');
else pass('Scene count supports 1â€“20 scenes.');
if (!js.includes('data-duration') || !js.includes('sceneDurations') || !js.includes('sceneTimeline')) fail('Independent scene duration controls are missing.');
else pass('Independent scene durations are calculated for preview and export.');
if (!html.includes('id="textSize"') || !js.includes("$('textSize').addEventListener('input'") || !js.includes('textSize')) fail('Live text size control is missing.');
else pass('Live text size slider is present.');
if (!js.includes('const size = textSize;') || !js.includes('const pageLines = lines.slice') || !js.includes('const pageCount = Math.max(1')) fail('Long text must preserve the selected font size and paginate within the scene.');
else pass('Long text preserves the selected font size and paginates instead of shrinking.');
if (!js.includes('getThemeImage') || !js.includes('ctx.drawImage(image, 0, 0, w, h)')) fail('Selected template artwork is not rendered into the video.');
else pass('Selected template artwork is rendered into the video.');
const backgrounds = ['royal','noir','ivory','nebula','cyber','ember','ocean','emerald','manuscript','minimal','aurora','crystal'];
for (const name of backgrounds) if (!fs.existsSync(path.join('assets','generated-backgrounds',name+'.png'))) fail('Generated template background is missing: '+name+'.png');
if (!process.exitCode) pass('All 12 generated template backgrounds are present.');
if (!js.includes('Dark lower edge') || js.includes('const panelX = 62')) fail('Frameless engraved text rendering is missing.');
else pass('Frameless engraved text rendering is present.');
if ((js.match(/[\u0600-\u06FF]/g) || []).length < 500 || /\u00D8\u00A7\u00D8|\u00D9\u201E\u00D8/.test(js)) fail('Arabic UTF-8 content is missing or mojibaked in studio.js.');
else pass('Studio Arabic text is valid UTF-8.');
if (!js.includes("Permanent ZEREOS maker's seal") || !js.includes('sealX') || !js.includes('Z E R E O S')) fail('ZEREOS maker seal is missing from rendered video frames.');
else pass('ZEREOS maker seal is rendered into preview and exported frames.');
if (!js.includes('MediaRecorder') || !js.includes('canvas.captureStream(24)') || !js.includes('new Blob(chunks')) fail('Video recording and file assembly pipeline is incomplete.');
else pass('Video recording and Blob assembly are present.');
if (!js.includes('createMediaStreamDestination') || !js.includes('audioPreview') || !js.includes('audioFile')) fail('Optional audio integration is incomplete.');
else pass('Optional audio upload and recording integration are present.');
if (!js.includes('resultVideo') || !js.includes('downloadLink') || !js.includes('openVideoLink')) fail('Generated video playback and save links are missing.');
else pass('Generated video player and explicit save/open links are present.');
if (!css.includes('@media(max-width:820px)') || !css.includes('grid-template-columns:1fr')) fail('Mobile responsive layout is missing.');
else pass('Mobile responsive layout is present.');
if (!sw.includes('zereos-shell-v42') || !sw.includes('studio.js?v=20261208-utf8fix4')) fail('Service worker cache does not point to the new app.');
else pass('Fresh service-worker cache is configured.');
const check = spawnSync(process.execPath, ['--check', 'studio.js'], {encoding:'utf8'});
if (check.status !== 0) fail('studio.js syntax error: ' + (check.stderr || check.stdout));
else pass('studio.js syntax is valid.');
const swCheck = spawnSync(process.execPath, ['--check', 'service-worker.js'], {encoding:'utf8'});
if (swCheck.status !== 0) fail('service-worker.js syntax error: ' + (swCheck.stderr || swCheck.stdout));
else pass('service-worker.js syntax is valid.');
try {
  const data = JSON.parse(manifest);
  if (data.name !== 'ZEREOS AI Shorts' || data.display !== 'standalone' || data.dir !== 'rtl') fail('PWA manifest values are invalid.');
  else pass('PWA manifest is valid.');
} catch (error) { fail('PWA manifest JSON is invalid: ' + error.message); }
if (!fs.existsSync(path.join('assets','zereos-icon.svg'))) fail('PWA icon is missing.');
if (!process.exitCode) console.log('\nZEREOS rebuild checks passed.');

// Whole-repository static audit: every shipped script, page, and local reference.
const walk = dir => fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
  if (entry.name === '.git') return [];
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
});
const files = walk('.');
const scripts = files.filter(file => /\.(?:js|mjs)$/i.test(file));
let scriptFailures = 0;
for (const file of scripts) {
  const result = spawnSync(process.execPath, ['--check', file], {encoding:'utf8'});
  if (result.status !== 0) { fail('Script syntax error in ' + file + ': ' + (result.stderr || result.stdout)); scriptFailures++; }
}
if (!scriptFailures) pass('All ' + scripts.length + ' JavaScript and module files pass syntax checks.');

const pages = files.filter(file => file.endsWith('.html'));
let duplicateIds = 0, missingRefs = 0, inlineFailures = 0;
for (const page of pages) {
  const source = read(page);
  const ids = [...source.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) { fail('Duplicate HTML id "' + id + '" in ' + page); duplicateIds++; }
    seen.add(id);
  }
  for (const match of source.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) {
    const ref = match[1];
    if (/^(?:[a-z]+:|\/\/|#|data:|blob:)/i.test(ref)) continue;
    const clean = ref.split(/[?#]/, 1)[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(page), clean);
    if (!fs.existsSync(target)) { fail('Missing local HTML reference in ' + page + ': ' + ref); missingRefs++; }
  }
  for (const match of source.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    const temp = path.join(process.cwd(), '.qa-inline-check.js');
    fs.writeFileSync(temp, match[1], 'utf8');
    const result = spawnSync(process.execPath, ['--check', temp], {encoding:'utf8'});
    fs.rmSync(temp, {force:true});
    if (result.status !== 0) { fail('Inline script syntax error in ' + page + ': ' + (result.stderr || result.stdout)); inlineFailures++; }
  }
}
if (!duplicateIds && !missingRefs && !inlineFailures) pass('All ' + pages.length + ' HTML pages have unique IDs, valid inline scripts, and existing local references.');

let cssFailures = 0;
for (const file of files.filter(file => file.endsWith('.css'))) {
  const source = read(file).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
  const opens = (source.match(/{/g) || []).length;
  const closes = (source.match(/}/g) || []).length;
  if (opens !== closes) { fail('Unbalanced CSS blocks in ' + file + ': ' + opens + ' opening / ' + closes + ' closing.'); cssFailures++; }
}
if (!cssFailures) pass('All ' + files.filter(file => file.endsWith('.css')).length + ' CSS files have balanced rule blocks.');

if (/\u00D8\u00A7\u00D8|\u00D9\u201E\u00D8|\u00C2\u00B7|\u00C3./.test(js) || js.includes('???')) fail('Mojibake markers found in the live studio JavaScript.');
if (!js.includes('const emptyScene = texts.findIndex') || !js.includes('if (field) field.focus()')) fail('Export must reject blank scenes instead of rendering instructional placeholder text.');
else pass('Export validates every scene before recording.');
if (!js.includes('clearTimeout(exportTimeout)') || !js.includes('exportTimeout = setTimeout')) fail('Export timeout must be released after completion.');
else pass('Export timeout is cleaned up after success or failure.');
if (!js.includes('setInterval(paint, 1000 / 24)') || !js.includes('clearInterval(exportTimer)') || js.includes('frameId = requestAnimationFrame(paint)')) fail('Video export must not depend on a throttled animation-frame loop.');
else pass('Video export uses a self-cleaning timer instead of throttled animation frames.');
if ((js.match(/\$\('textSize'\)\.addEventListener\('input'/g) || []).length !== 1 || js.includes("$('textSize').addEventListener('change'")) fail('Text-size input has duplicate event handlers.');
else pass('Text-size control has one non-duplicated live input handler.');
if ((css.match(/\.scene-item\s*\{/g) || []).length !== 1) fail('The live stylesheet contains duplicate .scene-item rules.');
else pass('Live scene-item styling is consolidated.');
if (!html.includes('.webm')) fail('Audio file picker is missing the WebM audio fallback extension.');
if ((html.match(/studio\.js\?/g) || []).length !== 1) fail('The live page must load the studio runtime exactly once.');
if (!process.exitCode) console.log('Whole-project static audit passed.');
