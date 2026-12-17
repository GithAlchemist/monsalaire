// Layout check of the comparison home page: overlapping text and text sticking out of its cell, on phones (WebKit,
// Safari's engine), a tablet and a desktop, every detail row open and the table scrolled to start, middle and end.
// Usage: dev server on port 3151; in a folder outside the repo, `npm i playwright-core` and
// `npx playwright-core install webkit`; then, from the repo, `NODE_PATH=<that folder>/node_modules node
// docs/tools/check-layout.cjs [base-url]`. Prints "clean" per case, or what overlaps.

const { webkit, devices } = require('playwright-core');
const cases = [['iPhone 13 Pro Max'], ['iPhone SE'], ['iPhone 13 Pro Max', 'en'], ['iPhone 13 Pro Max', 'fr', 'dark'], ['w320'], ['t768'], ['d1440']];
const urls = ['/#salaire=150000&famille=marie&enfants=2', '/#salaire=2000000', '/#salaire=300000&sens=net'];
(async () => {
  const b = await webkit.launch();
  for (const [dev, lang = 'fr', scheme = 'light'] of cases) {
    const D = dev === 't768' ? { viewport: { width: 768, height: 1024 } } : dev === 'd1440' ? { viewport: { width: 1440, height: 900 } } : dev === 'w320' ? { ...devices['iPhone SE'], viewport: { width: 320, height: 640 } } : devices[dev];
    const ctx = await b.newContext({ ...D, locale: lang === 'en' ? 'en-GB' : 'fr-FR', colorScheme: scheme });
    const p = await ctx.newPage();
    for (const u of urls) {
      const url = (process.argv[2] || 'http://localhost:3151') + (lang === 'en' ? '/en' + u.slice(1) : u);
      await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
      for (const bt of await p.$$('.cmp-exp th button')) await bt.click();
      const tog = await p.$('.cmp-more-toggle'); if (tog && (await tog.isVisible())) await tog.click();
      await p.waitForTimeout(400);
      const sc = await p.$('.cmp-scroll');
      const max = await sc.evaluate((e) => e.scrollWidth - e.clientWidth);
      const res = new Set();
      for (const x of [0, max / 2, max]) {
        await sc.evaluate((e, x) => e.scrollTo({ left: x, behavior: 'instant' }), x); await p.waitForTimeout(150);
        const r = await p.evaluate(() => {
          const out = [];
          const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('.sr-only,[hidden]'); };
          const leaves = [...document.querySelectorAll('main *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
          const clipOf = (e) => { // visible box: intersection with scroll container and sticky column
            let r = e.getBoundingClientRect(); const sc = e.closest('.cmp-scroll');
            if (sc) { const s = sc.getBoundingClientRect(); const st = sc.querySelector('.cmp-corner').getBoundingClientRect();
              const inSticky = e.closest('tbody th, .cmp-corner');
              const left = inSticky ? s.left : Math.max(s.left, st.right);
              r = { left: Math.max(r.left, left), right: Math.min(r.right, s.right), top: r.top, bottom: r.bottom }; }
            return r; };
          const items = leaves.map((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const c = clipOf(e);
            return [e, [...rg.getClientRects()].map((x) => ({ left: Math.max(x.left, c.left), right: Math.min(x.right, c.right), top: x.top, bottom: x.bottom })).filter((x) => x.right - x.left > 2)]; });
          for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
            const [a, ra] = items[i], [c, rc] = items[j];
            if (a.contains(c) || c.contains(a)) continue;
            if (ra.some((x) => rc.some((y) => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 2 && y.top < x.bottom - 2)))
              out.push('"' + a.textContent.trim().slice(0, 25) + '" x "' + c.textContent.trim().slice(0, 25) + '"');
          }
          // text sticking out of its table cell
          for (const e of leaves) { const cell = e.closest('td,th'); if (!cell) continue; const r = e.getBoundingClientRect(), cr = cell.getBoundingClientRect();
            if (r.right > cr.right + 1) out.push('OUT-OF-CELL "' + e.textContent.trim().slice(0, 30) + '" by ' + Math.round(r.right - cr.right)); }
          if (document.documentElement.scrollWidth > innerWidth) out.push('PAGE WIDER ' + document.documentElement.scrollWidth);
          return out;
        });
        r.forEach((x) => res.add(x));
      }
      console.log(`${dev} ${lang} ${scheme} ${u}: ${res.size ? [...res].slice(0, 12).join(' | ') : 'clean'}`);
    }
    await ctx.close();
  }
  await b.close();
})();
