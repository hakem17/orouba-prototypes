{ const s = document.createElement('script'); s.src = new URL('../shared/switch.js', document.currentScript.src); document.head.append(s); }
const U='https://oroubacoffee.com/wp-content/uploads/';
const img=(p,alt,cls='')=>`<img src="${U+p}" alt="${alt}" class="${cls}" loading="lazy">`;
// [name, price ج.م, category, image, pack colour]
const P=[
 ['توليفة العروبة سادة، فاتح',170,'تركي','2022/05/PIC-CUT-13a-500x500.webp','light'],
 ['توليفة العروبة سادة، وسط',170,'تركي','2022/05/PIC-CUT-12a-500x500.webp','medium'],
 ['توليفة العروبة محوج، وسط',210,'تركي','2022/05/PIC-CUT-09a-500x500.webp','cardamom'],
 ['أكياس توليفة العروبة 10 جم (سادة فاتح)',105,'تركي','2025/08/%D8%A8%D9%86-%D8%B3%D8%A7%D8%AF%D8%A9-%D9%81%D8%A7%D8%AA%D8%AD-500x500.jpg','light'],
 ['إسبريسو أرابيكا',325,'إسبريسو','2024/02/Espresso-Arabica-Blend-500x500.webp'],
 ['إسبريسو كلاسيك',295,'إسبريسو','2024/02/Espresso-Classic-Blend-500x500.webp'],
 ['كبسولات إسبريسو أرابيكا',240,'كبسولات','2024/05/002-500x500.jpg'],
 ['كبسولات إسبريسو كلاسيك',220,'كبسولات','2024/05/001-500x500.jpg'],
 ['ريدي كب، 180 جم',248,'سريعة التحضير','2023/12/Ready-cup-180-500x500.jpg'],
 ['ريدي كب، 50 جم',74,'سريعة التحضير','2023/12/Ready-cup-50-500x500.jpg'],
 ['ريدي كب جولد، 45 جم',118,'سريعة التحضير','2025/11/ready-gold-cup-500x500.jpg'],
 ['ريدي كب إنتنس، 50 جم',83,'سريعة التحضير','2025/11/ready-entanse-cup-500x500.jpg'],
 ['ريدي كب 2 في 1',69,'سريعة التحضير','2024/04/Product-Redy-Cup-Green-2x1-1-500x500.jpg'],
 ['ريدي كب 3 في 1',74,'سريعة التحضير','2024/04/Product-Redy-Cup-Red-3x1-1-500x500.jpg'],
];
const $=s=>document.querySelector(s);
const card=i=>{const[n,p,c,src,col]=P[i];const go=h=>document.body.dataset.product?`<a href="product.html?id=${i}">${h}</a>`:h;
return `<article class="card"><figure>${go(img(src,n))}</figure>
<div class="tag" style="--c:${col?`var(--${col})`:'var(--line)'}"><i></i>${c}</div><h3>${go(n)}</h3>
<div class="price">${p} ج.م</div><button class="btn ghost" data-add="${i}" aria-label="أضف ${n} للسلة">أضف للسلة</button></article>`};
const partners=[['b.png','شريك'],['242-2425505_intercontinental-hotel-logo-png-1.png','InterContinental'],['Sofitel_Gold_Logo-2.png','Sofitel'],['Movenpick-Logo-2.png','Mövenpick'],['Bim_company_logo.svg-2.png','BIM'],['EGYPTAIR-logo-33A4261781-seeklogo.com_-2.png','EgyptAir'],['rixos-hotels-vector-logo-2.png','Rixos']].slice(1);

