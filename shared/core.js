{ const s = document.createElement('script'); s.src = new URL('switch.js', document.currentScript.src); document.head.append(s); }
// Shared behaviour for the three prototypes. Each design supplies window.THEME = { home(h), card(p, h), tabs? }.
(() => {
  const D = window.DATA, T = window.THEME, KEY = 'orouba-proto-' + T.id;
  const app = document.getElementById('app');
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem(KEY + k, JSON.stringify(v));
  let cart = load('cart', []), lastOrder = load('last', null);
  const picked = {};               // product id -> chosen options
  let gov = 0, shot = 0, quiz = [], mode = 'delivery';

  const money = n => `${n.toLocaleString('en-US')} <small>ج.م</small>`;
  const prod = id => D.products.find(p => p.id === id);
  const variantOf = p => {
    const o = picked[p.id] ||= { ...p.variants[0].o };
    return Math.max(0, p.variants.findIndex(v => p.axes.every(a => v.o[a.k] === o[a.k])));
  };
  const from = p => Math.min(...p.variants.map(v => v.price));
  const label = (p, i) => Object.values(p.variants[i].o).join('، ');
  const count = () => cart.reduce((s, l) => s + l.q, 0);
  const total = () => cart.reduce((s, l) => s + prod(l.id).variants[l.v].price * l.q, 0);
  const addBtn = (p, cls = '') => p.variants.length > 1
    ? `<button class="btn add ${cls}" data-quick="${p.id}" aria-haspopup="dialog">أضف للسلة</button>`
    : `<button class="btn add ${cls}" data-add="${p.id}|0">أضف للسلة</button>`;
  const partners = () => `<div class="partners">${D.partners.map(s => `<img loading="lazy" src="${s}" alt="شعار عميل للعروبة">`).join('')}</div>`;
  const h = { D, money, prod, from, addBtn, partners, lastOrder: () => lastOrder, img: D.img };

  const options = p => p.axes.map(a => `<fieldset class="opts"><legend>${a.label}</legend>${a.values.map(val =>
    `<button type="button" class="chip" data-opt="${p.id}|${a.k}|${val}" aria-pressed="${(picked[p.id] || p.variants[0].o)[a.k] === val}">${val}</button>`).join('')}</fieldset>`).join('');

  const views = {
    home: () => T.home(h),
    shop: cat => {
      cat ||= 'all';
      const list = D.products.filter(p => cat === 'all' || p.cat === cat);
      const search = T.search ? '<label class="search">ابحث عن منتج<input type="search" id="q" autocomplete="off"></label>' : '';
      return `<section class="wrap"><h1>المتجر</h1>${search}<nav class="cats" aria-label="التصنيفات">${D.cats.map(([k, n]) =>
        `<a class="chip" href="#/shop/${k}" ${k === cat ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
        <div class="grid">${list.map(p => T.card(p, h)).join('')}</div></section>`;
    },
    p: id => {
      const p = prod(id) || D.products[0], i = variantOf(p), v = p.variants[i];
      const shots = [['من الأمام', v.img], ['من الجانب', null], ['البن قبل التحضير', null], ['بعد التحضير', D.img.pour]];
      const cur = shots[shot];
      return `<article class="wrap product">
        <div class="gallery">
          <div class="main">${cur[1] ? `<img src="${cur[1]}" alt="${p.name} ${cur[0]}">` : `<div class="need"><b>صورة مطلوبة</b><span>${cur[0]}</span></div>`}</div>
          <div class="thumbs">${shots.map((s, k) => `<button data-shot="${k}" aria-pressed="${k === shot}">${s[1] ? `<img src="${s[1]}" alt="">` : '<i>＋</i>'}<span>${s[0]}</span></button>`).join('')}</div>
        </div>
        <div class="info">
          <a class="back" href="#/shop/${p.cat}">${D.cats.find(c => c[0] === p.cat)[1]}</a>
          <h1>${p.name}</h1><p class="desc">${p.desc}</p>
          <p class="price">${money(v.price)}</p>
          ${options(p)}
          <div class="ship"><label for="gov">التوصيل إلى</label><select id="gov">${D.gov.map((g, k) => `<option value="${k}" ${k === gov ? 'selected' : ''}>${g[0]}</option>`).join('')}</select>
            <p><b>يصلك ${D.gov[gov][1]}</b><br>تكلفة الشحن تظهر هنا حسب المحافظة · الدفع عند الاستلام</p></div>
          <div class="buy"><button class="btn add" data-add="${p.id}|${i}">أضف للسلة</button><a class="btn ghost" href="tel:15708">اطلب بالتليفون</a></div>
          <section class="reviews"><h2>تقييمات العملاء</h2><p>لسه مفيش تقييمات. كن أول من يقيّم بعد ما تجرّب.</p></section>
        </div></article>
        <section class="wrap"><h2>جرّب كمان</h2><div class="grid">${D.products.filter(x => x.id !== p.id && x.cat !== 'tools').slice(0, 3).map(x => T.card(x, h)).join('')}</div></section>`;
    },
    quiz: () => {
      const Q = [
        ['بتحب فنجانك إزاي؟', [['خفيف وهادي', 'فاتح'], ['متوازن', 'وسط'], ['تقيل وقوي', 'غامق']]],
        ['سادة ولا محوج؟', [['سادة، طعم البن بس', 'سادة'], ['محوج بالحبهان', 'محوج']]],
        ['بتدوّر على إيه؟', [['التوليفة اليومية', 'orouba'], ['حاجة مخصوصة', 'special']]]];
      if (quiz.length < 3) {
        const [q, a] = Q[quiz.length];
        return `<section class="wrap quiz"><p class="step">سؤال ${quiz.length + 1} من 3</p><progress max="3" value="${quiz.length}"></progress><h1>${q}</h1>
          <div class="answers">${a.map(([t, val]) => `<button data-quiz="${val}">${t}</button>`).join('')}</div>
          ${quiz.length ? '<button class="link" data-quizback>السؤال اللي فات</button>' : ''}</section>`;
      }
      const [roast, spice, id] = quiz, p = prod(id);
      picked[id] = { roast, spice };
      const i = variantOf(p);
      return `<section class="wrap quiz result"><p class="step">قهوتك</p><h1>${p.name}<br><em>${spice}، تحميص ${roast}</em></h1>
        <img src="${p.variants[i].img}" alt="${p.name}"><p class="price">${money(p.variants[i].price)}</p>
        <button class="btn add" data-add="${id}|${i}">أضف للسلة</button><a class="btn ghost" href="#/p/${id}">التفاصيل</a>
        <button class="link" data-quizreset>ابدأ من الأول</button></section>`;
    },
    cart: () => !cart.length
      ? `<section class="wrap empty"><h1>السلة فاضية</h1><p>ابدأ باختيار بنّك.</p><a class="btn" href="#/shop">روح للمتجر</a><a class="btn ghost" href="#/quiz">اختار قهوتك</a></section>`
      : `<section class="wrap checkout"><h1>السلة وإتمام الطلب</h1>
        <ul class="lines">${cart.map((l, k) => { const p = prod(l.id), v = p.variants[l.v]; return `<li><img src="${v.img}" alt=""><div><b>${p.name}</b><span>${label(p, l.v)}</span>
          <div class="qty"><button data-qty="${k}|1" aria-label="زوّد">+</button><output>${l.q}</output><button data-qty="${k}|-1" aria-label="قلّل">−</button></div></div><p>${money(v.price * l.q)}</p></li>`; }).join('')}</ul>
        <form id="order">
          <div class="modes" role="group" aria-label="طريقة الاستلام"><button type="button" class="chip" data-mode="delivery" aria-pressed="${mode === 'delivery'}">توصيل للبيت</button><button type="button" class="chip" data-mode="pickup" aria-pressed="${mode === 'pickup'}">استلام من فرع</button></div>
          <label>الاسم *<input required autocomplete="name"></label>
          <label>رقم الموبايل *<input required type="tel" inputmode="tel" pattern="01[0-9]{9}" title="11 رقم يبدأ بـ 01" autocomplete="tel"></label>
          ${mode === 'delivery'
            ? `<label>المحافظة *<select id="gov">${D.gov.map((g, k) => `<option value="${k}" ${k === gov ? 'selected' : ''}>${g[0]}</option>`).join('')}</select></label><label>العنوان *<input required autocomplete="street-address"></label><p class="note">يصلك ${D.gov[gov][1]}</p>`
            : `<label>الفرع *<select>${D.branches.map(b => `<option>${b[0]}</option>`).join('')}</select></label><p class="note">هنكلمك لما الطلب يبقى جاهز</p>`}
          <p class="total"><span>الإجمالي قبل الشحن</span><b>${money(total())}</b></p>
          <p class="note">الدفع كاش عند الاستلام</p>
          <button class="btn add">أكّد الطلب</button></form></section>`,
    done: () => `<section class="wrap empty"><h1>طلبك وصل</h1><p>ده نموذج تجريبي، مفيش طلب اتبعت فعلاً.</p><a class="btn" href="#/">الرئيسية</a></section>`,
    branches: () => `<section class="wrap"><h1>12 فرع قريبين منك</h1>${['القاهرة والجيزة', 'المحافظات'].map(area => `<h2>${area}</h2><div class="branches">${D.branches.filter(b => b[3] === area).map(b =>
      `<div class="branch"><h3>${b[0]}</h3><p>${b[1]}</p><div>${(b[2].length ? b[2] : ['15708']).map(n => `<a href="tel:${n}">${n}</a>`).join('')}<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent('بن العروبة ' + b[1])}">الاتجاهات</a></div></div>`).join('')}</div>`).join('')}</section>`,
    story: () => `<section class="wrap story"><h1>من 1945</h1><img src="${D.img.pour}" alt="صب القهوة في فنجان العروبة">
      <p>من أكتر من 80 سنة والعروبة في البن: تحميص وطحن وتعبئة، وفروع في القاهرة والمحافظات.</p><h2>عملاء بيثقوا فينا</h2>${partners()}</section>`
  };

  function quickSheet(id) {
    const p = prod(id), i = variantOf(p), d = document.getElementById('sheet');
    d.innerHTML = `<form method="dialog"><button class="close" aria-label="إغلاق">✕</button></form><h2>${p.name}</h2>${options(p)}<p class="price">${money(p.variants[i].price)}</p><button class="btn add" data-add="${id}|${i}">أضف للسلة</button>`;
    d.dataset.id = id;
    if (!d.open) d.showModal();
  }
  function toast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = `<span>${msg}</span><a href="#/cart">عرض السلة</a>`;
    t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3500);
  }
  function badges() { document.querySelectorAll('[data-count]').forEach(e => { e.textContent = count(); e.hidden = !count(); }); }
  function render(keep) {
    const [, name = '', arg] = location.hash.split('/');
    const y = scrollY;
    app.innerHTML = (views[name || 'home'] || views.home)(arg);
    document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('data-on', a.dataset.nav === (name || 'home')));
    badges(); scrollTo(0, keep ? y : 0);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, sheet = document.getElementById('sheet');
    if (d.add) {                  // "id|variant", or several joined by commas for a box
      const items = d.add.split(',').map(x => x.split('|'));
      items.forEach(([id, v]) => {
        const line = cart.find(l => l.id === id && l.v === +v);
        line ? line.q++ : cart.push({ id, v: +v, q: 1 });
      });
      save('cart', cart); sheet.open && sheet.close(); badges();
      toast(items.length > 1 ? 'البوكس اتضاف للسلة' : `اتضاف للسلة: ${prod(items[0][0]).name}`);
    } else if (d.quick) quickSheet(d.quick);
    else if (d.opt) {
      const [id, k, val] = d.opt.split('|');
      variantOf(prod(id)); picked[id][k] = val;
      sheet.open ? quickSheet(sheet.dataset.id) : render(true);
    } else if (d.shot) { shot = +d.shot; render(true); }
    else if (d.qty) {
      const [k, s] = d.qty.split('|').map(Number);
      cart[k].q += s; if (cart[k].q < 1) cart.splice(k, 1);
      save('cart', cart); render(true);
    } else if (d.mode) { mode = d.mode; render(true); }
    else if (d.quiz) { quiz.push(d.quiz); render(); }
    else if ('quizback' in d) { quiz.pop(); render(); }
    else if ('quizreset' in d) { quiz = []; render(); }
    else if ('reorder' in d && lastOrder) { cart = lastOrder.map(l => ({ ...l })); save('cart', cart); location.hash = '#/cart'; }
  });
  document.addEventListener('input', e => {
    if (e.target.id !== 'q') return;
    const q = e.target.value.trim();
    document.querySelectorAll('.grid .card').forEach(c => { c.hidden = !c.querySelector('h3').textContent.includes(q); });
  });
  document.addEventListener('change', e => { if (e.target.id === 'gov') { gov = +e.target.value; render(true); } });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'order') return;
    e.preventDefault(); lastOrder = cart; save('last', lastOrder); cart = []; save('cart', cart); location.hash = '#/done';
  });
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', () => { shot = 0; document.getElementById('sheet').close(); render(); });
  render();
})();

document.body.insertAdjacentHTML('afterbegin', '<p style="background:#fff3cd;color:#3d2c00;text-align:center;font-size:13px;padding:4px 8px;margin:0">نموذج تجريبي للعرض، مش الموقع الرسمي. مفيش طلبات بتتبعت.</p>');
