// Layout check of the comparison home page: overlapping text and text sticking out of its cell, on current phones
// (iPhone and Galaxy), tablets and a desktop, every detail row open and the table (shown from 641 px; phones get
// cards) scrolled to start, middle and end. Engine: WebKit (Safari's) by default, `--chromium` for Chrome's.
// Usage: dev server on port 3151; in a folder outside the repo, `npm i playwright-core` and
// `npx playwright-core install webkit chromium`; then, from the repo, `NODE_PATH=<that folder>/node_modules node
// docs/tools/check-layout.cjs [base-url] [--chromium]`. Prints "clean" per case, or what overlaps.

const { webkit, chromium } = require('playwright-core');
const engine = process.argv.includes('--chromium') ? chromium : webkit;
const base = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'http://localhost:3151';
// CSS viewport sizes. Phones: touch, high density.
const phone = (w, h, dpr = 3) => ({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
const sizes = {
  'iPhone SE': phone(375, 667, 2),
  'iPhone 16': phone(393, 852),
  'iPhone 16 Pro Max': phone(440, 956),
  'Galaxy S24': phone(360, 780),
  'Galaxy S24 Ultra': phone(384, 832, 3.75),
  'Galaxy A55': phone(412, 915, 2.6),
  w320: phone(320, 640, 2),
  'iPad mini': { viewport: { width: 744, height: 1133 }, deviceScaleFactor: 2, hasTouch: true },
  'iPad Air': { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, hasTouch: true },
  'iPad Air landscape': { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true },
  'Galaxy Tab S9': { viewport: { width: 800, height: 1280 }, deviceScaleFactor: 2, hasTouch: true },
  d1440: { viewport: { width: 1440, height: 900 } },
};
const cases = [...Object.keys(sizes).map((d) => [d]), ['iPhone 16', 'en'], ['Galaxy S24', 'fr', 'dark'], ['iPad Air', 'en', 'dark']];
const urls = ['/#salaire=150000&famille=marie&enfants=2', '/#salaire=2000000', '/#salaire=300000&sens=net'];
(async () => {
  const b = await engine.launch();
  for (const [dev, lang = 'fr', scheme = 'light'] of cases) {
    const D = sizes[dev];
    const ctx = await b.newContext({ ...D, locale: lang === 'en' ? 'en-GB' : 'fr-FR', colorScheme: scheme });
    const p = await ctx.newPage();
    for (const u of urls) {
      const url = base + (lang === 'en' ? '/en' + u.slice(1) : u);
      await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
      for (const bt of await p.$$('.cmp-exp th button')) if (await bt.isVisible()) await bt.click();
      const tog = await p.$('.cmp-more-toggle'); if (tog && (await tog.isVisible())) await tog.click();
      await p.waitForTimeout(400);
      const sc = await p.$('.cmp-scroll');
      const max = sc && (await sc.isVisible()) ? await sc.evaluate((e) => e.scrollWidth - e.clientWidth) : 0;
      const res = new Set();
      for (const x of max ? [0, max / 2, max] : [0]) {
        if (max) await sc.evaluate((e, x) => e.scrollTo({ left: x, behavior: 'instant' }), x); await p.waitForTimeout(150);
        const r = await p.evaluate(() => {
          const out = [];
          const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('.sr-only,[hidden]') && !(e.closest('details:not([open])') && !e.closest('summary')); }; // a closed <details> keeps its answer laid out but unseen
          const leaves = [...document.querySelectorAll('main *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
          const clipOf = (e) => { // visible box: intersection with scroll container and sticky column
            let r = e.getBoundingClientRect(); const sc = e.closest('.cmp-scroll');
            if (sc && sc.offsetParent) { const s = sc.getBoundingClientRect(); const st = sc.querySelector('.cmp-corner').getBoundingClientRect();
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
      console.log(`${dev} ${lang} ${scheme} ${u}${max ? '' : ' (cards)'}: ${res.size ? [...res].slice(0, 12).join(' | ') : 'clean'}`);
    }
    await ctx.close();
  }
  await b.close();
})();