let cart={};try{cart=JSON.parse(localStorage.getItem('cart'))||{}}catch{}
const page=document.body.dataset.page;
const link=(h,t)=>`<a href="${h}.html"${page===h?' aria-current="page"':''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin',`<header><div class="wrap">
<a class="logo" href="index.html">${`<img src="${U}2025/03/logo.webp" alt="بن العروبة، الرئيسية">`}</a>
<nav id="nav" aria-label="القائمة الرئيسية">${link('shop','المتجر')}${link('about','حكايتنا')}${link('branches','الفروع')}</nav>
<div class="tools"><a class="hot" href="tel:15708">الخط الساخن 15708</a>
<button id="theme" aria-label="الوضع الغامق">◐</button>
<button id="open">السلة<span class="count" id="count">0</span></button>
<button class="menu" aria-controls="nav" aria-expanded="false">القائمة</button></div></div></header>`);
document.body.insertAdjacentHTML('beforeend',`<footer><div class="wrap"><div class="cols">
<div><h3>بن العروبة</h3><p class="muted">بن مطحون طازة من 1945.<br>103 شارع التحرير، الدقي، الجيزة</p></div>
<div>${link('shop','المتجر')}${link('about','حكايتنا')}${link('branches','الفروع')}</div>
<div><a href="tel:15708">الخط الساخن 15708</a><a href="mailto:info@oroubacoffee.com">info@oroubacoffee.com</a></div></div>
<p class="muted">نموذج تجريبي. مفيش طلبات بتتبعت.</p></div></footer>
<dialog id="cart" aria-label="السلة"><div class="row" style="justify-content:space-between"><h2>السلة</h2><button class="btn ghost" id="close">إغلاق</button></div><div id="items" aria-live="polite"></div></dialog>`);

let step='cart';
const GOV=[['القاهرة والجيزة','خلال يومين'],['الإسكندرية','خلال 2 إلى 3 أيام'],['محافظات أخرى','خلال 3 إلى 5 أيام']];
function checkout(){
 const total=Object.keys(cart).filter(i=>P[i]).reduce((s,i)=>s+P[i][1]*cart[i],0);
 $('#items').innerHTML=step==='done'?'<p style="margin-block:24px">طلبك وصل. ده نموذج تجريبي، مفيش طلب اتبعت فعلاً.</p>'
 :`<form id="order"><label>طريقة الاستلام<select class="field" id="mode"><option value="home">توصيل للبيت</option><option value="branch">استلام من فرع</option></select></label>
 <label>الاسم<input class="field" required autocomplete="name"></label>
 <label>رقم الموبايل<input class="field" required type="tel" pattern="01[0-9]{9}" title="11 رقم يبدأ بـ 01"></label>
 <div id="home"><label>المحافظة<select class="field" id="gov">${GOV.map((g,k)=>`<option value="${k}">${g[0]}</option>`).join('')}</select></label><label>العنوان<input class="field" id="addr" required></label><p class="muted" id="eta">يصلك ${GOV[0][1]}</p></div>
 <div id="branch" hidden><label>الفرع<select class="field">${['الدقي - الرئيسي','الدقي','مصر الجديدة','الكوربة','وسط البلد','المعادي','مكرم عبيد','التجمع الخامس','الشيخ زايد','6 أكتوبر','المنصورة','طنطا'].map(b=>`<option>${b}</option>`).join('')}</select></label></div>
 <div class="total"><span>الإجمالي قبل الشحن</span><span>${total} ج.م</span></div><p class="muted">الدفع كاش عند الاستلام</p>
 <button class="btn">أكّد الطلب</button><button type="button" class="btn ghost" data-step-to="cart">ارجع للسلة</button></form>`;
}
function draw(){
 const ids=Object.keys(cart).filter(i=>P[i]);
 $('#count').textContent=ids.reduce((s,i)=>s+cart[i],0);
 $('#items').innerHTML=ids.length?ids.map(i=>`<div class="item">${img(P[i][3],'')}<div>${P[i][0]}<br><b>${P[i][1]*cart[i]} ج.م</b></div>
 <div class="qty"><button data-dec="${i}" aria-label="قلّل واحدة">−</button><b>${cart[i]}</b><button data-add="${i}" aria-label="زوّد واحدة">+</button></div></div>`).join('')+
 `<div class="total"><span>الإجمالي</span><span>${ids.reduce((s,i)=>s+P[i][1]*cart[i],0)} ج.م</span></div><button class="btn checkout" data-step-to="form">إتمام الطلب</button>`
 :'<p class="muted" style="margin-block:24px">سلتك فاضية.</p><a class="btn" href="shop.html">شوف القهوة</a>';
 try{localStorage.setItem('cart',JSON.stringify(cart))}catch{}
 if(step!=='cart'&&(step==='done'||ids.length))checkout();else step='cart';
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 const{add,dec,stepTo}=t.dataset;
 if(stepTo){step=stepTo;draw()}
 if(add!==undefined||t.id==='open')step='cart';
 if(add!==undefined){cart[add]=(cart[add]||0)+(+t.dataset.qty||1);draw();if(!$('#cart').open)$('#cart').showModal()}
 if(dec!==undefined){if(--cart[dec]<1)delete cart[dec];draw()}
 if(t.id==='open'){draw();$('#cart').showModal()}
 if(t.id==='close')$('#cart').close();
 if(t.classList.contains('menu'))t.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
 if(t.id==='theme'){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'':'dark';try{localStorage.setItem('theme',d.dataset.theme)}catch{}}
});
try{document.documentElement.dataset.theme=localStorage.getItem('theme')||''}catch{}
draw();
document.querySelectorAll('[data-partners]').forEach(el=>el.innerHTML=partners.map(([f,n])=>img('2022/09/'+f,n)).join(''));

document.addEventListener('change',e=>{
 if(e.target.id==='mode'){const home=e.target.value==='home';$('#home').hidden=!home;$('#branch').hidden=home;$('#addr').required=home}
 if(e.target.id==='gov')$('#eta').textContent='يصلك '+GOV[e.target.value][1];
});
document.addEventListener('submit',e=>{if(e.target.id!=='order')return;e.preventDefault();cart={};step='done';draw()});

document.body.insertAdjacentHTML('afterbegin', '<p style="background:#fff3cd;color:#3d2c00;text-align:center;font-size:13px;padding:4px 8px;margin:0">نموذج تجريبي للعرض، مش الموقع الرسمي. مفيش طلبات بتتبعت.</p>');
