// "Change theme" tab and drawer, shown on every design. Isolated in a shadow root so no design can restyle it.
(() => {
  const root = new URL('../', document.currentScript.src);
  const themes = [
    ['التوليفة', 'h/', '#f58a1f', '#1d120c'],
    ['المتجر العربي', 'd/', '#ffffff', '#c2530f'],
    ['مزاج ذهبي', 'e/', '#c9a164', '#3a2317'],
    ['البوكس', 'f/', '#0b4a40', '#d9600f'],
    ['العنابي', 'g/', '#5c1524', '#ffffff'],
    ['مودرن بسيط', 'previous/', '#111110', '#ffffff'],
    ['غامق فاخر', 'previous/v2/', '#1b100a', '#e8a04c'],
    ['جريء وملون', 'previous/v3/', '#ff8a1f', '#1b98d5'],
    ['كلاسيكي هادي', 'previous/v4/', '#f4ecdf', '#a9702f']];
  const here = decodeURIComponent(location.pathname).replace(/[^/]*$/, '');
  const base = decodeURIComponent(root.pathname);
  const current = here.slice(base.length);

  // Keep the visitor on the same kind of page when the theme changes.
  const single = !current.startsWith('previous');
  const page = single
    ? (location.hash.split('/')[1] || 'home')
    : (location.pathname.split('/').pop().replace('.html', '') || 'index');
  const target = dir => {
    const toSingle = !dir.startsWith('previous');
    if (toSingle) {
      const route = { shop: 'shop', branches: 'branches', about: 'story', story: 'story' }[page];
      return new URL(dir + 'index.html' + (route ? '#/' + route : ''), root).href;
    }
    const file = { shop: 'shop', branches: 'branches', story: 'about', about: 'about' }[page] || 'index';
    return new URL(dir + file + '.html', root).href;
  };

  const host = document.createElement('div');
  const s = host.attachShadow({ mode: 'open' });
  s.innerHTML = `<style>
    :host{all:initial}
    *{box-sizing:border-box;margin:0;padding:0;font-family:Tajawal,system-ui,sans-serif}
    .open{position:fixed;left:0;top:58%;z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:52px;padding:10px 6px;border:2px solid #fff;border-left:0;border-radius:0 16px 16px 0;background:#1d120c;color:#fff;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px #0005}
    .wheel{width:24px;height:24px;border-radius:50%;background:conic-gradient(#f58a1f,#c4175c,#1b98d5,#0b4a40,#c9a164,#f58a1f);border:2px solid #fff}
    dialog{position:fixed;inset:0 auto 0 0;margin:0;width:min(320px,86vw);height:100%;max-height:100%;border:0;background:#fff;color:#1d120c;direction:rtl;overflow-y:auto;box-shadow:12px 0 40px #0004}
    dialog::backdrop{background:#0008}
    dialog[open]{animation:in .25s ease-out}
    @keyframes in{from{transform:translateX(-100%)}}
    @media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}
    header{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#fff;border-bottom:1px solid #eee}
    h2{font-size:20px;font-weight:800}
    .x{width:44px;height:44px;border:0;border-radius:50%;background:#f3efea;color:#1d120c;font-size:18px;cursor:pointer}
    nav{display:grid;gap:8px;padding:14px}
    a{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border:2px solid #eee7df;border-radius:14px;color:inherit;text-decoration:none;font-size:17px;font-weight:700}
    a[aria-current]{border-color:#c2530f;background:#fff4ec}
    i{width:36px;height:36px;flex:none;border-radius:50%;border:1px solid #0002;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%)}
    a span{margin-right:auto;font-size:12px;color:#b24a0a}
    .all{justify-content:center;border-style:dashed}
    button:focus-visible,a:focus-visible{outline:3px solid #1b98d5;outline-offset:2px}
  </style>
  <button class="open" aria-haspopup="dialog" aria-label="غيّر الثيم"><i class="wheel"></i>الثيم</button>
  <dialog aria-label="اختار الثيم" dir="rtl">
    <header><h2>اختار الثيم</h2><button class="x" aria-label="إغلاق">✕</button></header>
    <nav>${themes.map(([name, dir, a, b]) => `<a href="${target(dir)}" ${dir === current ? 'aria-current="page"' : ''}><i style="--a:${a};--b:${b}"></i>${name}${dir === current ? '<span>الحالي</span>' : ''}</a>`).join('')}
      <a class="all" href="${new URL('index.html', root).href}">صفحة كل النماذج</a></nav>
  </dialog>`;
  const dialog = s.querySelector('dialog');
  s.querySelector('.open').addEventListener('click', () => {
    // Links are refreshed on open so they follow the page the visitor is on now.
    if (single) {
      const route = location.hash.split('/')[1];
      s.querySelectorAll('a[href]:not(.all)').forEach(a => {
        const u = new URL(a.href);
        if (!u.pathname.includes('/previous/')) u.hash = ['shop', 'branches', 'story'].includes(route) ? '#/' + route : '';
        else u.pathname = u.pathname.replace(/[^/]*$/, ({ shop: 'shop', branches: 'branches', story: 'about' }[route] || 'index') + '.html');
        a.href = u.href;
      });
    }
    dialog.showModal();
  });
  s.querySelector('.x').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.composedPath()[0] === dialog) dialog.close(); });
  document.body.append(host);
})();
