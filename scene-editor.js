(()=>{
 'use strict';
 const $=id=>document.getElementById(id),list=$('sceneEditorList');
 if(!list)return;
 const initial=['scriptTitle','scriptBody1','scriptBody2','scriptCta'].map(id=>$(id));
 initial.forEach(el=>{if(el)el.dataset.sceneText=''});
 const toolbar=document.createElement('div');toolbar.className='scene-editor-toolbar tool-actions';toolbar.innerHTML='<button class="btn primary" id="addSceneBtn" type="button">＋ إضافة مشهد</button><span class="badge" id="sceneCount">٤ مشاهد</span><span class="filehint">حتى ٤٠ مشهدًا · أول أربعة مشاهد تدعم الصور المخصصة</span>';
 list.before(toolbar);
 function cards(){return [...list.querySelectorAll('[data-scene-card]')]}
 function setSceneTexts(values){
  const scenes=Array.isArray(values)?values.map(value=>String(value??'')):[];
  while(scenes.length<4)scenes.push('');
  if(scenes.length>40)scenes.length=40;
  const existing=cards();
  while(existing.length<scenes.length){const i=existing.length,card=document.createElement('div');card.className='field scene-editor-card';card.dataset.sceneCard='';card.innerHTML='<label></label><textarea data-scene-text></textarea><div class="scene-card-actions"><button class="btn" type="button" data-scene-up aria-label="تحريك المشهد لأعلى">↑ لأعلى</button><button class="btn" type="button" data-scene-down aria-label="تحريك المشهد لأسفل">↓ لأسفل</button><button class="btn" type="button" data-scene-remove>حذف المشهد</button></div>';list.append(card);existing.push(card)}
  while(existing.length>scenes.length){existing.pop().remove()}
  cards().forEach((card,i)=>{const field=card.querySelector('[data-scene-text]'),label=card.querySelector('label');field.value=scenes[i]||'';field.dataset.sceneText='';field.id=i<4?['scriptTitle','scriptBody1','scriptBody2','scriptCta'][i]:'sceneText'+(i+1);field.rows=3;label.htmlFor=field.id;label.textContent='المشهد '+(i+1)+(i===0?' · الافتتاحية':i===scenes.length-1?' · الخاتمة':'');let actions=card.querySelector('.scene-card-actions');if(!actions){actions=document.createElement('div');actions.className='scene-card-actions';actions.innerHTML='<button class="btn" type="button" data-scene-up aria-label="تحريك المشهد لأعلى">↑ لأعلى</button><button class="btn" type="button" data-scene-down aria-label="تحريك المشهد لأسفل">↓ لأسفل</button><button class="btn" type="button" data-scene-remove>حذف المشهد</button>';card.append(actions)}const remove=actions.querySelector('[data-scene-remove]');remove.disabled=i<4;remove.title=i<4?'المشاهد الأساسية لا تُحذف':'حذف هذا المشهد'});
  window.ZereosTrimSceneMedia?.(scenes.length);renderCount();
 }
 function sceneValues(){return cards().map(card=>card.querySelector('[data-scene-text]').value)}
 function renderCount(){const count=$('sceneCount');if(count)count.textContent=cards().length+' مشاهد'}
 function changed(){window.ZereosRefreshSceneTimeline?.();if(typeof updateSceneTextPreviews==='function')updateSceneTextPreviews();if(typeof update==='function')update();if(typeof saveDraft==='function')saveDraft();window.dispatchEvent(new Event('zereos-project-change'))}
 window.ZereosGetSceneTexts=sceneValues;
 window.ZereosSetSceneTexts=setSceneTexts;
 window.ZereosRefreshSceneTimeline=()=>{if(typeof drawFrame==='function')drawFrame(playing?Math.max(0,performance.now()-startAt):0)};
 list.addEventListener('input',event=>{if(event.target.matches('[data-scene-text]'))changed()});
 list.addEventListener('click',event=>{
  const card=event.target.closest('[data-scene-card]');if(!card)return;
  if(event.target.closest('[data-scene-remove]')){if(cards().length<=4){$('status').textContent='يحتوي المشروع على أربعة مشاهد أساسية على الأقل.';return}window.ZereosDeleteSceneMedia?.(cards().indexOf(card));card.remove();setSceneTexts(sceneValues());changed();return}
  const direction=event.target.closest('[data-scene-up]')?-1:event.target.closest('[data-scene-down]')?1:0;if(!direction)return;
  const all=cards(),index=all.indexOf(card),next=index+direction;if(next<0||next>=all.length)return;
  window.ZereosSwapSceneMedia?.(index,next);if(direction<0)list.insertBefore(card,all[next]);else list.insertBefore(all[next],card);setSceneTexts(sceneValues());changed();
 });
 $('addSceneBtn').addEventListener('click',()=>{if(cards().length>=40){$('status').textContent='وصلت إلى الحد الأقصى: ٤٠ مشهدًا.';return}setSceneTexts([...sceneValues(),'']);const fields=cards().at(-1).querySelector('[data-scene-text]');fields.focus();changed()});
 let initialScenes;try{const draft=JSON.parse(localStorage.getItem('zereos-shorts-draft-v2')||'{}');initialScenes=Array.isArray(draft.sceneTexts)?draft.sceneTexts:null}catch(_){}
 if(initialScenes)setSceneTexts(initialScenes);
 else setSceneTexts(initial.map(el=>el?.value||''));
})();
