(()=>{
 'use strict';
 const $=id=>document.getElementById(id),list=$('sceneEditorList');
 if(!list)return;
 const initial=[$('scriptTitle'),$('scriptBody1'),$('scriptBody2'),$('scriptCta')];
 initial.forEach(el=>{if(el)el.dataset.sceneText=''});
 let savedDurations=[];try{const stored=JSON.parse(localStorage.getItem('zereos-scene-durations-v1')||'[]');if(Array.isArray(stored))savedDurations=stored}catch(_){}
 function sceneDurations(){return cards().map(card=>Math.max(1,Math.min(30,Number(card.querySelector('[data-scene-duration]')?.value)||Number($('sceneSeconds')?.value)||4)))}
 function saveSceneDurations(){savedDurations=sceneDurations();try{localStorage.setItem('zereos-scene-durations-v1',JSON.stringify(savedDurations))}catch(_){} }
 window.ZereosGetSceneDurations=sceneDurations;
 window.ZereosSetSceneDurations=values=>{if(!Array.isArray(values))return;cards().forEach((card,i)=>{const input=card.querySelector('[data-scene-duration]');if(input)input.value=String(Math.max(1,Math.min(30,Number(values[i])||Number($('sceneSeconds')?.value)||4)))});saveSceneDurations();window.ZereosRefreshSceneTimeline?.()};
 const toolbar=document.createElement('div');toolbar.className='scene-editor-toolbar tool-actions';toolbar.innerHTML='<label class="scene-count-control" for="sceneCountSelect">عدد المشاهد <select id="sceneCountSelect" aria-label="اختر عدد المشاهد"></select></label><span class="badge" id="sceneCount">مشهد واحد</span><button class="btn primary" id="addSceneBtn" type="button">＋ إضافة مشهد</button><span class="filehint">من مشهد واحد إلى ٤٠ مشهدًا — اختر العدد كما تريد</span>';
 list.before(toolbar);
 function cards(){return [...list.querySelectorAll('[data-scene-card]')]}
 function setSceneTexts(values){
  const scenes=Array.isArray(values)?values.map(value=>String(value??'')):[];
  while(scenes.length<1)scenes.push('');
  if(scenes.length>40)scenes.length=40;
  const existing=cards();
  while(existing.length<scenes.length){const i=existing.length,card=document.createElement('div');card.className='field scene-editor-card';card.dataset.sceneCard='';card.innerHTML='<label></label><textarea data-scene-text></textarea><div class="scene-card-actions"><button class="btn" type="button" data-scene-toggle aria-expanded="true">طي التفاصيل</button><button class="btn" type="button" data-scene-up aria-label="تحريك المشهد لأعلى">↑ لأعلى</button><button class="btn" type="button" data-scene-down aria-label="تحريك المشهد لأسفل">↓ لأسفل</button><button class="btn" type="button" data-scene-remove>حذف المشهد</button></div>';list.append(card);existing.push(card)}
  while(existing.length>scenes.length){existing.pop().remove()}
  cards().forEach((card,i)=>{const field=card.querySelector('[data-scene-text]'),label=card.querySelector('label');field.value=scenes[i]||'';field.dataset.sceneText='';field.id=i<4?['scriptTitle','scriptBody1','scriptBody2','scriptCta'][i]:'sceneText'+(i+1);field.rows=3;label.htmlFor=field.id;label.textContent='المشهد '+(i+1)+(i===0?' · الافتتاحية':i===scenes.length-1?' · الخاتمة':'');let actions=card.querySelector('.scene-card-actions');if(!actions){actions=document.createElement('div');actions.className='scene-card-actions';actions.innerHTML='<button class="btn" type="button" data-scene-toggle aria-expanded="true">طي التفاصيل</button><button class="btn" type="button" data-scene-up aria-label="تحريك المشهد لأعلى">↑ لأعلى</button><button class="btn" type="button" data-scene-down aria-label="تحريك المشهد لأسفل">↓ لأسفل</button><button class="btn" type="button" data-scene-remove>حذف المشهد</button>';card.append(actions)}let duration=card.querySelector('[data-scene-duration]');if(!duration){const row=document.createElement('div');row.className='scene-duration-row';const durationLabel=document.createElement('label');const durationInput=document.createElement('input');durationLabel.textContent='مدة هذا المشهد';durationInput.type='number';durationInput.min='1';durationInput.max='30';durationInput.step='0.5';durationInput.value=String(savedDurations[i]||Number($('sceneSeconds')?.value)||4);durationInput.dataset.sceneDuration='';durationInput.setAttribute('aria-label','مدة المشهد '+(i+1)+' بالثواني');row.append(durationLabel,durationInput);card.append(row)}else{duration.setAttribute('aria-label','مدة المشهد '+(i+1)+' بالثواني')}
  let toggle=actions.querySelector('[data-scene-toggle]');if(!toggle){toggle=document.createElement('button');toggle.className='btn';toggle.type='button';toggle.dataset.sceneToggle='';actions.prepend(toggle)}const collapsed=card.classList.contains('is-collapsed');toggle.textContent=collapsed?'فتح التفاصيل':'طي التفاصيل';toggle.setAttribute('aria-expanded',String(!collapsed));toggle.setAttribute('aria-label',(collapsed?'فتح':'طي')+' تفاصيل المشهد '+(i+1));
  const remove=actions.querySelector('[data-scene-remove]');remove.disabled=scenes.length<=1;remove.title=scenes.length<=1?'يجب أن يحتوي الفيديو على مشهد واحد على الأقل':'حذف هذا المشهد'});
  window.ZereosTrimSceneMedia?.(scenes.length);renderCount();window.ZereosRefreshSceneTimeline?.();if(typeof updateSceneTextPreviews==='function')updateSceneTextPreviews();
 }
 function sceneValues(){return cards().map(card=>card.querySelector('[data-scene-text]').value)}
 function renderCount(){const total=cards().length,count=$('sceneCount'),select=$('sceneCountSelect');if(count)count.textContent=total===1?'مشهد واحد':total+' مشاهد';if(select&&select.value!==String(total))select.value=String(total)}
 function changed(){saveSceneDurations();window.ZereosRefreshSceneTimeline?.();if(typeof updateSceneTextPreviews==='function')updateSceneTextPreviews();if(typeof update==='function')update();if(typeof saveDraft==='function')saveDraft();window.dispatchEvent(new Event('zereos-project-change'))}
 window.ZereosGetSceneTexts=sceneValues;
 window.ZereosSetSceneTexts=setSceneTexts;
 window.ZereosRefreshSceneTimeline=()=>{if(typeof drawFrame==='function')drawFrame(playing?Math.max(0,performance.now()-startAt):0)};
 list.addEventListener('focusin',event=>{if(event.target.matches('[data-scene-text]')){const card=event.target.closest('[data-scene-card]');if(card?.classList.contains('is-collapsed')){card.classList.remove('is-collapsed');const toggle=card.querySelector('[data-scene-toggle]');if(toggle){toggle.textContent='طي التفاصيل';toggle.setAttribute('aria-expanded','true')}}}});
 list.addEventListener('input',event=>{if(event.target.matches('[data-scene-text]'))changed()});
 list.addEventListener('change',event=>{if(event.target.matches('[data-scene-duration]')){saveSceneDurations();changed()}});
 list.addEventListener('click',event=>{
  const card=event.target.closest('[data-scene-card]');if(!card)return;
  const imageShortcut=event.target.closest('[data-open-scene-image]');if(imageShortcut){window.dispatchEvent(new CustomEvent('zereos-open-scene-media',{detail:{index:Number(imageShortcut.dataset.openSceneImage)}}));return}
  const toggleButton=event.target.closest('[data-scene-toggle]');if(toggleButton){const collapsed=card.classList.toggle('is-collapsed');toggleButton.textContent=collapsed?'فتح التفاصيل':'طي التفاصيل';toggleButton.setAttribute('aria-expanded',String(!collapsed));toggleButton.setAttribute('aria-label',(collapsed?'فتح':'طي')+' تفاصيل '+card.querySelector('label')?.textContent);return}
  if(event.target.closest('[data-scene-remove]')){if(cards().length<=1){$('status').textContent='يجب أن يحتوي الفيديو على مشهد واحد على الأقل.';return}window.ZereosDeleteSceneMedia?.(cards().indexOf(card));card.remove();setSceneTexts(sceneValues());changed();return}
  const direction=event.target.closest('[data-scene-up]')?-1:event.target.closest('[data-scene-down]')?1:0;if(!direction)return;
  const all=cards(),index=all.indexOf(card),next=index+direction;if(next<0||next>=all.length)return;
  window.ZereosSwapSceneMedia?.(index,next);if(direction<0)list.insertBefore(card,all[next]);else list.insertBefore(all[next],card);setSceneTexts(sceneValues());changed();
 });
 const countSelect=$('sceneCountSelect');for(let n=1;n<=40;n++){const option=document.createElement('option');option.value=String(n);option.textContent=n+' '+(n===1?'مشهد':'مشاهد');countSelect.append(option)}countSelect.value='1';countSelect.addEventListener('change',()=>{const next=Number(countSelect.value)||1;setSceneTexts([...sceneValues()].slice(0,next).concat(Array(Math.max(0,next-cards().length)).fill('')));changed()});
  $('addSceneBtn').addEventListener('click',()=>{if(cards().length>=40){$('status').textContent='وصلت إلى الحد الأقصى: ٤٠ مشهدًا.';return}setSceneTexts([...sceneValues(),'']);const fields=cards().at(-1).querySelector('[data-scene-text]');fields.focus();changed()});
 let initialScenes;try{const draft=JSON.parse(localStorage.getItem('zereos-shorts-draft-v2')||'{}');initialScenes=Array.isArray(draft.sceneTexts)?draft.sceneTexts:null}catch(_){}
 if(initialScenes)setSceneTexts(initialScenes);
 else setSceneTexts(initial.map(el=>el?.value||''));
})();
