/* ZEREOS: consistent service windows and compact navigation */
(() => {
 'use strict';
 const nav=document.getElementById('toolNav'),topActions=document.querySelector('.top-actions'),layout=document.querySelector('main.layout');
 if(!nav||!topActions||!layout)return;
 nav.classList.add('compact-launcher');
 const toggle=document.createElement('button');toggle.type='button';toggle.id='servicesMenuToggle';toggle.className='btn services-menu-toggle';toggle.textContent='☷ الخدمات';toggle.setAttribute('aria-controls','toolNav');toggle.setAttribute('aria-expanded','false');topActions.insertBefore(toggle,topActions.firstChild);
 const closeMenu=()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false')};
 toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open))});
 document.addEventListener('click',event=>{if(!nav.contains(event.target)&&!toggle.contains(event.target))closeMenu()});
 const names={script:'المحتوى والمشاهد',style:'التصميم',audio:'الصوت والتعليق',export:'تصدير الفيديو',media:'مكتبة الوسائط',projects:'المشاريع المحفوظة',sceneStudioPage:'استوديو المشاهد',templatesPage:'قوالب الفيديو',avatarPage:'الأفاتار المتحدث',voiceDesignPage:'تصميم الأصوات',neuralVoicePage:'المحرك الصوتي',voiceLibraryPage:'مكتبة الأصوات'};
 const closeButton=owner=>{if(!owner||owner.querySelector(':scope > .service-window-close'))return;const b=document.createElement('button');b.type='button';b.className='btn service-window-close';b.textContent='← العودة لمساحة العمل';b.setAttribute('aria-label','إغلاق الخدمة والعودة إلى المحتوى');b.addEventListener('click',()=>window.ZereosCloseServiceWindow?.());owner.insertBefore(b,owner.firstChild)};
 const editor=document.getElementById('editorWorkspace'),media=document.getElementById('mediaPanel'),projects=document.getElementById('projectsPanel');
 [editor,media,projects,...document.querySelectorAll('.z-page')].forEach(closeButton);
 let current='script';
 function setWindow(route){
  current=route||'script';const base=current==='script',isEditor=['style','audio','export'].includes(current),isLibrary=['media','projects'].includes(current);
  layout.classList.toggle('service-window-mode',!base);const editorClose=editor?.querySelector(':scope > .service-window-close');if(editorClose)editorClose.hidden=base;
  if(editor)editor.classList.toggle('service-window-active',isEditor);
  if(media)media.classList.toggle('service-window-active',isLibrary&&current==='media');
  if(projects)projects.classList.toggle('service-window-active',isLibrary&&current==='projects');
  document.body.dataset.zereosService=current;
  document.querySelectorAll('.service-window-title').forEach(el=>el.remove());
  const page=document.querySelector('.z-page:not([hidden])');
  const owner=page||(isEditor?editor:isLibrary?(current==='media'?media:projects):null);
  if(owner&&!base){const h=document.createElement('div');h.className='service-window-title';h.textContent=names[current]||'الخدمة';const close=owner.querySelector(':scope > .service-window-close');if(close)close.after(h);else owner.insertBefore(h,owner.firstChild)}
 }
 window.ZereosCloseServiceWindow=()=>{closeMenu();if(typeof window.showToolPage==='function')window.showToolPage('script');else nav.querySelector('[data-page="script"]')?.click()};
 if(typeof window.showToolPage==='function'){const original=window.showToolPage;window.showToolPage=function(name){original(name);setWindow(name);closeMenu()}}
 nav.addEventListener('click',event=>{const button=event.target.closest('.nav-item[data-page]');if(button){setWindow(button.dataset.page);closeMenu()}if(event.target.closest('a.nav-item'))closeMenu()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();if(current!=='script')window.ZereosCloseServiceWindow?.()}});
 window.addEventListener('load',()=>setWindow(nav.querySelector('.nav-item.active[data-page]')?.dataset.page||'script'));
})();
