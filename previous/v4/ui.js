// Runs after ../app.js: closing footer, header state, reveals, parallax.
(()=>{
const site='https://oroubacoffee.com';
const out=(h,t)=>`<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
document.querySelector('footer').innerHTML=`
<div class="statement"><p data-r>مطحونة في الدقي.<br><em>وبتتشارك في كل مكان.</em></p><a class="btn ghost" href="shop.html">تسوق القهوة</a></div>
<div class="cols">
<div><h3>تصفح</h3><a href="shop.html">المتجر</a><a href="about.html">حكايتنا</a><a href="branches.html">الفروع</a>${out(site+'/contact-us-one/','تواصل معنا')}</div>
<div><h3>زورنا وكلمنا</h3><address>103 شارع التحرير<br>الدقي، الجيزة</address><a href="tel:15708">الخط الساخن 15708</a><a href="mailto:info@oroubacoffee.com">info@oroubacoffee.com</a></div>
<div><h3>تابعنا</h3>${out('https://www.facebook.com/OroubaCoffee','فيسبوك')}${out('https://www.instagram.com/oroubacoffee/','انستجرام')}<p class="ar" lang="ar" dir="rtl" style="text-align:left">بن العروبة</p></div>
<div><h3>السياسات</h3>${out(site+'/privacy-policy/','سياسة الخصوصية')}${out(site+'/terms/','الشروط والأحكام')}${out(site+'/refund_returns/','الإرجاع والشحن')}</div>
</div>
<div class="legal"><span>© ${new Date().getFullYear()} بن العروبة. من 1945.</span><span>نموذج تجريبي. مفيش طلبات بتتبعت.</span><button id="motion" type="button"></button><a href="#" id="up">ارجع لفوق ↑</a></div>
<div class="wordmark" role="img" aria-label="العروبة"><svg viewBox="0 0 1000 214" aria-hidden="true"><text x="0" y="213" font-size="310" textLength="1000" lengthAdjust="spacingAndGlyphs">OROUBA</text></svg></div>`;

const still=!document.documentElement.classList.contains('motion');
const header=document.querySelector('header');
const layers=still?[]:[...document.querySelectorAll('[data-px]')];
let queued=false;
function frame(){
 queued=false;
 header.classList.toggle('solid',scrollY>40);
 layers.forEach(el=>{
  const r=el.parentElement.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)return;
  const t=(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height);
  el.style.transform=`translate3d(0,${(-t*r.height*.14).toFixed(1)}px,0)`;
 });
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(frame)}},{passive:true});
frame();

if(!still&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('[data-r],.wordmark svg').forEach(el=>{el.classList.add('rv');io.observe(el.tagName==='svg'?el.parentElement:el)});
 // the wordmark is watched through its wrapper, which is never transformed
 const mark=document.querySelector('.wordmark');
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){mark.firstElementChild.classList.add('in');o.disconnect()}},{threshold:.2}).observe(mark);
}

const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
menu.addEventListener('click',()=>setTimeout(()=>{const open=nav.classList.contains('open');header.classList.toggle('menu-open',open);menu.textContent=open?'إغلاق':'القائمة'}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))menu.click()});
const cartBox=document.querySelector('#cart');
cartBox.addEventListener('click',e=>{if(e.target===cartBox&&e.offsetX<0)cartBox.close()});
document.querySelector('#up').addEventListener('click',e=>{e.preventDefault();scrollTo({top:0})});
})();

// Product cards and extra motion
(()=>{
const still=!document.documentElement.classList.contains('motion');
const sizes=['200 جم','200 جم','200 جم','12 × 10 جم','','','10 كبسولات','10 كبسولات','180 جم','50 جم','45 جم','50 جم','12 × 11 جم','12 × 18 جم'];
const see=('IntersectionObserver'in window&&!still)?new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,n)=>{
 e.target.style.setProperty('--d',n*90+'ms');e.target.classList.add('seen');see.unobserve(e.target);
}),{rootMargin:'0px 0px -6% 0px'}):null;
const watch=el=>{if(see){el.classList.add('enter');see.observe(el)}};

function dress(card){
 if(card.dataset.dressed)return;card.dataset.dressed=1;
 const art=card.querySelector('figure,.object'),btn=card.querySelector('button[data-add]');
 const media=document.createElement('div');media.className='media';
 art.before(media);media.append(art,btn);
 const i=+btn.dataset.add,name=P[i][0];
 btn.className='quick';
 btn.setAttribute('aria-label','أضف '+name+' للسلة');
 btn.innerHTML='<span>أضف للسلة</span><b aria-hidden="true">+</b>';
 const tag=card.querySelector('.tag');
 if(tag&&sizes[i])tag.append(' · '+sizes[i]);
 // the photograph leans toward the pointer
 if(!still&&matchMedia('(hover:hover)').matches){
  media.addEventListener('pointermove',e=>{const r=media.getBoundingClientRect();
   media.style.setProperty('--x',((e.clientX-r.left)/r.width-.5).toFixed(3));
   media.style.setProperty('--y',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  media.addEventListener('pointerleave',()=>{media.style.setProperty('--x',0);media.style.setProperty('--y',0)});
 }
 if(!card.hasAttribute('data-r'))watch(card);
}
const dressAll=()=>document.querySelectorAll('.card,.piece').forEach(dress);
// shop and related grids are filled, and refilled, by the page scripts
const grids=new MutationObserver(dressAll);
document.querySelectorAll('#grid,#related').forEach(g=>grids.observe(g,{childList:true}));
dressAll();
addEventListener('DOMContentLoaded',()=>{dressAll();document.querySelectorAll('.line').forEach(watch)});

// curtain reveal on the large photographs
document.querySelectorAll('.story figure,.process figure').forEach(el=>{
 if(see){el.classList.add('curtain');see.observe(el)}});

// slow band of coffee names under the hero
const hero=document.querySelector('.hero');
if(hero){
 const words=['قهوة تركي','إسبريسو','كبسولات','ريدي كب','من 1945'].map(w=>`<span>${w}</span>`).join('');
 hero.insertAdjacentHTML('afterend',`<div class="band-run" aria-hidden="true"><div>${words.repeat(4)}</div></div>`);
}

// reading progress, hero drift, and the year counting up
const bar=document.createElement('i');bar.className='progress';document.querySelector('header').append(bar);
const art=document.querySelector('.hero-art img');
let wait=false;
const move=()=>{wait=false;
 const max=document.documentElement.scrollHeight-innerHeight;
 bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
 if(art&&!still&&scrollY<innerHeight)art.style.translate=`0 ${(scrollY*.18).toFixed(1)}px`;
};
addEventListener('scroll',()=>{if(!wait){wait=true;requestAnimationFrame(move)}},{passive:true});
move();
const year=document.querySelector('.year');
if(year&&see){
 const count=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return;count.disconnect();
  const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/1600);year.textContent=Math.round(1900+45*(1-(1-k)**3));if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
 },{threshold:.4});
 count.observe(year);
}
})();

// Motion switch, opening curtain, rising headlines, scroll-lit statement, floating preview
(()=>{
const root=document.documentElement,on=root.classList.contains('motion');
const sw=document.querySelector('#motion');
sw.textContent='الحركة: '+(on?'شغالة':'واقفة');
sw.setAttribute('aria-pressed',on);
sw.addEventListener('click',()=>{try{localStorage.setItem('motion',on?'off':'on')}catch(e){}
 const u=new URL(location.href);u.searchParams.delete('motion');location.replace(u)});
if(!on)return;

if(document.body.dataset.page==='home'){
 document.body.insertAdjacentHTML('beforeend','<div class="intro" aria-hidden="true"><b>OROUBA</b><i>since 1945</i></div>');
 const intro=document.querySelector('.intro');
 root.classList.add('opening');
 setTimeout(()=>{root.classList.remove('opening');intro.remove()},2300);
}

// each word of a headline rises out of its own line
const split=el=>{let n=0;
 const walk=node=>[...node.childNodes].forEach(c=>{
  if(c.nodeType===1&&c.tagName!=='BR')return walk(c);
  if(c.nodeType!==3)return;
  const frag=document.createDocumentFragment();
  c.textContent.split(/(\s+)/).forEach(t=>{
   if(!t.trim())return frag.append(t);
   const w=document.createElement('span'),inner=document.createElement('span');
   w.className='w';inner.textContent=t;inner.style.transitionDelay=(n++*70)+'ms';w.append(inner);frag.append(w)});
  c.replaceWith(frag)});
 walk(el)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('up');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
document.querySelectorAll('main h2,.top h1,footer .statement p').forEach(h=>{split(h);h.classList.add('words');io.observe(h)});

// the opening statement darkens word by word as you read down
const big=document.querySelector('.manifesto .big');
let lit=()=>{};
if(big){split(big);big.classList.add('lit');
 const words=[...big.querySelectorAll('.w')];
 lit=()=>{const r=big.getBoundingClientRect(),k=(innerHeight*.9-r.top)/(innerHeight*.55);
  words.forEach((w,i)=>w.classList.toggle('on',i/words.length<k))};
}
const shot=document.querySelector('.bleed>img');
let busy=false;
const tick=()=>{busy=false;lit();
 if(shot){const r=shot.parentElement.getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height)));shot.style.scale=(1+k*.14).toFixed(3)}};
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(tick)}},{passive:true});
tick();

// a large photograph follows the pointer over the product list
const list=document.querySelector('#index');
if(list&&matchMedia('(hover:hover)').matches){
 const peek=document.createElement('img');peek.className='peek';peek.alt='';document.body.append(peek);
 list.addEventListener('pointermove',e=>{const row=e.target.closest('.line');if(!row)return;
  const src=row.querySelector('img').src;if(peek.src!==src)peek.src=src;
  peek.style.left=e.clientX+'px';peek.style.top=e.clientY+'px';peek.classList.add('show')});
 list.addEventListener('pointerleave',()=>peek.classList.remove('show'));
 addEventListener('scroll',()=>peek.classList.remove('show'),{passive:true});
}
})();
