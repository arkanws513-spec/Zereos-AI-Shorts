(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');
  const sceneMs = 3800;
  const themes = [
    {id:'royal',name:'الذهب الملكي',image:'template-zereos-royal.svg',a:'#100f10',b:'#4b351b',accent:'#e4bd70',text:'#fff3d5',panel:'#100e0ddd'},
    {id:'noir',name:'الأسود الفاخر',image:'template-zereos-noir.svg',a:'#07090e',b:'#252b37',accent:'#c5d0df',text:'#f4f5f8',panel:'#090c13e8'},
    {id:'ivory',name:'الرخام العاجي',image:'template-zereos-ivory.svg',a:'#eee2ca',b:'#bda47b',accent:'#8d6b36',text:'#30251a',panel:'#fff9ebdf'},
    {id:'nebula',name:'السديم الكوني',image:'template-zereos-nebula.svg',a:'#100d25',b:'#49336b',accent:'#d2b8ff',text:'#fbf4ff',panel:'#100d22dd'},
    {id:'cyber',name:'المستقبل المضيء',image:'template-zereos-cyber.svg',a:'#061a27',b:'#07506a',accent:'#63e6ff',text:'#effcff',panel:'#061722e8'},
    {id:'ember',name:'الجمر السينمائي',image:'template-zereos-ember.svg',a:'#1b0b08',b:'#71351e',accent:'#ffb16e',text:'#fff2e8',panel:'#1c0c08e8'},
    {id:'ocean',name:'أعماق المحيط',image:'template-zereos-ocean.svg',a:'#061421',b:'#12506b',accent:'#80d9f2',text:'#effbff',panel:'#071a27e8'},
    {id:'emerald',name:'الزمرد الفاخر',image:'template-zereos-emerald.svg',a:'#071a15',b:'#14533e',accent:'#a8e2b8',text:'#f1fff4',panel:'#071b15e8'},
    {id:'manuscript',name:'المخطوطة العربية',image:'template-zereos-manuscript.svg',a:'#e4d2ae',b:'#aa8757',accent:'#78542d',text:'#342313',panel:'#f7e9cddd'},
    {id:'minimal',name:'البساطة الأنيقة',image:'template-zereos-minimal.svg',a:'#111722',b:'#333f50',accent:'#d9e0e9',text:'#f5f7fa',panel:'#111722e8'},
    {id:'aurora',name:'الشفق القطبي',image:'template-zereos-aurora.svg',a:'#071927',b:'#1c5960',accent:'#a6f2d9',text:'#effffb',panel:'#071c25e8'},
    {id:'crystal',name:'الكريستال الملكي',image:'template-zereos-crystal.svg',a:'#111522',b:'#48516a',accent:'#d9e3ff',text:'#f8faff',panel:'#111522e8'}
  ];
  let selected = 'royal';
  let texts = ['','', ''];
  let sceneCount = 3;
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
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, t.a); g.addColorStop(1, t.b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .5, h * .34, 10, w * .5, h * .34, 610);
    glow.addColorStop(0, t.accent + '35'); glow.addColorStop(1, t.a + '00');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = .22;
    ctx.strokeStyle = t.accent; ctx.lineWidth = 2;
    if (selected === 'ivory' || selected === 'manuscript') {
      for (let y = 110; y < h; y += 52) { ctx.beginPath(); ctx.moveTo(45, y); ctx.lineTo(w - 45, y); ctx.stroke(); }
      for (let x = 70; x < w; x += 580) { ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, h - 90); ctx.stroke(); }
    } else if (selected === 'cyber') {
      for (let x = -h; x < w + h; x += 85) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke(); }
      ctx.strokeRect(38, 38, w - 76, h - 76);
    } else if (selected === 'crystal') {
      for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(w / 2, 100 + k * 15); ctx.lineTo(80 + k * 22, 330 + k * 55); ctx.lineTo(w - 80 - k * 22, 330 + k * 55); ctx.closePath(); ctx.stroke(); }
    } else {
      for (let r = 140; r < 700; r += 105) { ctx.beginPath(); ctx.arc(w / 2, h * .37, r, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = t.accent; ctx.globalAlpha = .85; ctx.lineWidth = 3;
    roundRect(ctx, 34, 34, w - 68, h - 68, 24); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
    ctx.fillStyle = t.accent; ctx.font = 'bold 25px Arial'; ctx.fillText('Z E R E O S', w / 2, 122);
    ctx.fillStyle = t.text; ctx.font = 'bold 20px Tahoma, Arial'; ctx.direction = 'rtl';
    ctx.fillText('استوديو صناعة الفيديو', w / 2, 170);
    const panelX = 62, panelY = 370, panelW = w - 124, panelH = 490;
    roundRect(ctx, panelX, panelY, panelW, panelH, 30);
    ctx.fillStyle = t.panel; ctx.fill();
    ctx.strokeStyle = t.accent; ctx.globalAlpha = .9; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = t.accent; ctx.fillRect(w / 2 - 48, panelY + 34, 96, 4);
    const value = (texts[index] || '').trim();
    const display = value || 'اكتب نص هذا المشهد من لوحة التحرير';
    let fontSize = 48, lines = wrapLines(display, panelW - 74, 'bold ' + fontSize + 'px Tahoma, Arial');
    while (lines.length > 8 && fontSize > 30) {
      fontSize -= 2;
      lines = wrapLines(display, panelW - 74, 'bold ' + fontSize + 'px Tahoma, Arial');
    }
    const lineHeight = Math.min(76, fontSize * 1.55);
    const blockHeight = lines.length * lineHeight;
    let y = panelY + panelH / 2 - blockHeight / 2 + lineHeight / 2;
    ctx.font = 'bold ' + fontSize + 'px Tahoma, Arial';
    ctx.fillStyle = value ? t.text : t.text + '99';
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    lines.forEach(line => { ctx.fillText(line, w / 2, y, panelW - 70); y += lineHeight; });
    ctx.fillStyle = t.accent; ctx.font = 'bold 19px Tahoma, Arial';
    ctx.fillText('✦', w / 2, panelY + panelH - 38);
    ctx.fillStyle = t.text; ctx.globalAlpha = .85; ctx.font = '20px Tahoma, Arial';
    ctx.fillText('المشهد ' + (index + 1) + ' من ' + sceneCount, w / 2, h - 150);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff33'; roundRect(ctx, 100, h - 104, w - 200, 5, 3); ctx.fill();
    ctx.fillStyle = t.accent; roundRect(ctx, 100, h - 104, (w - 200) * Math.max(0, Math.min(1, localProgress)), 5, 3); ctx.fill();
    ctx.fillStyle = t.accent; ctx.font = '15px Arial'; ctx.direction = 'ltr'; ctx.fillText('ZEREOS AI SHORTS', w / 2, h - 67);
  }
  function drawAtTime(ms) {
    const index = Math.min(sceneCount - 1, Math.floor(ms / sceneMs));
    const local = (ms % sceneMs) / sceneMs;
    drawScene(index, local);
    const total = getDuration();
    $('progressFill').style.width = Math.min(100, ms / total * 100) + '%';
    $('timeLabel').textContent = 'المشهد ' + (index + 1) + ' / ' + sceneCount;
  }
  function getDuration() {
    const sceneDuration = sceneCount * sceneMs;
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
    $('sceneList').innerHTML = texts.map((value, i) =>
      '<article class="scene-item"><div class="scene-head"><strong>المشهد ' + (i + 1) + '</strong><small>النص الذي سيظهر داخل القالب</small></div>' +
      '<textarea rows="3" maxlength="700" data-scene="' + i + '" placeholder="اكتب نص المشهد ' + (i + 1) + ' هنا..."></textarea></article>'
    ).join('');
    $('sceneList').querySelectorAll('textarea').forEach(input => {
      input.value = texts[Number(input.dataset.scene)] || '';
      input.addEventListener('input', () => {
        texts[Number(input.dataset.scene)] = input.value;
        drawAtTime(0);
      });
    });
    $('sceneCountLabel').textContent = sceneCount + ' مشهد';
    drawAtTime(0);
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
    let stream = null, canvasStream = null, recorder = null, audioGraph = null, frameId = 0;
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
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('استغرق التصدير وقتًا أطول من المتوقع. قلل عدد المشاهد أو حجم ملف الصوت.')), Math.max(90000, duration + 45000)));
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
      if (frameId) cancelAnimationFrame(frameId);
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
    const next = Math.max(1, Math.min(20, Number($('sceneCount').value) || 1));
    texts = Array.from({length:next}, (_, i) => texts[i] || '');
    sceneCount = next;
    renderScenes();
  });
  $('sceneList').addEventListener('input', event => {
    const input = event.target.closest('[data-scene]');
    if (!input) return;
    texts[Number(input.dataset.scene)] = input.value;
    drawAtTime(0);
  });
  $('audioFile').addEventListener('change', () => {
    const file = $('audioFile').files && $('audioFile').files[0];
    audioFile = file || null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = '';
    $('audioPreview').removeAttribute('src');
    $('audioPreview').hidden = true;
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