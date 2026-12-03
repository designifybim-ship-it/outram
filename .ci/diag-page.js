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
  css += 'body{margin:0!important;height:auto!important;background:#fff!important}#print{display:block!important;width:794px}';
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
  out.letter = dump(f, '.lt-page'); f.remove();
  printAgreement(DBx.bookings[0].id, false);
  f = await frame(caught.html);
  const docs = f.contentDocument.querySelectorAll('#print .doc');
  out.agreementPages = [...docs].map(e => Math.round(e.getBoundingClientRect().height * 10) / 10);
  out.agreement1 = dump(f, '#print .doc'); f.remove();
  return out;
})()
