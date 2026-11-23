(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const link=document.createElement('link');link.rel='stylesheet';link.href='./youtube-studio.css';document.head.appendChild(link);

 const panel=document.querySelector('.preview'),header=panel?.querySelector('.panelhead'),canvasWrap=panel?.querySelector('.canvas-wrap');
 if(!panel||!header||!canvasWrap||typeof window.ZereosSetVideoFormat!=='function')return;
 const title=header.querySelector('span:first-child'),clock=$('clock');
 const label=document.createElement('label');label.className='youtube-format-control';label.htmlFor='outputFormat';label.textContent='صيغة الفيديو';
 const selector=document.createElement('select');selector.id='outputFormat';selector.setAttribute('aria-label','صيغة الفيديو');
 selector.innerHTML='<option value="shorts">Shorts · رأسي 9:16</option><option value="youtube">YouTube · أفقي 16:9</option>';
 label.appendChild(selector);header.insertBefore(label,clock||null);

 const card=document.createElement('section');card.className='tool-card youtube-publish-kit hidden';card.id='youtubePublishKit';
 card.innerHTML='<div class="youtube-kit-head"><div><span class="eyebrow">YOUTUBE PUBLISH KIT</span><h4>حزمة تجهيز فيديو YouTube</h4></div><span class="youtube-kit-mark">YT</span></div><p class="note">جهّز العنوان والوصف والعلامات والفصول من نص المشاهد، ثم راجعها وعدّلها قبل النشر. هذه اقتراحات تحريرية محلية وليست ضمانًا للظهور أو الوصول.</p><div class="field"><label for="youtubeTitle">عنوان الفيديو · حتى 100 حرف</label><input id="youtubeTitle" type="text" maxlength="100" placeholder="اكتب عنوانًا واضحًا وجذابًا"></div><div class="field"><label for="youtubeDescription">الوصف</label><textarea id="youtubeDescription" rows="7" maxlength="5000" placeholder="اكتب وصف الفيديو ومصادره وروابطه"></textarea><div class="filehint" id="youtubeDescriptionCount">0 / 5000</div></div><div class="field"><label for="youtubeTags">العلامات · افصل بينها بفاصلة</label><input id="youtubeTags" type="text" maxlength="500" placeholder="موضوع الفيديو، كلمات يبحث عنها جمهورك"></div><div class="field"><label for="youtubeChapters">الفصول</label><textarea id="youtubeChapters" rows="5" placeholder="أنشئ الفصول من توقيت المشاهد، ثم راجع الأسماء والأوقات"></textarea><div class="filehint">يتطلب YouTube ثلاثة فصول على الأقل، ويجب أن يبدأ أول فصل عند 00:00 وتستمر الفصول 10 ثوانٍ أو أكثر.</div></div><div class="tool-actions"><button class="btn primary" id="youtubeBuildPackageBtn" type="button">✦ تجهيز مسودة النشر من المشاهد</button><button class="btn" id="youtubeMakeChaptersBtn" type="button">◷ إنشاء الفصول</button></div><div class="tool-actions"><button class="btn" id="youtubeCopyPackageBtn" type="button">نسخ حزمة النشر</button><button class="btn" id="youtubeDownloadPackageBtn" type="button">تنزيل ملف النشر TXT</button></div><p class="filehint" id="youtubePublishStatus" aria-live="polite">اكتب المشاهد أو استخدم أزرار التجهيز، ثم راجع البيانات يدويًا قبل النشر.</p>';
 const exportTab=$('tab-export');if(exportTab)exportTab.insertBefore(card,exportTab.firstChild);

 function readDraft(){try{const draft=JSON.parse(localStorage.getItem('zereos-shorts-draft-v2')||'{}');for(const id of ['youtubeTitle','youtubeDescription','youtubeTags','youtubeChapters'])if($(id)&&typeof draft[id]==='string')$(id).value=draft[id]}catch(_){}}
 function describeFormat(format){
  const youtube=format==='youtube';window.ZereosOutputFormat=youtube?'youtube':'shorts';
  const size=window.ZereosSetVideoFormat(window.ZereosOutputFormat);canvasWrap.dataset.videoFormat=window.ZereosOutputFormat;
  if(title)title.textContent=youtube?'◉ معاينة YouTube · 16:9':'◉ معاينة Shorts · 9:16';
  const timelineHeading=document.querySelector('#sceneTimelineStrip')?.closest('.panel')?.querySelector('.panelhead span:first-child');
  const timelineBadge=document.querySelector('#sceneTimelineStrip')?.closest('.panel')?.querySelector('.panelhead .badge');
  if(timelineHeading)timelineHeading.textContent='خطّ زمني بصري — ٤ مشاهد';
  if(timelineBadge)timelineBadge.textContent=youtube?'16:9':'9:16';
  if($('exportThumbBtn'))$('exportThumbBtn').textContent=youtube?'▧ حفظ الصورة المصغّرة · 1280×720 PNG':'▧ حفظ غلاف الفيديو · 720×1280 PNG';
  const mobile=$('exportProfile')?.querySelector('option[value="mobile"]'),standard=$('exportProfile')?.querySelector('option[value="standard"]'),high=$('exportProfile')?.querySelector('option[value="high"]');
  if(mobile)mobile.textContent=youtube?'خفيف للمشاركة · 1280×720 / 24fps':'خفيف للمشاركة · 720×1280 / 24fps';
  if(standard)standard.textContent=youtube?'قياسي · 1280×720 / 30fps':'قياسي · 720×1280 / 30fps';
  if(high)high.textContent=youtube?'جودة مرتفعة · 1280×720 / 30fps':'جودة مرتفعة · 720×1280 / 30fps';
  card.classList.toggle('hidden',!youtube);
  const details=$('tab-export')?.querySelector('.tool-card .note');
  if(details)details.textContent=youtube?'المقاس الأفقي 1280×720 · مشاهد متعددة قابلة للمعاينة · ترجمة SRT وفصول YouTube قابلة للتعديل والتصدير.':'المقاس الرأسي 9:16 · مشاهد متعددة · ترجمة قابلة للتنزيل بصيغة SRT.';
  try{localStorage.setItem('zereos-output-format-v1',window.ZereosOutputFormat)}catch(_){}
  if(size&&typeof drawFrame==='function')drawFrame(0);
 }
 window.ZereosApplyVideoFormat=format=>{const next=format==='youtube'?'youtube':'shorts';selector.value=next;describeFormat(next)};
 let preferredFormat='shorts';try{preferredFormat=localStorage.getItem('zereos-output-format-v1')==='youtube'?'youtube':'shorts'}catch(_){}
 selector.value=preferredFormat;
 readDraft();describeFormat(selector.value);
 selector.addEventListener('change',()=>{
  if(window.ZereosRecording){selector.value=window.ZereosOutputFormat;return}
  window.ZereosApplyVideoFormat(selector.value);
  try{saveDraft()}catch(_){}
  window.dispatchEvent(new Event('zereos-project-change'));
  if($('youtubePublishStatus'))$('youtubePublishStatus').textContent=selector.value==='youtube'?'تم تفعيل لوحة تجهيز YouTube. أنشئ الصورة المصغّرة من زر التصدير.':'تم تفعيل إخراج Shorts الرأسي.';
 });

 const publishInputs=['youtubeTitle','youtubeDescription','youtubeTags','youtubeChapters'];
 publishInputs.forEach(id=>$(id)?.addEventListener('input',()=>{
  if(id==='youtubeDescription')$('youtubeDescriptionCount').textContent=$(id).value.length+' / 5000';
  try{saveDraft()}catch(_){}
  window.dispatchEvent(new Event('zereos-project-change'));
 }));
 $('youtubeDescriptionCount').textContent=$('youtubeDescription').value.length+' / 5000';

 function texts(){return ['scriptTitle','scriptBody1','scriptBody2','scriptCta'].map(id=>$(id)?.value.trim()||'')}
 function keywords(lines){
  const stop=new Set(['هذا','هذه','ذلك','التي','الذي','على','إلى','من','عن','مع','في','أن','إن','كان','كانت','كيف','متى','لماذا','وهو','وهي','ثم','لكن','هناك','جدا','جداً']);
  const seen=new Set(),out=[];
  lines.join(' ').split(/[\s،,.!?؟:;]+/u).map(word=>word.trim()).forEach(word=>{
   const clean=word.replace(/[^\p{L}\p{N}_-]/gu,'');const key=clean.toLocaleLowerCase('ar');
   if([...clean].length<3||stop.has(clean)||seen.has(key))return;seen.add(key);out.push(clean);
  });return out;
 }
 function generatePackage(){
  const lines=texts(),filled=lines.filter(Boolean);if(!filled.length){$('youtubePublishStatus').textContent='اكتب نصًا في المشاهد أولًا حتى نجهز مسودة النشر.';return}
  const topic=lines[0]||filled[0],terms=keywords(filled),titleText=topic.replace(/[.!؟…]+$/u,'').slice(0,96);
  $('youtubeTitle').value=titleText;
  const body=filled.slice(1).map((line,index)=>(index+1)+'. '+line).join('\n');
  const tags=terms.slice(0,15);const hashtags=terms.slice(0,3).map(term=>'#'+term.replace(/\s+/g,''));
  $('youtubeDescription').value=[titleText,'',body,'','اشترك لمشاهدة المزيد من الفيديوهات.','','#YouTube '+hashtags.join(' ')].join('\n').slice(0,5000);
  $('youtubeTags').value=tags.join(', ').slice(0,500);
  $('youtubeDescriptionCount').textContent=$('youtubeDescription').value.length+' / 5000';
  makeChapters(false);saveAll();$('youtubePublishStatus').textContent='جهّزنا مسودة من نص المشاهد؛ عدّل العنوان والوصف والعلامات والفصول لتناسب الفيديو فعلًا.';
 }
 function timecode(ms){const seconds=Math.max(0,Math.floor((Number(ms)||0)/1000)),hours=Math.floor(seconds/3600),minutes=Math.floor((seconds%3600)/60),remainder=seconds%60;return hours?hours+':'+String(minutes).padStart(2,'0')+':'+String(remainder).padStart(2,'0'):String(minutes).padStart(2,'0')+':'+String(remainder).padStart(2,'0')}
 function makeChapters(report=true){
  const lines=texts(),timeline=typeof sceneTimeline==='function'?sceneTimeline():[];
  const entries=lines.map((line,index)=>({line:line||('المشهد '+(index+1)),hasText:!!line,start:timeline[index]?.start??index*4000,end:timeline[index]?.end??(index+1)*4000})).filter(item=>item.hasText);
  if(entries.length<3){if(report)$('youtubePublishStatus').textContent='أضف ثلاثة مشاهد على الأقل حتى تكون الفصول مفيدة.';return false}
  if(entries[0].start>1000||entries.some(item=>item.end-item.start<10000)){
   if(report)$('youtubePublishStatus').textContent='لم تُنشأ الفصول: يجب أن تبدأ عند 00:00 وأن تكون مدة كل فصل 10 ثوانٍ على الأقل. أضف تعليقًا أطول أو راجع مدة المشاهد.';
   return false;
  }
  $('youtubeChapters').value=entries.map(item=>timecode(item.start)+' '+item.line.replace(/\s+/g,' ').slice(0,80)).join('\n');
  saveAll();if(report)$('youtubePublishStatus').textContent='أُنشئت الفصول من توقيت التعليق والمشاهد. راجع النص والأوقات قبل استخدامها.';return true;
 }
 function saveAll(){publishInputs.forEach(id=>$(id)?.dispatchEvent(new Event('input',{bubbles:true})));try{saveDraft()}catch(_){}}
 function packageText(){return ['عنوان الفيديو', $('youtubeTitle').value.trim(),'','الوصف',$('youtubeDescription').value.trim(),'','العلامات',$('youtubeTags').value.trim(),'','الفصول',$('youtubeChapters').value.trim()].join('\n')}
 async function copyPackage(){try{await navigator.clipboard.writeText(packageText());$('youtubePublishStatus').textContent='تم نسخ حزمة النشر إلى الحافظة.'}catch(error){$('youtubePublishStatus').textContent='تعذر النسخ التلقائي؛ حدّد حقول النشر وانسخها يدويًا.'}}
 $('youtubeBuildPackageBtn')?.addEventListener('click',generatePackage);
 $('youtubeMakeChaptersBtn')?.addEventListener('click',()=>makeChapters(true));
 $('youtubeCopyPackageBtn')?.addEventListener('click',copyPackage);
 $('youtubeDownloadPackageBtn')?.addEventListener('click',()=>{
  const blob=new Blob(['\uFEFF'+packageText()+'\n'],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='zereos-youtube-publish-kit-'+Date.now()+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('youtubePublishStatus').textContent='تم تنزيل حزمة النشر النصية. راجع البيانات قبل نشرها.';
 });
})();
