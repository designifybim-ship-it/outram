// Runs the Outram dashboard in real WebKit (Apple's browser engine) and checks the on-device PDF maker.
import { webkit, devices } from 'playwright';
import fs from 'fs';
const out = 'ci-out'; fs.mkdirSync(out, { recursive: true });
const VARIANTS = async () => {
  const res = {};
  let css = '';
  for (const n of document.querySelectorAll('style, link[rel="stylesheet"]')) {
    if (n.tagName === 'STYLE') { css += n.textContent + '\n'; continue; }
    if (/theme\.css/.test(n.getAttribute('href') || '')) continue;
    css += (await (await fetch(n.href)).text()) + '\n';
  }
  css += 'body{margin:0!important;height:auto!important;background:#fff!important}#print{display:block!important;width:794px}';
  const html = document.getElementById('print').innerHTML;
  const d = document.implementation.createHTMLDocument(''); const pr = d.createElement('div'); pr.id = 'print'; pr.innerHTML = html; d.body.appendChild(pr);
  const printX = new XMLSerializer().serializeToString(pr);
  const W = 794, H = 1123;
  const bs = getComputedStyle(document.body);
  const bodyFont = `font-family:${bs.fontFamily.replace(/"/g, "'")};color:${bs.color};font-size:${bs.fontSize};line-height:${bs.lineHeight}`;
  const noFonts = css.replace(/@font-face\s*\{[^}]*\}/g, '');
  const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${inner}</foreignObject></svg>`;
  const V = {
    hello: wrap(`<div xmlns="http://www.w3.org/1999/xhtml" style="font:40px sans-serif;color:#000;padding:40px;background:#fff">Hello foreignObject</div>`),
    current_bodyroot: wrap(`<body xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:${W}px"><style><![CDATA[${css}]]></style><div style="transform:translateY(0px)">${printX}</div></body>`),
    divroot: wrap(`<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;background:#fff;${bodyFont}"><style><![CDATA[${css}]]></style>${printX}</div>`),
    divroot_nofonts: wrap(`<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;background:#fff;${bodyFont}"><style><![CDATA[${noFonts}]]></style>${printX}</div>`),
    divroot_nocss: wrap(`<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;background:#fff">${printX}</div>`),
    css_only_text: wrap(`<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;background:#fff;${bodyFont}"><style><![CDATA[${css}]]></style><p style="font-size:40px;padding:40px">Big CSS, simple text</p></div>`),
  };
  const draw = async (name, svg, mode) => {
    const t0 = performance.now(); const r = { svgKB: Math.round(svg.length / 1024), mode };
    try {
      const img = new Image();
      let url;
      if (mode === 'blob') url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      else url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      if (mode === 'indom') { img.style.cssText = 'position:fixed;left:-5000px;top:0;width:794px;height:1123px'; document.body.appendChild(img); }
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error('img onerror')); setTimeout(() => bad(new Error('img load timeout')), 20000); img.src = url; });
      try { if (img.decode) await img.decode(); } catch (e) { r.decodeErr = String(e); }
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
      const px1 = x.getImageData(0, 0, W, H).data; let d1 = 0; for (let i = 0; i < px1.length; i += 16) if (px1[i] + px1[i + 1] + px1[i + 2] < 600) d1++;
      await new Promise(z => setTimeout(z, 400));
      x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
      const px = x.getImageData(0, 0, W, H).data; let dark = 0; for (let i = 0; i < px.length; i += 16) if (px[i] + px[i + 1] + px[i + 2] < 600) dark++;
      r.darkFirstDraw = d1; r.dark = dark; r.ms = Math.round(performance.now() - t0);
      const s = document.createElement('canvas'); s.width = 397; s.height = 561; s.getContext('2d').drawImage(c, 0, 0, 397, 561); r.png = s.toDataURL('image/png');
      try { await new Promise((ok, bad) => c.toBlob(b => b ? ok() : bad(new Error('toBlob null')), 'image/jpeg', .9)); r.toBlob = 'ok'; } catch (e) { r.toBlob = String(e); }
      if (mode === 'indom') img.remove();
    } catch (e) { r.err = String(e && e.message || e); }
    res[name + (mode ? '_' + mode : '')] = r;
  };
  for (const [k, v] of Object.entries(V)) await draw(k, v, '');
  await draw('divroot', V.divroot, 'blob');
  await draw('divroot', V.divroot, 'indom');
  await draw('current_bodyroot', V.current_bodyroot, 'blob');
  return res;
};
const results = {};
for (const [name, dev] of [['iphone', devices['iPhone 14']], ['ipad', devices['iPad (gen 7)']]]) {
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ ...dev });
  const page = await ctx.newPage();
  const logs = []; page.on('console', m => logs.push(m.type() + ': ' + m.text().slice(0, 300))); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8080/manage-knpmu9fi/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(2000);
  await page.click('#lg-preview'); await page.waitForTimeout(2000);
  const ua = await page.evaluate(() => navigator.userAgent);
  const sfp = await page.evaluate(() => document.documentElement.classList.contains('sfp'));
  await page.evaluate(() => printDoc(DB.docs.find(d => d.type === 'invoice').id));
  await page.waitForFunction(() => { const h = document.querySelector('#modal h3'); return h && /ready|Couldn/.test(h.textContent); }, null, { timeout: 120000 }).catch(() => {});
  const title = await page.evaluate(() => document.querySelector('#modal h3') && document.querySelector('#modal h3').textContent);
  const msg = await page.evaluate(() => document.querySelector('#modal .mb') && document.querySelector('#modal .mb').textContent);
  await page.screenshot({ path: `${out}/${name}-modal.png` });
  if (/ready/.test(title || '')) {
    const b64 = await page.evaluate(() => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(OutramPDF.last.blob); }));
    fs.writeFileSync(`${out}/${name}-invoice.pdf`, Buffer.from(b64, 'base64'));
  }
  await page.evaluate(() => { try { closeM(); } catch (e) {} });
  const v = await page.evaluate(VARIANTS);
  for (const [k, val] of Object.entries(v)) { if (val.png) { fs.writeFileSync(`${out}/${name}-${k}.png`, Buffer.from(val.png.split(',')[1], 'base64')); delete val.png; } }
  results[name] = { ua, sfp, title, msg, variants: v, logs: logs.slice(0, 60) };
  await browser.close();
}
results.webkitVersion = webkit.name();
fs.writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
