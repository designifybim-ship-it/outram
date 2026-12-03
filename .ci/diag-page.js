// Runs inside the dashboard page. Builds the same hidden 794px frame the PDF maker uses and reports
// the size and text metrics of every element on the letter and agreement pages.
(async () => {
  const caught = {};
  window.doPrint = (html, name) => { caught.html = html; caught.name = name; };
  const DBx = eval('DB');
  const out = { ua: navigator.userAgent, dpr: devicePixelRatio, vw: innerWidth };
  let css = '';
  for (const n of document.querySelectorAll('style, link[rel="stylesheet"]')) {
    if (n.tagName === 'STYLE') { css += n.textContent + '\n'; continue; }
    if (/(^|\/)theme\.css/.test(n.getAttribute('href') || '')) continue;
    css += (await (await fetch(n.href)).text()) + '\n';
  }
  css += 'body{margin:0!important;height:auto!important;background:#fff!important}#print{display:block!important;width:794px}' + (window.__diagExtraCss || '');
  const frame = (html) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-12000px;top:0;width:794px;height:1123px;border:0';
    f.onload = async () => { const d = f.contentDocument; if (d.fonts) await d.fonts.ready; await new Promise(r => setTimeout(r, 300)); res(f); };
    f.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + css + '</style></head><body><div id="print">' + html + '</div></body></html>';
    document.body.appendChild(f);
  });
  const dump = (f, sel) => {
    const d = f.contentDocument, w = f.contentWindow, root = d.querySelector(sel);
    if (!root) return null;
    const base = root.getBoundingClientRect();
    const rows = [];
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
      const r = el.getBoundingClientRect(), cs = w.getComputedStyle(el);
      rows.push([el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
        Math.round((r.top - base.top) * 10) / 10, Math.round(r.height * 10) / 10, Math.round(r.width * 10) / 10,
        cs.fontSize, cs.lineHeight, cs.fontFamily.slice(0, 30), cs.display, (el.childElementCount ? '' : (el.textContent || '').trim().slice(0, 24))]);
    }
    return { height: base.height, rows };
  };
  const l = DBx.letters.find(x => x.kind !== 'email') || DBx.letters[0];
  l.design = Object.assign({}, l.design, { head: 'bar', ink: 'color' });
  LT.printSaved(l.id);
  let f = await frame(caught.html);
  out.letter = dump(f, '.lt-page');
  // draw the letter page as a picture in several ways and see where its footer lands (laptop: 1048px)
  if (window.__diagVariants) {
    const d = f.contentDocument, pr = d.getElementById('print'), page = d.querySelector('.lt-page');
    const W = 794, H = Math.ceil(page.getBoundingClientRect().height) + 200;
    const inlineCs = (props) => { const cl = pr.cloneNode(true); const src = [pr, ...pr.querySelectorAll('*')], dst = [cl, ...cl.querySelectorAll('*')];
      src.forEach((el, i) => { const cs = f.contentWindow.getComputedStyle(el); props.forEach(pp => dst[i].style.setProperty(pp, cs.getPropertyValue(pp), 'important')); }); return new XMLSerializer().serializeToString(cl); };
    const plain = new XMLSerializer().serializeToString(pr);
    const V = {
      A_current: [css + 'html,body,#print{-webkit-text-size-adjust:100%!important}', plain],
      B_all_none: [css + '*{-webkit-text-size-adjust:none!important;text-size-adjust:none!important}', plain],
      C_inline_lh: [css + 'html,body,#print{-webkit-text-size-adjust:100%!important}', inlineCs(['line-height'])],
      D_inline_fs_lh: [css + '*{-webkit-text-size-adjust:none!important}', inlineCs(['font-size', 'line-height'])],
      F_maxheight: [css + '*{max-height:999999px}', plain],
    };
    out.variants = {};
    for (const [k, [cc, body]] of Object.entries(V)) {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '"><body xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:' + W + 'px;-webkit-text-size-adjust:100%"><style><![CDATA[' + cc.split(']]>').join(']] >') + ']]></style>' + body + '</body></foreignObject></svg>';
      const img = new Image();
      try { await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error('load')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }
      catch (e) { out.variants[k] = { err: e.message }; continue; }
      document.body.appendChild(img); img.style.cssText = 'position:fixed;left:0;top:0;opacity:.01;width:' + W + 'px;height:' + H + 'px';
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      let r = null;
      for (const ms of [0, 250, 600]) {
        await new Promise(z => setTimeout(z, ms));
        x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
        const px = x.getImageData(0, 0, W, H).data; let footTop = -1, lastText = -1, sig = -1;
        for (let y = 0; y < H; y++) { let dark = 0; for (let xx = 0; xx < W; xx += 2) { const i = (y * W + xx) * 4; if (px[i] + px[i + 1] + px[i + 2] < 150) dark++; }
          if (dark > W * 0.35 && footTop < 0) { footTop = y; break; } if (dark > 0) lastText = y; }
        r = { footTop, lastText };
      }
      img.remove(); out.variants[k] = r;
    }
  }
  f.remove();
  printAgreement(DBx.bookings[0].id, false);
  f = await frame(caught.html);
  const docs = f.contentDocument.querySelectorAll('#print .doc');
  out.agreementPages = [...docs].map(e => Math.round(e.getBoundingClientRect().height * 10) / 10);
  out.tsa = f.contentWindow.getComputedStyle(f.contentDocument.documentElement).webkitTextSizeAdjust;
  out.agreement1 = dump(f, '#print .doc'); f.remove();
  // how big the same line of text draws inside an SVG picture vs in the frame
  const probe = '<div id="pp" style="font:13.4px/19px Poppins;width:700px;white-space:nowrap">Our records show that invoice INV-0001 is now overdue. We contacted</div>' +
    '<div style="font:13.4px/19px Poppins;width:300px">one two three four five six seven eight nine ten eleven twelve thirteen fourteen</div>';
  f = await frame(probe);
  const pd = f.contentDocument;
  const rr = pd.createRange(); rr.selectNodeContents(pd.getElementById('pp'));
  out.probeFrame = { textW: Math.round(rr.getBoundingClientRect().width * 10) / 10, fs: f.contentWindow.getComputedStyle(pd.getElementById('pp')).fontSize, h2: Math.round(pd.getElementById('pp').nextSibling.getBoundingClientRect().height * 10) / 10 };
  const W = 794, H = 200;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '"><body xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:' + W + 'px"><style><![CDATA[' + css.split(']]>').join(']] >') + ']]></style><div id="print">' + probe + '</div></body></foreignObject></svg>';
  const img = new Image();
  await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  document.body.appendChild(img); img.style.cssText = 'position:fixed;left:0;top:0;opacity:.01';
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  let ext = null;
  for (const ms of [0, 200, 500, 1000]) {
    await new Promise(r => setTimeout(r, ms));
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
    const px = x.getImageData(0, 0, W, H).data; let minX = W, maxX = -1, maxY1 = -1, maxY = -1;
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const i = (y * W + xx) * 4; if (px[i] + px[i + 1] + px[i + 2] < 600) { if (y < 22) { if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; } if (y > maxY) maxY = y; } }
    ext = { firstLineInkW: maxX - minX, lastInkY: maxY, ms };
  }
  img.remove(); f.remove();
  out.probeSvg = ext;
  return out;
})()
