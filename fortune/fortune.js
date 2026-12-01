import './quotes.js?v=a0e12838d6b1';
const fortuneQuotes=globalThis.fortuneQuotes;
const screen=document.querySelector('#fortune');
// Use the current standalone selection without repeats within a cycle.
const openButton=screen.querySelector('.open'),quoteButton=screen.querySelector('.quote-action'),result=screen.querySelector('.result'),announcement=screen.querySelector('#announcement'),stage=screen.querySelector('.stage');
const layers=[...screen.querySelectorAll('.wave')],reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let busy=false;
let remaining=[],previousId=null,currentQuote=null;
function nextQuote(){
 if(!remaining.length){
  remaining=[...fortuneQuotes];
  for(let i=remaining.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [remaining[i],remaining[j]]=[remaining[j],remaining[i]];
  }
  if(remaining.length>1&&remaining[remaining.length-1].id===previousId){
   [remaining[0],remaining[remaining.length-1]]=[remaining[remaining.length-1],remaining[0]];
  }
 }
 const quote=remaining.pop();previousId=quote.id;return quote;
}
openButton.addEventListener('click',reveal);
quoteButton.addEventListener('click',reveal);
async function reveal(){
 if(busy)return;
 busy=true;openButton.disabled=quoteButton.disabled=true;
 stage.setAttribute('aria-busy','true');screen.classList.add('busy');
 let animations=[];
 try{
  if(!reducedMotion.matches){
   if(result.hidden)openButton.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'}],{duration:240,fill:'forwards',easing:'ease-out'});
   // Restore the original single soft wave, recoloured #88CCFC.
   animations=layers.map(layer=>{
    layer.style.willChange='transform, opacity';
    return layer.animate([
     {transform:'translateY(0) rotate(-8deg) scaleX(.9)',opacity:0,offset:0},
     {opacity:1,offset:.15},
     {transform:'translateY(-112vh) rotate(5deg) scaleX(1.05)',opacity:1,offset:.52},
     {transform:'translateY(-235vh) rotate(12deg) scaleX(1.2)',opacity:0,offset:1}
    ],{duration:1500,easing:'cubic-bezier(.3,0,.25,1)'});
   });
   await delay(540);
  }
  openButton.hidden=true;
  currentQuote=nextQuote();
  renderQuote();
  result.hidden=false;
  if(animations.length)await Promise.all(animations.map(a=>a.finished));
 }finally{
  busy=false;openButton.disabled=quoteButton.disabled=false;
  layers.forEach(layer=>layer.style.willChange='auto');
  stage.setAttribute('aria-busy','false');screen.classList.remove('busy');
  if(!result.hidden)quoteButton.focus({preventScroll:true});
 }
}

// Both locales share quote IDs and the same shuffle cycle.
const copy={
ru:{label:'Случайная фраза',open:'открыть фразу',again:'Открыть следующую фразу',result:'Ваша фраза',description:'Это как гадание по книге, только из моей библиотеки'},
en:{label:'A random phrase',open:'reveal a phrase',again:'Reveal the next phrase',result:'Your phrase',description:'Like opening a book at random, only from my own library'}
};
const language=()=>document.documentElement.lang.startsWith('en')?'en':'ru';
function renderQuote(){
 if(!currentQuote)return;
 const lang=language();
 const text=lang==='en'?currentQuote.en:currentQuote;
 const wrap=value=>lang==='en'?`“${value}”`:`«${value}»`;
 const quote=document.createElement('span'),source=document.createElement('span');
 quote.className='quote';quote.textContent=wrap(text.text);
 source.className='source';source.append(text.author,document.createElement('br'),wrap(text.work));
 announcement.lang=lang;
 announcement.dataset.quoteId=currentQuote.id;
 announcement.replaceChildren(quote,source);
}
function localize(){
 const c=copy[language()];
 screen.setAttribute('aria-label',c.label);result.setAttribute('aria-label',c.result);
 openButton.querySelector('.open-label').textContent=c.open;
 quoteButton.setAttribute('aria-label',c.again);
 screen.querySelector('.description').textContent=c.description;
 if(!result.hidden)renderQuote();
}
new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
localize();
