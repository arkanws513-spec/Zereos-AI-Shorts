(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');
  const defaultSceneMs = 4000;
  const sceneMinMs = 2000;
  const sceneMaxMs = 12000;
  const themes = [
    {id:'royal',name:'الذهب الملكي',image:'generated-backgrounds/royal.png',a:'#100f10',b:'#4b351b',accent:'#e4bd70'},
    {id:'noir',name:'الأسود الفاخر',image:'generated-backgrounds/noir.png',a:'#07090e',b:'#252b37',accent:'#c5d0df'},
    {id:'ivory',name:'الرخام العاجي',image:'generated-backgrounds/ivory.png',a:'#eee2ca',b:'#bda47b',accent:'#8d6b36'},
    {id:'nebula',name:'السديم الكوني',image:'generated-backgrounds/nebula.png',a:'#100d25',b:'#49336b',accent:'#d2b8ff'},
    {id:'cyber',name:'المستقبل المضيء',image:'generated-backgrounds/cyber.png',a:'#061a27',b:'#07506a',accent:'#63e6ff'},
    {id:'ember',name:'الجمر السينمائي',image:'generated-backgrounds/ember.png',a:'#1b0b08',b:'#71351e',accent:'#ffb16e'},
    {id:'ocean',name:'أعماق المحيط',image:'generated-backgrounds/ocean.png',a:'#061421',b:'#12506b',accent:'#80d9f2'},
    {id:'emerald',name:'الزمرد الفاخر',image:'generated-backgrounds/emerald.png',a:'#071a15',b:'#14533e',accent:'#a8e2b8'},
    {id:'manuscript',name:'المخطوطة العربية',image:'generated-backgrounds/manuscript.png',a:'#e4d2ae',b:'#aa8757',accent:'#78542d'},
    {id:'minimal',name:'البساطة الأنيقة',image:'generated-backgrounds/minimal.png',a:'#111722',b:'#333f50',accent:'#d9e0e9'},
    {id:'aurora',name:'الشفق القطبي',image:'generated-backgrounds/aurora.png',a:'#071927',b:'#1c5960',accent:'#a6f2d9'},
    {id:'crystal',name:'الكريستال الملكي',image:'generated-backgrounds/crystal.png',a:'#111522',b:'#48516a',accent:'#d9e3ff'}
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
    const display = value || 'اكتب نص هذا المشهد من لوحة التحرير';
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
    ctx.fillText('المشهد ' + (index + 1) + ' من ' + sceneCount, w / 2, h - 142);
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
    ctx.font = 'bold 16px Tahoma, Arial'; ctx.fillText('\u0632\u064a\u0631\u064a\u0648\u0633', sealX, sealY - 3);
    ctx.direction = 'ltr'; ctx.font = 'bold 6px Arial, sans-serif';
    ctx.fillText('Z E R E O S', sealX, sealY + 15);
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
    $('timeLabel').textContent = 'المشهد ' + (index + 1) + ' / ' + sceneCount + ' · ' + (active.duration / 1000).toFixed(1) + ' ث';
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
      return '<article class="scene-item"><div class="scene-head"><strong>المشهد ' + (i + 1) + '</strong><small>النص والمدة مستقلان</small></div>' +
        '<textarea rows="3" maxlength="700" data-scene="' + i + '" placeholder="اكتب نص المشهد ' + (i + 1) + ' هنا..."></textarea>' +
        '<div class="scene-duration-control"><label for="sceneDuration' + i + '">مدة المشهد</label>' +
        '<input id="sceneDuration' + i + '" type="range" min="' + (sceneMinMs / 1000) + '" max="' + (sceneMaxMs / 1000) + '" step="0.5" value="' + seconds + '" data-duration="' + i + '">' +
        '<output class="scene-duration-value" data-duration-label="' + i + '">' + seconds.toFixed(1) + ' ث</output></div></article>';
    }).join('');
    $('sceneList').querySelectorAll('textarea[data-scene]').forEach(input => {
      input.value = texts[Number(input.dataset.scene)] || '';
    });
    $('sceneCountLabel').textContent = sceneCount + ' مشاهد · ' + (getDuration() / 1000).toFixed(1) + ' ثانية إجماليًا';
    drawAtTime(currentMs);
  }
  function stopPreview() {
    playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    $('playBtn').textContent = '▶ تشغيل المعاينة';
    if (audioFile) { $('audioPreview').pause(); }
  }
  function startPreview() {
    if (exporting) return;
    if (playing) { stopPreview(); return; }
    stopPreview();
    playing = true;
    $('playBtn').textContent = 'Ⅱ إيقاف المعاينة';
    const start = performance.now();
    if (audioFile) {
      $('audioPreview').currentTime = 0;
      $('audioPreview').play().catch(() => status('تعذر تشغيل الصوت تلقائيًا. اضغط تشغيل من مشغل الصوت ثم أعد المعاينة.', true));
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
    if (!AC) throw new Error('هذا المتصفح لا يدعم دمج الصوت مع الفيديو.');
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
    const emptyScene = texts.findIndex(value => !String(value || '').trim());
    if (emptyScene !== -1) {
      status('\u0627\u0643\u062a\u0628 \u0646\u0635 \u0627\u0644\u0645\u0634\u0647\u062f ' + (emptyScene + 1) + ' \u0642\u0628\u0644 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0641\u064a\u062f\u064a\u0648.', true);
      const field = $('sceneList').querySelector('textarea[data-scene="' + emptyScene + '"]');
      if (field) field.focus();
      return;
    }
    if (!window.MediaRecorder || !canvas.captureStream) {
      status('متصفح الهاتف لا يدعم تسجيل الفيديو من القالب. افتح الرابط في Chrome محدّث.', true);
      return;
    }
    exporting = true;
    stopPreview();
    $('exportBtn').disabled = true;
    $('exportBtn').textContent = 'جارٍ إنشاء الفيديو...';
    $('resultPanel').hidden = true;
    status('يتم تجهيز المشاهد وتسجيل الفيديو. اترك الصفحة مفتوحة حتى يكتمل التصدير.');
    let stream = null, canvasStream = null, recorder = null, audioGraph = null, exportTimer = 0, exportTimeout = 0;
    const chunks = [];
    try {
      drawAtTime(0);
      if (audioFile) {
        if ($('audioPreview').readyState < 2) {
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('لم يكتمل تحميل ملف الصوت.')), 12000);
            $('audioPreview').addEventListener('canplay', () => { clearTimeout(timer); resolve(); }, {once:true});
            $('audioPreview').addEventListener('error', () => { clearTimeout(timer); reject(new Error('تعذر قراءة ملف الصوت.')); }, {once:true});
          });
        }
        audioGraph = setupAudioGraph();
        await audioGraph.context.resume();
        if (audioGraph.context.state !== 'running') throw new Error('تعذر تشغيل الصوت. اضغط زر التصدير مرة أخرى.');
      }
      canvasStream = canvas.captureStream(24);
      const tracks = canvasStream.getVideoTracks();
      if (!tracks.length) throw new Error('لم يتم إنشاء مسار فيديو من القالب.');
      if (audioGraph) {
        const audioTrack = audioGraph.destination.stream.getAudioTracks()[0];
        if (!audioTrack) throw new Error('تعذر تجهيز مسار الصوت.');
        stream = new MediaStream([...tracks, audioTrack]);
      } else stream = canvasStream;
      recorder = makeRecorder(stream);
      recorder.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
      let rejectRecording;
      const completed = new Promise((resolve, reject) => {
        rejectRecording = reject;
        recorder.onstop = resolve;
        recorder.onerror = event => reject(event.error || new Error('حدث خطأ أثناء تسجيل الفيديو.'));
      });
      recorder.start(1000);
      const start = performance.now();
      if (audioFile) {
        $('audioPreview').currentTime = 0;
        await $('audioPreview').play();
      }
      const duration = getDuration();
      const paint = () => {
        const elapsed = performance.now() - start;
        drawAtTime(elapsed);
        if (elapsed >= duration) {
          if (exportTimer) clearInterval(exportTimer);
          exportTimer = 0;
          try { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
          catch (error) { rejectRecording(error); }
        }
      };
      // Do not tie export completion to requestAnimationFrame: browsers throttle
      // animation frames in background tabs, which can leave MediaRecorder hanging.
      paint();
      exportTimer = setInterval(paint, 1000 / 24);
      const timeout = new Promise((_, reject) => {
        exportTimeout = setTimeout(() => reject(new Error('\u0627\u0633\u062a\u063a\u0631\u0642 \u0627\u0644\u062a\u0635\u062f\u064a\u0631 \u0648\u0642\u062a\u064b\u0627 \u0623\u0637\u0648\u0644 \u0645\u0646 \u0627\u0644\u0645\u062a\u0648\u0642\u0639. \u0642\u0644\u0644 \u0639\u062f\u062f \u0627\u0644\u0645\u0634\u0627\u0647\u062f \u0623\u0648 \u062d\u062c\u0645 \u0645\u0644\u0641 \u0627\u0644\u0635\u0648\u062a.')), Math.max(90000, duration + 45000));
      });
      await Promise.race([completed, timeout]);
      const mime = recorder.mimeType || (chunks[0] && chunks[0].type) || 'video/webm';
      const blob = new Blob(chunks, {type:mime});
      if (!blob.size || chunks.length === 0) throw new Error('لم ينتج ملف فيديو صالح. أعد المحاولة في Chrome.');
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(blob);
      $('resultVideo').src = resultUrl;
      $('downloadLink').href = resultUrl;
      $('downloadLink').download = 'ZEREOS-Shorts-' + new Date().toISOString().slice(0,10) + '.webm';
      $('openVideoLink').href = resultUrl;
      $('resultPanel').hidden = false;
      $('resultSize').textContent = 'حجم الملف: ' + (blob.size / 1024 / 1024).toFixed(2) + ' MB · WebM';
      status('اكتمل إنشاء الفيديو. شغّله من المشغل، ثم اضغط «حفظ الفيديو» لتنزيله على الهاتف.');
      $('resultPanel').scrollIntoView({behavior:'smooth', block:'nearest'});
    } catch (error) {
      console.error('ZEREOS export failed:', error);
      status('تعذر إنشاء الفيديو: ' + (error.message || String(error)), true);
    } finally {
      if (exportTimeout) clearTimeout(exportTimeout);
      if (exportTimer) clearInterval(exportTimer);
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (_) {} }
      if (canvasStream) canvasStream.getTracks().forEach(track => track.stop());
      if (audioFile) $('audioPreview').pause();
      exporting = false;
      $('exportBtn').disabled = false;
      $('exportBtn').textContent = '⬇ إنشاء الفيديو';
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
    stopPreview();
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
      if (label) label.textContent = (sceneDurations[index] / 1000).toFixed(1) + ' ث';
      $('sceneCountLabel').textContent = sceneCount + ' مشاهد · ' + (getDuration() / 1000).toFixed(1) + ' ثانية إجماليًا';
    }
    drawAtTime(currentMs);
  });
  const updateTextSize = value => {
    textSize = Math.max(28, Math.min(76, Number(value) || 48));
    $('textSizeValue').textContent = String(textSize);
    drawAtTime(currentMs);
  };
  $('textSize').addEventListener('input', event => updateTextSize(event.target.value));
  $('audioFile').addEventListener('change', () => {
    stopPreview();
    const file = $('audioFile').files && $('audioFile').files[0];
    audioFile = file || null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = '';
    $('audioPreview').removeAttribute('src');
    $('audioPreview').hidden = true;
    $('audioInfo').textContent = 'لم تتم إضافة ملف صوتي.';
    if (!file) { $('audioInfo').textContent = 'لم تتم إضافة ملف صوتي.'; drawAtTime(0); return; }
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|aac|ogg|opus|webm)$/i.test(file.name)) {
      audioFile = null; $('audioFile').value = '';
      status('اختر ملفًا صوتيًا بصيغة MP3 أو WAV أو M4A أو OGG.', true); return;
    }
    audioUrl = URL.createObjectURL(file);
    $('audioPreview').src = audioUrl;
    $('audioPreview').hidden = false;
    $('audioPreview').load();
    $('audioInfo').textContent = file.name + ' · ' + (file.size / 1024 / 1024).toFixed(2) + ' MB';
    status('تمت إضافة الملف الصوتي. سيُدمج مع الفيديو عند التصدير.');
  });
  $('playBtn').addEventListener('click', startPreview);
  $('resetBtn').addEventListener('click', () => { stopPreview(); drawAtTime(0); });
  $('exportBtn').addEventListener('click', exportVideo);
  $('clearAudioBtn').addEventListener('click', () => {
    stopPreview(); audioFile = null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = ''; $('audioFile').value = ''; $('audioPreview').removeAttribute('src');
    $('audioPreview').hidden = true; $('audioInfo').textContent = 'لم تتم إضافة ملف صوتي.';
    status('تم حذف الملف الصوتي من المشروع.');
  });
  window.addEventListener('beforeunload', () => {
    stopPreview();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
  });
  renderTemplateButtons();
  renderScenes();
  drawAtTime(0);
  status('ابدأ باختيار قالب، ثم اكتب نص كل مشهد. يمكنك إضافة صوت أو إنشاء الفيديو بدونه.');
})();
