(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');
  const defaultSceneMs = 4000;
  const sceneMinMs = 2000;
  const sceneMaxMs = 12000;
  const themes = [
    {id:'royal',name:'Ø§Ù„Ø°Ù‡Ø¨ Ø§Ù„Ù…Ù„ÙƒÙŠ',image:'generated-backgrounds/royal.png',a:'#100f10',b:'#4b351b',accent:'#e4bd70',text:'#fff3d5',panel:'#100e0ddd'},
    {id:'noir',name:'Ø§Ù„Ø£Ø³ÙˆØ¯ Ø§Ù„ÙØ§Ø®Ø±',image:'generated-backgrounds/noir.png',a:'#07090e',b:'#252b37',accent:'#c5d0df',text:'#f4f5f8',panel:'#090c13e8'},
    {id:'ivory',name:'Ø§Ù„Ø±Ø®Ø§Ù… Ø§Ù„Ø¹Ø§Ø¬ÙŠ',image:'generated-backgrounds/ivory.png',a:'#eee2ca',b:'#bda47b',accent:'#8d6b36',text:'#30251a',panel:'#fff9ebdf'},
    {id:'nebula',name:'Ø§Ù„Ø³Ø¯ÙŠÙ… Ø§Ù„ÙƒÙˆÙ†ÙŠ',image:'generated-backgrounds/nebula.png',a:'#100d25',b:'#49336b',accent:'#d2b8ff',text:'#fbf4ff',panel:'#100d22dd'},
    {id:'cyber',name:'Ø§Ù„Ù…Ø³ØªÙ‚Ø¨Ù„ Ø§Ù„Ù…Ø¶ÙŠØ¡',image:'generated-backgrounds/cyber.png',a:'#061a27',b:'#07506a',accent:'#63e6ff',text:'#effcff',panel:'#061722e8'},
    {id:'ember',name:'Ø§Ù„Ø¬Ù…Ø± Ø§Ù„Ø³ÙŠÙ†Ù…Ø§Ø¦ÙŠ',image:'generated-backgrounds/ember.png',a:'#1b0b08',b:'#71351e',accent:'#ffb16e',text:'#fff2e8',panel:'#1c0c08e8'},
    {id:'ocean',name:'Ø£Ø¹Ù…Ø§Ù‚ Ø§Ù„Ù…Ø­ÙŠØ·',image:'generated-backgrounds/ocean.png',a:'#061421',b:'#12506b',accent:'#80d9f2',text:'#effbff',panel:'#071a27e8'},
    {id:'emerald',name:'Ø§Ù„Ø²Ù…Ø±Ø¯ Ø§Ù„ÙØ§Ø®Ø±',image:'generated-backgrounds/emerald.png',a:'#071a15',b:'#14533e',accent:'#a8e2b8',text:'#f1fff4',panel:'#071b15e8'},
    {id:'manuscript',name:'Ø§Ù„Ù…Ø®Ø·ÙˆØ·Ø© Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©',image:'generated-backgrounds/manuscript.png',a:'#e4d2ae',b:'#aa8757',accent:'#78542d',text:'#342313',panel:'#f7e9cddd'},
    {id:'minimal',name:'Ø§Ù„Ø¨Ø³Ø§Ø·Ø© Ø§Ù„Ø£Ù†ÙŠÙ‚Ø©',image:'generated-backgrounds/minimal.png',a:'#111722',b:'#333f50',accent:'#d9e0e9',text:'#f5f7fa',panel:'#111722e8'},
    {id:'aurora',name:'Ø§Ù„Ø´ÙÙ‚ Ø§Ù„Ù‚Ø·Ø¨ÙŠ',image:'generated-backgrounds/aurora.png',a:'#071927',b:'#1c5960',accent:'#a6f2d9',text:'#effffb',panel:'#071c25e8'},
    {id:'crystal',name:'Ø§Ù„ÙƒØ±ÙŠØ³ØªØ§Ù„ Ø§Ù„Ù…Ù„ÙƒÙŠ',image:'generated-backgrounds/crystal.png',a:'#111522',b:'#48516a',accent:'#d9e3ff',text:'#f8faff',panel:'#111522e8'}
  ];
  let selected = 'royal';
  let texts = ['','', ''];
  let sceneCount = 3;
  let sceneDurations = [defaultSceneMs, defaultSceneMs, defaultSceneMs];
  let textSize = 48;
  let currentMs = 0;
  let raf = 0;
  let playing = false;
  let exporting = false;
  let audioUrl = '';
  let resultUrl = '';
  let audioFile = null;
  let audioContext = null;
  let audioSource = null;
  let audioDestination = null;

  function status(message, bad) {
    $('status').textContent = message;
    $('status').style.borderColor = bad ? '#a95353' : '#263244';
  }
  function currentTheme() { return themes.find(t => t.id === selected) || themes[0]; }
  const themeImages = new Map();
  function getThemeImage(theme) {
    if (themeImages.has(theme.id)) return themeImages.get(theme.id);
    const image = new Image();
    image.onload = () => { if (selected === theme.id) drawAtTime(currentMs); };
    image.src = './assets/' + theme.image;
    themeImages.set(theme.id, image);
    return image;
  }
  function sceneTimeline() {
    let cursor = 0;
    return sceneDurations.slice(0, sceneCount).map(duration => {
      const start = cursor; cursor += duration;
      return {start, end:cursor, duration};
    });
  }
  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }
  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    paragraphs.forEach(paragraph => {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); return; }
      let line = '';
      words.forEach(word => {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width <= maxWidth || !line) line = test;
        else { lines.push(line); line = word; }
      });
      if (line) lines.push(line);
    });
    return lines;
  }
  function drawScene(index, localProgress) {
    const t = currentTheme();
    const w = canvas.width, h = canvas.height;
    const image = getThemeImage(t);
    if (image.complete && image.naturalWidth) {
      ctx.drawImage(image, 0, 0, w, h);
    } else {
      const fallback = ctx.createLinearGradient(0, 0, w, h);
      fallback.addColorStop(0, t.a); fallback.addColorStop(1, t.b);
      ctx.fillStyle = fallback; ctx.fillRect(0, 0, w, h);
    }

    // A soft, non-geometric vignette keeps the inscription readable without a text card.
    const vignette = ctx.createRadialGradient(w / 2, h * .57, 90, w / 2, h * .57, 650);
    vignette.addColorStop(0, selected === 'ivory' || selected === 'manuscript' ? 'rgba(255,248,231,.08)' : 'rgba(0,0,0,.04)');
    vignette.addColorStop(1, 'rgba(0,0,0,.24)');
    ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);

    const value = (texts[index] || '').trim();
    const display = value || 'Ø§ÙƒØªØ¨ Ù†Øµ Ù‡Ø°Ø§ Ø§Ù„Ù…Ø´Ù‡Ø¯ Ù…Ù† Ù„ÙˆØ­Ø© Ø§Ù„ØªØ­Ø±ÙŠØ±';
    const lightMaterial = selected === 'ivory' || selected === 'manuscript';
    const maxWidth = w - 100;
    // The slider is the actual font size. Long text is paginated inside its
    // scene instead of being silently shrunk to a tiny, unreadable size.
    const size = textSize;
    const lines = wrapLines(display, maxWidth, 'bold ' + size + 'px Tahoma, Arial');
    const lineHeight = Math.round(size * 1.32);
    const textAreaHeight = h * .66;
    const maxLines = Math.max(1, Math.floor(textAreaHeight / lineHeight));
    const pageCount = Math.max(1, Math.ceil(lines.length / maxLines));
    const pageIndex = Math.min(pageCount - 1, Math.floor(Math.max(0, Math.min(.999999, localProgress)) * pageCount));
    const pageLines = lines.slice(pageIndex * maxLines, (pageIndex + 1) * maxLines);
    const blockHeight = pageLines.length * lineHeight;
    let y = h * .55 - blockHeight / 2 + lineHeight / 2;
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + size + 'px Tahoma, Arial';
    ctx.globalAlpha = value ? .96 : .52;
    pageLines.forEach(line => {
      // Dark lower edge + fine upper highlight create a carved/embossed material effect.
      ctx.fillStyle = lightMaterial ? 'rgba(62,42,22,.76)' : 'rgba(0,0,0,.82)';
      ctx.fillText(line, w / 2 + 1.4, y + 2.2, maxWidth);
      ctx.fillStyle = lightMaterial ? 'rgba(255,248,229,.72)' : 'rgba(255,239,190,.42)';
      ctx.fillText(line, w / 2 - 1.1, y - 1.1, maxWidth);
      ctx.fillStyle = lightMaterial ? '#76532e' : t.accent;
      ctx.shadowColor = lightMaterial ? 'rgba(255,244,214,.22)' : 'rgba(0,0,0,.5)';
      ctx.shadowBlur = 1.5;
      ctx.fillText(line, w / 2, y, maxWidth);
      ctx.shadowBlur = 0;
      y += lineHeight;
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = .82;
    ctx.fillStyle = t.accent;
    ctx.font = 'bold 18px Tahoma, Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.fillText('Ø§Ù„Ù…Ø´Ù‡Ø¯ ' + (index + 1) + ' Ù…Ù† ' + sceneCount, w / 2, h - 142);
    ctx.globalAlpha = .55;
    ctx.fillRect(104, h - 104, w - 208, 2);
    ctx.globalAlpha = .9;
    ctx.fillRect(104, h - 104, (w - 208) * Math.max(0, Math.min(1, localProgress)), 2);

    // Permanent ZEREOS maker's seal: included in both preview and recorded frames.
    const sealX = w / 2, sealY = h - 62, sealR = 35;
    ctx.save();
    ctx.globalAlpha = .88;
    ctx.beginPath(); ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
    ctx.fillStyle = lightMaterial ? 'rgba(255,248,231,.72)' : 'rgba(5,8,14,.62)';
    ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = t.accent; ctx.stroke();
    ctx.beginPath(); ctx.arc(sealX, sealY, sealR - 5, 0, Math.PI * 2);
    ctx.lineWidth = .8; ctx.globalAlpha = .62; ctx.stroke();
    ctx.globalAlpha = .95; ctx.fillStyle = lightMaterial ? '#76532e' : t.accent;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.font = 'bold 16px Tahoma, Arial'; ctx.fillText('زيريوس', sealX, sealY - 3);
    ctx.direction = 'ltr'; ctx.font = 'bold 6px Arial, sans-serif';
    ctx.fillText('Z E R E O S', sealX, sealY + 15);
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }
  function drawAtTime(ms) {
    currentMs = Math.max(0, Number(ms) || 0);
    const timeline = sceneTimeline();
    let index = timeline.findIndex((item, i) => currentMs >= item.start && (currentMs < item.end || i === timeline.length - 1));
    if (index < 0) index = sceneCount - 1;
    const active = timeline[index] || {start:0, end:defaultSceneMs, duration:defaultSceneMs};
    const local = Math.max(0, Math.min(1, (currentMs - active.start) / active.duration));
    drawScene(index, local);
    const total = getDuration();
    $('progressFill').style.width = Math.min(100, currentMs / total * 100) + '%';
    $('timeLabel').textContent = 'Ø§Ù„Ù…Ø´Ù‡Ø¯ ' + (index + 1) + ' / ' + sceneCount + ' Â· ' + (active.duration / 1000).toFixed(1) + ' Ø«';
  }
  function getDuration() {
    const sceneDuration = sceneTimeline().reduce((sum, item) => sum + item.duration, 0);
    const audioDuration = audioFile && Number.isFinite($('audioPreview').duration) ? $('audioPreview').duration * 1000 : 0;
    return Math.max(sceneDuration, audioDuration);
  }
  function renderTemplateButtons() {
    $('templateGrid').innerHTML = themes.map(t =>
      '<button class="template-card" type="button" data-template="' + t.id + '" aria-pressed="' + (t.id === selected) + '">' +
      '<img loading="lazy" src="./assets/' + t.image + '" alt="">' +
      '<span>' + t.name + '</span></button>'
    ).join('');
  }
  function renderScenes() {
    $('sceneList').innerHTML = texts.map((value, i) => {
      const seconds = (sceneDurations[i] || defaultSceneMs) / 1000;
      return '<article class="scene-item"><div class="scene-head"><strong>Ø§Ù„Ù…Ø´Ù‡Ø¯ ' + (i + 1) + '</strong><small>Ø§Ù„Ù†Øµ ÙˆØ§Ù„Ù…Ø¯Ø© Ù…Ø³ØªÙ‚Ù„Ø§Ù†</small></div>' +
        '<textarea rows="3" maxlength="700" data-scene="' + i + '" placeholder="Ø§ÙƒØªØ¨ Ù†Øµ Ø§Ù„Ù…Ø´Ù‡Ø¯ ' + (i + 1) + ' Ù‡Ù†Ø§..."></textarea>' +
        '<div class="scene-duration-control"><label for="sceneDuration' + i + '">Ù…Ø¯Ø© Ø§Ù„Ù…Ø´Ù‡Ø¯</label>' +
        '<input id="sceneDuration' + i + '" type="range" min="' + (sceneMinMs / 1000) + '" max="' + (sceneMaxMs / 1000) + '" step="0.5" value="' + seconds + '" data-duration="' + i + '">' +
        '<output class="scene-duration-value" data-duration-label="' + i + '">' + seconds.toFixed(1) + ' Ø«</output></div></article>';
    }).join('');
    $('sceneList').querySelectorAll('textarea[data-scene]').forEach(input => {
      input.value = texts[Number(input.dataset.scene)] || '';
    });
    $('sceneCountLabel').textContent = sceneCount + ' Ù…Ø´Ø§Ù‡Ø¯ Â· ' + (getDuration() / 1000).toFixed(1) + ' Ø«Ø§Ù†ÙŠØ© Ø¥Ø¬Ù…Ø§Ù„ÙŠÙ‹Ø§';
    drawAtTime(currentMs);
  }
  function stopPreview() {
    playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    $('playBtn').textContent = 'â–¶ ØªØ´ØºÙŠÙ„ Ø§Ù„Ù…Ø¹Ø§ÙŠÙ†Ø©';
    if (audioFile) { $('audioPreview').pause(); }
  }
  function startPreview() {
    if (exporting) return;
    if (playing) { stopPreview(); return; }
    stopPreview();
    playing = true;
    $('playBtn').textContent = 'â…¡ Ø¥ÙŠÙ‚Ø§Ù Ø§Ù„Ù…Ø¹Ø§ÙŠÙ†Ø©';
    const start = performance.now();
    if (audioFile) {
      $('audioPreview').currentTime = 0;
      $('audioPreview').play().catch(() => status('ØªØ¹Ø°Ø± ØªØ´ØºÙŠÙ„ Ø§Ù„ØµÙˆØª ØªÙ„Ù‚Ø§Ø¦ÙŠÙ‹Ø§. Ø§Ø¶ØºØ· ØªØ´ØºÙŠÙ„ Ù…Ù† Ù…Ø´ØºÙ„ Ø§Ù„ØµÙˆØª Ø«Ù… Ø£Ø¹Ø¯ Ø§Ù„Ù…Ø¹Ø§ÙŠÙ†Ø©.', true));
    }
    const frame = now => {
      if (!playing) return;
      const elapsed = now - start;
      drawAtTime(elapsed);
      if (elapsed < getDuration()) raf = requestAnimationFrame(frame);
      else { stopPreview(); drawAtTime(0); }
    };
    raf = requestAnimationFrame(frame);
  }
  function setupAudioGraph() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Ù‡Ø°Ø§ Ø§Ù„Ù…ØªØµÙØ­ Ù„Ø§ ÙŠØ¯Ø¹Ù… Ø¯Ù…Ø¬ Ø§Ù„ØµÙˆØª Ù…Ø¹ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ.');
    if (!audioContext) {
      audioContext = new AC();
      audioSource = audioContext.createMediaElementSource($('audioPreview'));
      audioDestination = audioContext.createMediaStreamDestination();
      audioSource.connect(audioContext.destination);
      audioSource.connect(audioDestination);
    }
    return {context:audioContext, destination:audioDestination};
  }
  function makeRecorder(stream) {
    const candidates = ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
    for (const mime of candidates) {
      try {
        if (MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported(mime)) continue;
        return new MediaRecorder(stream, {mimeType:mime, videoBitsPerSecond:1800000, audioBitsPerSecond:128000});
      } catch (_) {}
    }
    return new MediaRecorder(stream, {videoBitsPerSecond:1800000, audioBitsPerSecond:128000});
  }
  async function exportVideo() {
    if (exporting) return;
    if (!window.MediaRecorder || !canvas.captureStream) {
      status('Ù…ØªØµÙØ­ Ø§Ù„Ù‡Ø§ØªÙ Ù„Ø§ ÙŠØ¯Ø¹Ù… ØªØ³Ø¬ÙŠÙ„ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ Ù…Ù† Ø§Ù„Ù‚Ø§Ù„Ø¨. Ø§ÙØªØ­ Ø§Ù„Ø±Ø§Ø¨Ø· ÙÙŠ Chrome Ù…Ø­Ø¯Ù‘Ø«.', true);
      return;
    }
    exporting = true;
    stopPreview();
    $('exportBtn').disabled = true;
    $('exportBtn').textContent = 'Ø¬Ø§Ø±Ù Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ...';
    $('resultPanel').hidden = true;
    status('ÙŠØªÙ… ØªØ¬Ù‡ÙŠØ² Ø§Ù„Ù…Ø´Ø§Ù‡Ø¯ ÙˆØªØ³Ø¬ÙŠÙ„ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ. Ø§ØªØ±Ùƒ Ø§Ù„ØµÙØ­Ø© Ù…ÙØªÙˆØ­Ø© Ø­ØªÙ‰ ÙŠÙƒØªÙ…Ù„ Ø§Ù„ØªØµØ¯ÙŠØ±.');
    let stream = null, canvasStream = null, recorder = null, audioGraph = null, frameId = 0;
    const chunks = [];
    try {
      drawAtTime(0);
      if (audioFile) {
        if ($('audioPreview').readyState < 2) {
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('Ù„Ù… ÙŠÙƒØªÙ…Ù„ ØªØ­Ù…ÙŠÙ„ Ù…Ù„Ù Ø§Ù„ØµÙˆØª.')), 12000);
            $('audioPreview').addEventListener('canplay', () => { clearTimeout(timer); resolve(); }, {once:true});
            $('audioPreview').addEventListener('error', () => { clearTimeout(timer); reject(new Error('ØªØ¹Ø°Ø± Ù‚Ø±Ø§Ø¡Ø© Ù…Ù„Ù Ø§Ù„ØµÙˆØª.')); }, {once:true});
          });
        }
        audioGraph = setupAudioGraph();
        await audioGraph.context.resume();
        if (audioGraph.context.state !== 'running') throw new Error('ØªØ¹Ø°Ø± ØªØ´ØºÙŠÙ„ Ø§Ù„ØµÙˆØª. Ø§Ø¶ØºØ· Ø²Ø± Ø§Ù„ØªØµØ¯ÙŠØ± Ù…Ø±Ø© Ø£Ø®Ø±Ù‰.');
      }
      canvasStream = canvas.captureStream(24);
      const tracks = canvasStream.getVideoTracks();
      if (!tracks.length) throw new Error('Ù„Ù… ÙŠØªÙ… Ø¥Ù†Ø´Ø§Ø¡ Ù…Ø³Ø§Ø± ÙÙŠØ¯ÙŠÙˆ Ù…Ù† Ø§Ù„Ù‚Ø§Ù„Ø¨.');
      if (audioGraph) {
        const audioTrack = audioGraph.destination.stream.getAudioTracks()[0];
        if (!audioTrack) throw new Error('ØªØ¹Ø°Ø± ØªØ¬Ù‡ÙŠØ² Ù…Ø³Ø§Ø± Ø§Ù„ØµÙˆØª.');
        stream = new MediaStream([...tracks, audioTrack]);
      } else stream = canvasStream;
      recorder = makeRecorder(stream);
      recorder.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
      let rejectRecording;
      const completed = new Promise((resolve, reject) => {
        rejectRecording = reject;
        recorder.onstop = resolve;
        recorder.onerror = event => reject(event.error || new Error('Ø­Ø¯Ø« Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ ØªØ³Ø¬ÙŠÙ„ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ.'));
      });
      recorder.start(1000);
      const start = performance.now();
      if (audioFile) {
        $('audioPreview').currentTime = 0;
        await $('audioPreview').play();
      }
      const duration = getDuration();
      const paint = now => {
        const elapsed = now - start;
        drawAtTime(elapsed);
        if (elapsed < duration) frameId = requestAnimationFrame(paint);
        else {
          frameId = 0;
          try { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
          catch (error) { rejectRecording(error); }
        }
      };
      frameId = requestAnimationFrame(paint);
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Ø§Ø³ØªØºØ±Ù‚ Ø§Ù„ØªØµØ¯ÙŠØ± ÙˆÙ‚ØªÙ‹Ø§ Ø£Ø·ÙˆÙ„ Ù…Ù† Ø§Ù„Ù…ØªÙˆÙ‚Ø¹. Ù‚Ù„Ù„ Ø¹Ø¯Ø¯ Ø§Ù„Ù…Ø´Ø§Ù‡Ø¯ Ø£Ùˆ Ø­Ø¬Ù… Ù…Ù„Ù Ø§Ù„ØµÙˆØª.')), Math.max(90000, duration + 45000)));
      await Promise.race([completed, timeout]);
      const mime = recorder.mimeType || (chunks[0] && chunks[0].type) || 'video/webm';
      const blob = new Blob(chunks, {type:mime});
      if (!blob.size || chunks.length === 0) throw new Error('Ù„Ù… ÙŠÙ†ØªØ¬ Ù…Ù„Ù ÙÙŠØ¯ÙŠÙˆ ØµØ§Ù„Ø­. Ø£Ø¹Ø¯ Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© ÙÙŠ Chrome.');
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(blob);
      $('resultVideo').src = resultUrl;
      $('downloadLink').href = resultUrl;
      $('downloadLink').download = 'ZEREOS-Shorts-' + new Date().toISOString().slice(0,10) + '.webm';
      $('openVideoLink').href = resultUrl;
      $('resultPanel').hidden = false;
      $('resultSize').textContent = 'Ø­Ø¬Ù… Ø§Ù„Ù…Ù„Ù: ' + (blob.size / 1024 / 1024).toFixed(2) + ' MB Â· WebM';
      status('Ø§ÙƒØªÙ…Ù„ Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ. Ø´ØºÙ‘Ù„Ù‡ Ù…Ù† Ø§Ù„Ù…Ø´ØºÙ„ØŒ Ø«Ù… Ø§Ø¶ØºØ· Â«Ø­ÙØ¸ Ø§Ù„ÙÙŠØ¯ÙŠÙˆÂ» Ù„ØªÙ†Ø²ÙŠÙ„Ù‡ Ø¹Ù„Ù‰ Ø§Ù„Ù‡Ø§ØªÙ.');
      $('resultPanel').scrollIntoView({behavior:'smooth', block:'nearest'});
    } catch (error) {
      console.error('ZEREOS export failed:', error);
      status('ØªØ¹Ø°Ø± Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ: ' + (error.message || String(error)), true);
    } finally {
      if (frameId) cancelAnimationFrame(frameId);
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (_) {} }
      if (canvasStream) canvasStream.getTracks().forEach(track => track.stop());
      if (audioFile) $('audioPreview').pause();
      exporting = false;
      $('exportBtn').disabled = false;
      $('exportBtn').textContent = 'â¬‡ Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ';
      drawAtTime(0);
    }
  }
  $('templateGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-template]');
    if (!button) return;
    selected = button.dataset.template;
    renderTemplateButtons();
    drawAtTime(0);
  });
  $('sceneCount').addEventListener('change', () => {
    const next = Math.max(1, Math.min(20, Number($('sceneCount').value) || 1));
    texts = Array.from({length:next}, (_, i) => texts[i] || '');
    sceneDurations = Array.from({length:next}, (_, i) => sceneDurations[i] || defaultSceneMs);
    sceneCount = next;
    currentMs = 0;
    renderScenes();
  });
  $('sceneList').addEventListener('input', event => {
    const textInput = event.target.closest('textarea[data-scene]');
    if (textInput) texts[Number(textInput.dataset.scene)] = textInput.value;
    const durationInput = event.target.closest('input[data-duration]');
    if (durationInput) {
      const index = Number(durationInput.dataset.duration);
      sceneDurations[index] = Math.max(sceneMinMs, Math.min(sceneMaxMs, Number(durationInput.value) * 1000));
      const label = $('sceneList').querySelector('[data-duration-label="' + index + '"]');
      if (label) label.textContent = (sceneDurations[index] / 1000).toFixed(1) + ' Ø«';
      $('sceneCountLabel').textContent = sceneCount + ' Ù…Ø´Ø§Ù‡Ø¯ Â· ' + (getDuration() / 1000).toFixed(1) + ' Ø«Ø§Ù†ÙŠØ© Ø¥Ø¬Ù…Ø§Ù„ÙŠÙ‹Ø§';
    }
    drawAtTime(currentMs);
  });
  const updateTextSize = value => {
    textSize = Math.max(28, Math.min(76, Number(value) || 48));
    $('textSizeValue').textContent = String(textSize);
    drawAtTime(currentMs);
  };
  $('textSize').addEventListener('input', event => updateTextSize(event.target.value));
  $('textSize').addEventListener('change', event => updateTextSize(event.target.value));
  $('audioFile').addEventListener('change', () => {
    const file = $('audioFile').files && $('audioFile').files[0];
    audioFile = file || null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = '';
    $('audioPreview').removeAttribute('src');
    $('audioPreview').hidden = true;
    if (!file) { $('audioInfo').textContent = 'Ù„Ù… ØªØªÙ… Ø¥Ø¶Ø§ÙØ© Ù…Ù„Ù ØµÙˆØªÙŠ.'; drawAtTime(0); return; }
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|aac|ogg|opus|webm)$/i.test(file.name)) {
      audioFile = null; $('audioFile').value = '';
      status('Ø§Ø®ØªØ± Ù…Ù„ÙÙ‹Ø§ ØµÙˆØªÙŠÙ‹Ø§ Ø¨ØµÙŠØºØ© MP3 Ø£Ùˆ WAV Ø£Ùˆ M4A Ø£Ùˆ OGG.', true); return;
    }
    audioUrl = URL.createObjectURL(file);
    $('audioPreview').src = audioUrl;
    $('audioPreview').hidden = false;
    $('audioPreview').load();
    $('audioInfo').textContent = file.name + ' Â· ' + (file.size / 1024 / 1024).toFixed(2) + ' MB';
    status('ØªÙ…Øª Ø¥Ø¶Ø§ÙØ© Ø§Ù„Ù…Ù„Ù Ø§Ù„ØµÙˆØªÙŠ. Ø³ÙŠÙØ¯Ù…Ø¬ Ù…Ø¹ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ Ø¹Ù†Ø¯ Ø§Ù„ØªØµØ¯ÙŠØ±.');
  });
  $('playBtn').addEventListener('click', startPreview);
  $('resetBtn').addEventListener('click', () => { stopPreview(); drawAtTime(0); });
  $('exportBtn').addEventListener('click', exportVideo);
  $('clearAudioBtn').addEventListener('click', () => {
    stopPreview(); audioFile = null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = ''; $('audioFile').value = ''; $('audioPreview').removeAttribute('src');
    $('audioPreview').hidden = true; $('audioInfo').textContent = 'Ù„Ù… ØªØªÙ… Ø¥Ø¶Ø§ÙØ© Ù…Ù„Ù ØµÙˆØªÙŠ.';
    status('ØªÙ… Ø­Ø°Ù Ø§Ù„Ù…Ù„Ù Ø§Ù„ØµÙˆØªÙŠ Ù…Ù† Ø§Ù„Ù…Ø´Ø±ÙˆØ¹.');
  });
  window.addEventListener('beforeunload', () => {
    stopPreview();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
  });
  renderTemplateButtons();
  renderScenes();
  drawAtTime(0);
  status('Ø§Ø¨Ø¯Ø£ Ø¨Ø§Ø®ØªÙŠØ§Ø± Ù‚Ø§Ù„Ø¨ØŒ Ø«Ù… Ø§ÙƒØªØ¨ Ù†Øµ ÙƒÙ„ Ù…Ø´Ù‡Ø¯. ÙŠÙ…ÙƒÙ†Ùƒ Ø¥Ø¶Ø§ÙØ© ØµÙˆØª Ø£Ùˆ Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ Ø¨Ø¯ÙˆÙ†Ù‡.');
})();
