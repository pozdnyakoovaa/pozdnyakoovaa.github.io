const source = new URL('.', import.meta.url);
const copy = await fetch(new URL('copy.json', source)).then(r => {if(!r.ok) throw new Error('Header copy unavailable'); return r.json();});
let lang = 'ru';
const languageStorageKey = 'portfolio-language';
function preferredLanguage(){
 try {
  const saved=localStorage.getItem(languageStorageKey);
  if(saved==='ru'||saved==='en')return saved;
 } catch {}
 const preferences=navigator.languages?.length?navigator.languages:[navigator.language];
 for(const preference of preferences){
  const code=String(preference||'').toLowerCase().split(/[-_]/)[0];
  if(code==='ru'||code==='en')return code;
 }
 return 'en';
}
const resumeVersions = { ru: '5fd0ee3f6c44', en: '2b847cba710c' };
const resumeFiles = { ru: 'Pozdnyakova-CV-2026-Ru.pdf', en: 'Pozdnyakova-CV-2026-Eng.pdf' };
const ui = {
 ru: {projects:'Selected projects', gallery:'Gallery', fortune:'Предсказание', missing:'Этот раздел ещё не собран в текущей тестовой странице.', contact:'Резюме недоступно.', nav:'Разделы сайта', language:'Язык сайта'},
 en: {projects:'Selected projects', gallery:'Gallery', fortune:'Fortune', missing:'This section is not yet available on this test page.', contact:'The résumé is unavailable.', nav:'Page sections', language:'Website language'}
};
const header = document.createElement('header');
header.className='portfolio-header';
header.innerHTML=`<div class="ph-clock"><span>MSK</span><time></time></div><div class="ph-bar"><a class="ph-intro" href="#" lang="en">hi, my name is Nadya</a><nav class="ph-nav"><a href="#selected-projects" data-nav="projects">Selected projects</a><a href="#gallery" data-nav="gallery">Gallery</a><a class="ph-star" href="#fortune" data-nav="fortune"><svg aria-hidden="true" overflow="visible" viewBox="0 0 52 50" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M22.1308 2.76393C23.3282 -0.921309 28.5419 -0.921311 29.7393 2.76393L33.1195 13.1672C33.655 14.8153 35.1908 15.9311 36.9237 15.9311H47.8624C51.7372 15.9311 53.3484 20.8896 50.2135 23.1672L41.364 29.5967C39.962 30.6153 39.3754 32.4208 39.9109 34.0689L43.2911 44.4721C44.4885 48.1574 40.2706 51.2219 37.1357 48.9443L28.2862 42.5147C26.8843 41.4961 24.9859 41.4961 23.5839 42.5147L14.7344 48.9443C11.5995 51.2219 7.38161 48.1574 8.57902 44.4721L11.9592 34.0689C12.4947 32.4208 11.9081 30.6153 10.5062 29.5967L1.65662 23.1672C-1.47823 20.8896 0.132868 15.9311 4.00776 15.9311H14.9464C16.6793 15.9311 18.2151 14.8153 18.7506 13.1672L22.1308 2.76393Z" fill="currentColor"/>
</svg></a></nav><div class="ph-tools"><a data-contact="cv">CV</a><a data-contact="telegram" href="https://t.me/notnadyapozdnyakova" target="_blank" rel="noopener noreferrer">TELEGRAM</a><a data-contact="email" href="mailto:nadimaru2@gmail.com">EMAIL</a><div class="ph-language" role="group"><button data-lang="ru" lang="ru" aria-pressed="true">Rus</button><button data-lang="en" lang="en" aria-pressed="false">Eng</button></div></div></div>`;
// Keep glyph alignment and underline outside each control's layout box.
for(const control of header.querySelectorAll('.ph-intro,.ph-nav a:not(.ph-star),.ph-tools > [data-contact],.ph-language button')) {
 const label=document.createElement('span');
 label.className='ph-label';
 label.append(...control.childNodes);
 control.append(label);
}
document.body.prepend(header);
document.body.classList.add('ph-enabled');
const message=document.createElement('div');message.className='ph-message';message.setAttribute('role','status');document.body.append(message);
let messageTimer;
function notify(text){ message.textContent=text;clearTimeout(messageTimer);messageTimer=setTimeout(()=>message.textContent='',4000); }
const project=document.querySelector('.project');
if(project && !document.querySelector('#selected-projects')){project.dataset.phSection='projects';}
const targets = () => ({projects:document.querySelector('#selected-projects') || project,gallery:document.querySelector('#gallery'),fortune:document.querySelector('#fortune')});
function updateLabels(){
 document.documentElement.lang=lang;
 header.querySelector('nav').setAttribute('aria-label',ui[lang].nav);
 header.querySelector('.ph-language').setAttribute('aria-label',ui[lang].language);
 for(const link of header.querySelectorAll('[data-nav]')) {
  const name=link.dataset.nav;link.title=ui[lang][name];link.setAttribute('aria-label',ui[lang][name]);
  if(!targets()[name])link.setAttribute('aria-disabled','true');else link.removeAttribute('aria-disabled');
 }
 for(const control of document.querySelectorAll('[data-contact]')) {
  if(control.dataset.contact==='cv') {
   const filename=resumeFiles[lang];
   if(filename) {
    control.href=new URL(`files/${filename}?v=${resumeVersions[lang]}`,source).href;
    control.download=filename;
    control.hreflang=lang;
    control.type='application/pdf';
    control.title=lang==='ru'?'Скачать резюме на русском (PDF)':'Download résumé in English (PDF)';
    for(const attribute of ['aria-disabled','tabindex','role'])control.removeAttribute(attribute);
   } else {
    for(const attribute of ['href','download','hreflang','type'])control.removeAttribute(attribute);
    control.setAttribute('role','button');
    control.setAttribute('tabindex','0');
    control.setAttribute('aria-disabled','true');
    control.title=ui[lang].contact;
   }
   continue;
  }
  if(control.hasAttribute('href')) {
   control.removeAttribute('aria-disabled');
   control.title=control.dataset.contact==='email'?'nadimaru2@gmail.com':'t.me/notnadyapozdnyakova';
  } else {
   control.title=ui[lang].contact;
   control.setAttribute('aria-disabled','true');
  }
 }
}
function metrics(){
 const height=header.getBoundingClientRect().height;
 document.documentElement.style.setProperty('--ph-height',`${height}px`);
}
function updateClockBackdrop(){
 const blue=document.querySelector('#fortune')?.getBoundingClientRect();
 for(const label of header.querySelectorAll('.ph-clock span')){
  const rect=label.getBoundingClientRect();
  const clamp=value=>Math.max(0,Math.min(rect.height,value));
  const behind=blue&&blue.left<rect.right&&blue.right>rect.left;
  const start=behind?clamp(blue.top-rect.top):rect.height;
  const end=behind?Math.max(start,clamp(blue.bottom-rect.top)):rect.height;
  label.style.setProperty('--ph-clock-white-start',`${start}px`);
  label.style.setProperty('--ph-clock-white-end',`${end}px`);
 }
}
function update(){
 const gap=Math.min(45,Math.max(24,innerWidth*45/2600));
 header.style.top=`${Math.max(0,gap-scrollY)}px`;
 updateClockBackdrop();
 let active=null;
 for(const [name,node] of Object.entries(targets())) if(node && node.getBoundingClientRect().top<=header.getBoundingClientRect().bottom+25)active=name;
 for(const link of header.querySelectorAll('[data-nav]')) {if(link.dataset.nav===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
}
header.addEventListener('click',event=>{
 const link=event.target.closest('[data-nav]');
 if(link){
  event.preventDefault();
  const section=link.dataset.nav;
  const target=targets()[section];
  if(!target){notify(ui[lang].missing);return;}
  let top=target.getBoundingClientRect().top+scrollY-header.getBoundingClientRect().height-(['gallery','fortune'].includes(section)?0:24);
  if(section==='fortune')top=Math.ceil(top);
  if(section==='projects'){
   const firstCase=target.matches('.project')?target:target.querySelector('.project');
   if(firstCase){
    // The title is the first child of each article. Use its normal-flow position:
    // a sticky title's current rectangle would retain the visitor's scroll position.
    const style=getComputedStyle(firstCase);
    // Browsers quantize scroll offsets. Round past the sticky threshold,
    // rather than leaving a fractional strip of page background between bars.
    top=Math.ceil(firstCase.getBoundingClientRect().top+scrollY+parseFloat(style.borderTopWidth)+parseFloat(style.paddingTop)-header.getBoundingClientRect().height);
   }
  }
  window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  return;
 }
 const cv=event.target.closest('[data-contact=cv]');
 if(cv&&!cv.hasAttribute('href')){event.preventDefault();notify(ui[lang].contact);}
 if(event.target.closest('.ph-intro')){event.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}
 const button=event.target.closest('[data-lang]');if(button) setLanguage(button.dataset.lang,true);
});
header.addEventListener('keydown',event=>{
 const cv=event.target.closest('[data-contact=cv]');
 if(cv&&!cv.hasAttribute('href')&&(event.key==='Enter'||event.key===' ')) {
  event.preventDefault();notify(ui[lang].contact);
 }
});
function setLanguage(next,remember=false){
 if(next!=='ru'&&next!=='en')return;
 if(next===lang){if(remember){try{localStorage.setItem(languageStorageKey,next);}catch{}}return;}
 // Preserve the exact viewport position relative to the current semantic block.
 const blocks=[...document.querySelectorAll('.hero,.project,#gallery,#fortune')];
 const anchor=blocks.filter(n=>n.getBoundingClientRect().top<=header.getBoundingClientRect().height+25).at(-1)||blocks[0];
 const offset=anchor?.getBoundingClientRect().top;
 lang=next; const data=copy[lang];
 document.title=`${data.hero.name} — ${data.hero.title}`;
 const description=document.querySelector('meta[name="description"]');
 if(description)description.content=`${data.hero.title}. ${data.hero.tags.flat().join(', ')}.`;
 const heroTags=document.querySelector('.hero-tags');
 if(heroTags)heroTags.setAttribute('aria-label',lang==='ru'?'Направления работы':'Areas of work');
 document.querySelector('.hero-name')?.replaceChildren(data.hero.name);
 document.querySelector('.hero-position')?.replaceChildren(data.hero.title);
 document.querySelectorAll('.hero-tag-row li').forEach((n,i)=>n.textContent=data.hero.tags.flat()[i]);
 for(const article of document.querySelectorAll('.project')){
  const item=data.cases.find(c=>article.id===`case-${c.id}`);if(!item)continue;
  const set=(selector,text)=>{const n=article.querySelector(selector);if(n)n.textContent=text;};
  set('.case-title h2',item.title);set('.credits',item.context);set('.year',item.year);
  const disciplines=article.querySelector('.disciplines');if(disciplines)disciplines.replaceChildren(...item.categories.flatMap((s,i)=>i?[document.createElement('br'),document.createTextNode(s)]:[document.createTextNode(s)]));
  set('.details section:first-child h3',data.labels.description);set('.details section + section h3',data.labels.role);
  set('.details section:first-child p',[item.description,item.outcome].filter(Boolean).join(' '));
  article.querySelectorAll('.role-list li').forEach((n,i)=>n.textContent=item.role[i]);
 }
 header.querySelectorAll('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.lang===lang)));
 if(remember){try{localStorage.setItem(languageStorageKey,lang);}catch{}}
 updateClock();updateLabels();metrics();if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-offset);update();
}
let queued=false;
window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{update();queued=false;});}},{passive:true});
window.addEventListener('resize',()=>{metrics();update();});
const sizeObserver=new ResizeObserver(()=>{metrics();update();});
sizeObserver.observe(header);
const caseTitle=document.querySelector('.case-title');
if(caseTitle)sizeObserver.observe(caseTitle);
updateLabels();metrics();update();
function updateClock(){
 const parts=new Intl.DateTimeFormat(lang==='ru'?'ru-RU':'en-US',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hourCycle:lang==='ru'?'h23':'h12'}).formatToParts(new Date());
 header.querySelector('time').replaceChildren(...parts.map(part=>{
  if(part.type!=='dayPeriod')return document.createTextNode(part.value);
  const period=document.createElement('span');
  period.className='ph-clock-period';period.textContent=part.value;
  return period;
 }));
}
updateClock();setLanguage(preferredLanguage());updateClockBackdrop();setInterval(()=>{updateClock();updateClockBackdrop();},1000*30);
