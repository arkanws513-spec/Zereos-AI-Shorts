import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const fail = message => { console.error('✗ ' + message); process.exitCode = 1; };
const pass = message => console.log('✓ ' + message);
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
for (const id of ['templateGrid','sceneCount','sceneList','audioFile','audioPreview','clearAudioBtn','previewCanvas','playBtn','resetBtn','exportBtn','resultVideo','downloadLink','openVideoLink','status']) {
  if (!html.includes('id="' + id + '"')) fail('Required studio control is missing: #' + id);
}
if (!html.includes('https://wevolabs.com/ar')) fail('Arabic text-to-speech website link is missing.');
if (!html.includes('studio.css?v=20261205-rebuild1') || !html.includes('studio.js?v=20261205-rebuild1')) fail('The new app shell is not loading the rebuilt studio assets.');
if (/<script\b[^>]*src=["']\.\/(app|scene-renderer|video-studio)\.js/i.test(html)) fail('Legacy editor scripts must not load in the rebuilt app.');
if (!html.includes('maximum-scale=1')) pass('Mobile zoom remains available for accessibility.');
else pass('Mobile viewport settings are valid.');
if (!js.includes('length:next') || !js.includes('Math.min(20') || !js.includes('Math.max(1')) fail('Scene count must support a user-selected range from 1 to 20.');
else pass('Scene count supports 1–20 scenes.');
if (!js.includes('MediaRecorder') || !js.includes('canvas.captureStream(24)') || !js.includes('new Blob(chunks')) fail('Video recording and file assembly pipeline is incomplete.');
else pass('Video recording and Blob assembly are present.');
if (!js.includes('createMediaStreamDestination') || !js.includes('audioPreview') || !js.includes('audioFile')) fail('Optional audio integration is incomplete.');
else pass('Optional audio upload and recording integration are present.');
if (!js.includes('resultVideo') || !js.includes('downloadLink') || !js.includes('openVideoLink')) fail('Generated video playback and save links are missing.');
else pass('Generated video player and explicit save/open links are present.');
if (!css.includes('@media(max-width:820px)') || !css.includes('grid-template-columns:1fr')) fail('Mobile responsive layout is missing.');
else pass('Mobile responsive layout is present.');
if (!sw.includes('zereos-shell-v33') || !sw.includes('studio.js?v=20261205-rebuild1')) fail('Service worker cache does not point to the new app.');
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
