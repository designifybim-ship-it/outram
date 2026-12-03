/* Outram dashboard: exact A4 PDFs made on the device.

   Used on iPad, iPhone and Mac Safari. There, the browser's own print adds margins and a web-address footer,
   shrinks the page, and turns the faded corner pattern into a flat grey box, so a PDF shared from the print
   screen looks nothing like the laptop's. Here, the browser lays each page out from the same styles at the
   same 210 mm width the laptop prints at, draws it as a picture, and the pages go into a true A4 PDF.
   The finished PDF can be shared (WhatsApp, Print, Mail, Files) or saved. */
(function () {
  "use strict";
  var me = document.currentScript ? document.currentScript.src : "";
  var BASE = me ? me.slice(0, me.lastIndexOf("/") + 1) : "";
  var PAT_DOC = BASE + "vendor/pat-doc.png?v=1";
  var PAT_LETTER = BASE + "vendor/pat-letter.png?v=1";
  var PR = 2.5;                    /* 240 dpi */
  var A4W = 595.28, A4H = 841.89;  /* points */
  var PAGE_W = 794;                /* 210 mm in CSS px: the width the laptop prints at */
  var last = null, thumb = "";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fileName(name) {
    var n = String(name || "Outram document").replace(/[\\/:*?"<>|#%]+/g, "-").replace(/\s+/g, " ").trim();
    return (n || "Outram document").slice(0, 120) + ".pdf";
  }

  /* ---------- the styles: exactly the ones a laptop prints with ---------- */
  var cssCache = null;
  function asDataUrl(u) {
    return fetch(u).then(function (r) { if (!r.ok) throw new Error("A picture for the PDF didn't load."); return r.blob(); }).then(function (b) {
      return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(b); });
    });
  }
  async function allCss() {
    if (cssCache) return cssCache;
    var css = "";
    var nodes = document.querySelectorAll('style, link[rel="stylesheet"]');   /* in page order, as the browser applies them */
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.tagName === "STYLE") { css += n.textContent + "\n"; continue; }
      /* theme.css only styles the dashboard screen; printed documents never use it */
      if (/(^|\/)theme\.css/.test(n.getAttribute("href") || "")) continue;
      var r = await fetch(n.href);
      if (!r.ok) throw new Error("The document styles didn't load.");
      css += (await r.text()) + "\n";
    }
    var patDoc = await asDataUrl(PAT_DOC), patLetter = await asDataUrl(PAT_LETTER);
    css += "html,body,#print{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}" +
      "body{margin:0!important;height:auto!important;background:#fff!important}" +
      "#print{display:block!important;width:" + PAGE_W + "px}" +
      /* the faded corner patterns as exact pictures of themselves: every device draws these the same */
      ".doc .pat{background:url(" + patDoc + ") 0 0/100% 100% no-repeat!important;-webkit-mask:none!important;mask:none!important;opacity:1!important}" +
      ".lt-pat{background:url(" + patLetter + ") 0 0/100% 100% no-repeat!important;opacity:1!important}";
    if (css.indexOf("]]>") >= 0) css = css.split("]]>").join("]] >");
    cssCache = css;
    return css;
  }

  /* ---------- measuring: lay the pages out in a 210 mm-wide frame to find where each one starts ---------- */
  function makeFrame(css, printHtml) {
    return new Promise(function (resolve, reject) {
      var f = document.createElement("iframe");
      f.setAttribute("aria-hidden", "true");
      f.tabIndex = -1;
      f.style.cssText = "position:fixed;left:-12000px;top:0;width:" + PAGE_W + "px;height:1123px;border:0;pointer-events:none";
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; reject(new Error("The page took too long to get ready.")); } }, 20000);
      f.onload = function () {
        if (done) return;
        var d = f.contentDocument;
        var imgs = Array.prototype.slice.call(d.images).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; });
        Promise.all([d.fonts && d.fonts.ready ? d.fonts.ready : null].concat(imgs)).then(function () {
          if (done) return; done = true; clearTimeout(t); resolve(f);
        });
      };
      /* format-detection: iPhone would otherwise turn phone and account numbers into underlined links */
      f.srcdoc = '<!DOCTYPE html><html style="-webkit-text-size-adjust:100%;text-size-adjust:100%"><head><meta charset="utf-8">' +
        '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><style>' + css + "</style></head><body>" +
        '<div id="print">' + printHtml + "</div></body></html>";
      document.body.appendChild(f);
    });
  }

  /* ---------- drawing: the browser lays each page out from the same styles inside a picture ---------- */
  function loadSvg(svg) {
    return new Promise(function (resolve, reject) {
      var i = new Image();
      i.onload = function () { resolve(i); };
      i.onerror = function () { reject(new Error("A page couldn't be drawn.")); };
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var diag = [];   /* what happened on each try, shown if the PDF can't be made */
  async function drawOne(css, printX, top, w, h, page) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      '<foreignObject x="0" y="0" width="' + w + '" height="' + h + '">' +
      '<body xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:' + w + 'px;-webkit-text-size-adjust:100%;text-size-adjust:100%"><style><![CDATA[' + css + "]]></style>" +
      '<div style="transform:translateY(' + (-top) + 'px)">' + printX + "</div></body></foreignObject></svg>";
    var img = await loadSvg(svg);
    /* keep the picture attached to the page while drawing: iPhone Safari can skip laying out a detached one */
    img.setAttribute("aria-hidden", "true");
    img.style.cssText = "position:fixed;left:0;top:0;width:" + w + "px;height:" + h + "px;opacity:0.01;pointer-events:none;z-index:-1";
    document.body.appendChild(img);
    try { if (img.decode) await img.decode(); } catch (e) {}
    var c = document.createElement("canvas");
    c.width = Math.round(w * PR); c.height = Math.round(h * PR);
    var x = c.getContext("2d");
    if (!x) { img.remove(); throw new Error("This device ran out of memory for the PDF."); }
    /* Safari can leave out fonts and pictures (like the faded corner pattern) the first times it draws a picture
       like this. Draw again with growing pauses until the page shows and two draws in a row come out the same. */
    var waits = [0, 120, 250, 500, 900, 1500, 2500], prev = -1, ok = false, best = -1;
    for (var i = 0; i < waits.length; i++) {
      if (waits[i]) await wait(waits[i]);
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      var sc = ink(c);
      if (sc > best) best = sc;
      if (sc > 0 && prev > 0 && Math.abs(sc - prev) <= prev * 0.0005 && i >= 2) { ok = true; break; }
      prev = sc;
    }
    if (!ok && best > 0 && !looksBlank(c)) ok = true;   /* drawn, just still settling: keep the last draw */
    diag.push("p" + page + (ok ? ":ok@" + i : ":blank x" + waits.length));
    img.remove();
    return c;
  }
  /* how much is drawn on the page: grows as fonts and pictures arrive */
  function ink(c) {
    var s = document.createElement("canvas"); s.width = 200; s.height = Math.round(200 * c.height / c.width);
    var x = s.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, s.width, s.height);
    x.drawImage(c, 0, 0, s.width, s.height);
    var px = x.getImageData(0, 0, s.width, s.height).data, t = 0;
    for (var i = 0; i < px.length; i += 4) t += 765 - px[i] - px[i + 1] - px[i + 2];
    s.width = 0;
    return t;
  }

  function looksBlank(c) {
    var s = document.createElement("canvas"); s.width = 120; s.height = 170;
    var x = s.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 120, 170);
    x.drawImage(c, 0, 0, 120, 170);
    var px = x.getImageData(0, 0, 120, 170).data, dark = 0;
    for (var i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] < 735) dark++;
    s.width = 0;
    return dark < 20;   /* nothing at all drawn on the page */
  }
  function toJpeg(c) {
    return new Promise(function (resolve, reject) {
      if (c.toBlob) c.toBlob(function (b) { if (!b) { reject(new Error("Couldn't save a page.")); return; } (b.arrayBuffer ? b.arrayBuffer() : new Response(b).arrayBuffer()).then(function (a) { resolve(new Uint8Array(a)); }, reject); }, "image/jpeg", 0.92);
      else { var d = atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]), u = new Uint8Array(d.length); for (var i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); resolve(u); }
    });
  }
  /* A page taller than A4 (a long letter) carries on onto the next sheet, as it does when printed on the laptop.
     Cut only where a whole row is blank, so no line of text is split. */
  function split(c) {
    var w = c.width, h = c.height, ph = Math.round(w * A4H / A4W);
    if (h <= ph + 3) return [c];
    var x = c.getContext("2d"), out = [], y = 0;
    while (y < h - 3) {
      var end = Math.min(h, y + ph), cut = end;
      if (end < h) {
        cut = -1;
        for (var r = end - 1; r > y + ph * 0.6; r--) {
          var row = x.getImageData(0, r, w, 1).data, white = true;
          for (var i = 0; i < row.length; i += 16) if (row[i] + row[i + 1] + row[i + 2] < 750) { white = false; break; }
          if (white) { cut = r; break; }
        }
        if (cut < 0) cut = end;
      }
      var p = document.createElement("canvas"); p.width = w; p.height = ph;
      var px = p.getContext("2d"); px.fillStyle = "#fff"; px.fillRect(0, 0, w, ph);
      px.drawImage(c, 0, y, w, cut - y, 0, 0, w, cut - y);
      out.push(p); y = cut;
    }
    return out;
  }
  /* Pictures from the website (/images/...) can't be loaded inside the drawing, so put them into the page itself first */
  async function embedPictures(d) {
    var imgs = Array.prototype.slice.call(d.querySelectorAll("#print img"));
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i], src = im.getAttribute("src") || "";
      if (!src || /^data:/i.test(src)) continue;
      try { im.setAttribute("src", await asDataUrl(im.src)); } catch (e) { /* leave it; the page still prints without it */ }
    }
    await Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; }));
  }
  async function drawPages(css, f) {
    var d = f.contentDocument, pr = d.getElementById("print");
    await embedPictures(d);
    var pages = Array.prototype.slice.call(d.querySelectorAll("#print .doc, #print .lt-print .lt-page"));
    if (!pages.length) pages = [pr];
    /* links iPhone may have added around phone or account numbers */
    Array.prototype.slice.call(d.querySelectorAll("#print a[x-apple-data-detectors]")).forEach(function (a) {
      while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a);
      a.parentNode.removeChild(a);
    });
    /* a letter always fits one A4 page: if it runs over here, use the next tighter size, as the editor does */
    Array.prototype.slice.call(d.querySelectorAll("#print .lt-print .lt-page")).forEach(function (p) {
      var lv = p.classList.contains("fit2") ? 2 : p.classList.contains("fit1") ? 1 : 0;
      while (lv < 2 && p.getBoundingClientRect().height > 1123.5) {
        lv++; p.classList.remove("fit1", "fit2"); p.classList.add("fit" + lv); diag.push("fit" + lv);
      }
    });
    var base = pr.getBoundingClientRect().top;
    var firstTop = pages[0] === pr ? 0 : pages[0].getBoundingClientRect().top - base;
    var out = [];
    for (var i = 0; i < pages.length; i++) {
      var r = pages[i].getBoundingClientRect();
      var w = PAGE_W, h = Math.max(1, Math.ceil(r.height)), printX, top;
      if (pages[i] === pr) { printX = new XMLSerializer().serializeToString(pr); top = 0; }
      else {
        /* only this page goes into the drawing: a fifth of the work for a 5-page agreement, so the iPhone doesn't run short */
        var idx = i, clone = pr.cloneNode(true);
        Array.prototype.slice.call(clone.querySelectorAll(".doc, .lt-print .lt-page")).forEach(function (p, k) { if (k !== idx) p.parentNode.removeChild(p); });
        printX = new XMLSerializer().serializeToString(clone);
        top = firstTop;
      }
      var c = await drawOne(css, printX, top, w, h, i + 1);
      if (looksBlank(c)) { c.width = 0; await wait(800); c = await drawOne(css, printX, top, w, h, i + 1); }
      if (looksBlank(c)) { c.width = 0; throw new Error("A page came out blank."); }
      if (i === 0) { var tb = document.createElement("canvas"); tb.width = 150; tb.height = Math.round(150 * c.height / c.width); tb.getContext("2d").drawImage(c, 0, 0, tb.width, tb.height); thumb = tb.toDataURL("image/jpeg", 0.8); tb.width = 0; }
      var parts = split(c);
      for (var k = 0; k < parts.length; k++) {
        out.push({ bytes: await toJpeg(parts[k]), w: parts[k].width, h: parts[k].height });
        if (parts[k] !== c) { parts[k].width = 0; parts[k].height = 0; }
      }
      c.width = 0; c.height = 0;   /* free the memory before the next page */
    }
    return out;
  }

  /* ---------- a plain PDF: one A4 page per picture ---------- */
  function utf16hex(s) {
    var h = "FEFF";
    for (var i = 0; i < s.length; i++) h += ("000" + s.charCodeAt(i).toString(16)).slice(-4).toUpperCase();
    return "<" + h + ">";
  }
  function buildPdf(imgs, title) {
    var enc = new TextEncoder(), parts = [], len = 0, offs = [];
    function add(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function begin(n) { offs[n] = len; add(n + " 0 obj\n"); }
    var n = imgs.length, info = 3 + n * 3, size = info + 1;
    add(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 226, 227, 207, 211, 10])); /* %PDF-1.4 + binary marker */
    begin(1); add("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    var kids = []; for (var i = 0; i < n; i++) kids.push((3 + i * 3) + " 0 R");
    begin(2); add("<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>\nendobj\n");
    for (i = 0; i < n; i++) {
      var im = imgs[i], pg = 3 + i * 3, ct = pg + 1, xo = pg + 2;
      /* fit the picture on the page: full A4 when it is A4-shaped, otherwise as large as fits, centred at the top */
      var s = Math.min(A4W / im.w, A4H / im.h), dw = im.w * s, dh = im.h * s;
      var dx = (A4W - dw) / 2, dy = A4H - dh;
      if (Math.abs(dw - A4W) < 2 && Math.abs(dh - A4H) < 2) { dw = A4W; dh = A4H; dx = 0; dy = 0; }
      var stream = "q " + dw.toFixed(2) + " 0 0 " + dh.toFixed(2) + " " + dx.toFixed(2) + " " + dy.toFixed(2) + " cm /Im0 Do Q\n";
      begin(pg); add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + A4W + " " + A4H + "] /Resources << /XObject << /Im0 " + xo + " 0 R >> >> /Contents " + ct + " 0 R >>\nendobj\n");
      begin(ct); add("<< /Length " + enc.encode(stream).length + " >>\nstream\n" + stream + "endstream\nendobj\n");
      begin(xo); add("<< /Type /XObject /Subtype /Image /Width " + im.w + " /Height " + im.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + im.bytes.length + " >>\nstream\n");
      add(im.bytes); add("\nendstream\nendobj\n");
    }
    begin(info); add("<< /Title " + utf16hex(String(title || "")) + " /Producer (Outram dashboard) >>\nendobj\n");
    var xref = len, x = "xref\n0 " + size + "\n0000000000 65535 f \n";
    for (i = 1; i < size; i++) x += ("000000000" + offs[i]).slice(-10) + " 00000 n \n";
    add(x + "trailer\n<< /Size " + size + " /Root 1 0 R /Info " + info + " 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    return new Blob(parts, { type: "application/pdf" });
  }

  /* ---------- what the person sees ---------- */
  function canShareFile(file) {
    try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { return false; }
  }
  function ready() {
    var L = last, pages = L.pages + (L.pages === 1 ? " page" : " pages");
    var share = canShareFile(L.file);
    var body = (L.thumb ? '<img src="' + L.thumb + '" alt="First page of the PDF" style="float:right;width:96px;margin:0 0 8px 14px;border:1px solid var(--line,#e5e0d4);border-radius:4px">' : "") +
      '<p style="margin:0 0 6px"><b>' + esc(L.fileName) + "</b></p>" +
      '<p style="margin:0;color:var(--mut,#666)">' + pages + ", A4, exactly as it prints from the laptop." +
      (share ? " Share sends it to WhatsApp, Print, Mail or Files." : "") + "</p>";
    var foot = '<button class="btn" onclick="closeM()">Close</button>' +
      '<a class="btn" style="text-decoration:none" href="' + L.url + '" download="' + esc(L.fileName) + '" target="_blank" rel="noopener">Save PDF</a>' +
      (share ? '<button class="btn y" onclick="OutramPDF.share()">Share</button>' : '<button class="btn y" onclick="OutramPDF.open()">Open PDF</button>');
    window.modal("Your PDF is ready", "invoice", body, foot);
  }
  function failed(msg) {
    window.modal("Couldn't make the PDF", "invoice",
      '<p style="margin:0">' + esc(msg || "Something went wrong.") + " You can still print it the usual way.</p>" +
      '<p style="margin:10px 0 0;font-size:12px;color:var(--mut,#777)">Details for Ariel: ' + esc((navigator.userAgent.match(/(iPhone|iPad|Macintosh)[^)]*\)/) || [""])[0].slice(0, 60) + " · " + diag.join(" ")) + "</p>",
      '<button class="btn" onclick="closeM()">Close</button><button class="btn y" onclick="closeM();OutramPDF.nativePrint()">Print instead</button>');
  }

  var busy = false;
  async function make(name) {
    if (busy) return;
    busy = true;
    var pr = document.getElementById("print");
    var html = pr ? pr.innerHTML : "";
    if (last && last.url) { try { URL.revokeObjectURL(last.url); } catch (e) {} }
    last = null; diag = []; thumb = "";
    window.modal("Making your PDF", "invoice", '<p style="margin:0">One moment…</p>', "");
    var f = null;
    try {
      var css = await allCss();
      f = await makeFrame(css, html);
      var imgs = await drawPages(css, f);
      var blob = buildPdf(imgs, name);
      var fn = fileName(name);
      var file;
      try { file = new File([blob], fn, { type: "application/pdf" }); } catch (e) { file = blob; }
      last = { name: name, fileName: fn, blob: blob, file: file, url: URL.createObjectURL(blob), pages: imgs.length, thumb: thumb, diag: diag.slice() };
      ready();
    } catch (e) {
      failed(e && e.message);
    } finally {
      if (f && f.parentNode) f.parentNode.removeChild(f);
      busy = false;
    }
  }
  function open() {
    if (!last) return;
    var w = window.open(last.url, "_blank");
    if (!w && window.toast) window.toast("Allow pop-ups to open the PDF, or tap Save PDF");
  }
  function share() {
    if (!last) return;
    if (!canShareFile(last.file)) { open(); return; }
    navigator.share({ files: [last.file], title: last.name }).catch(function (e) {
      if (e && e.name === "AbortError") return;   /* the person closed the share menu */
      open();
    });
  }
  function nativePrint() {
    var shown = false;
    try { shown = document.execCommand("print", false, null); } catch (e) { shown = false; }
    if (!shown) window.print();
  }

  window.OutramPDF = { make: make, share: share, open: open, nativePrint: nativePrint, _build: buildPdf, _frame: function (h) { return allCss().then(function (c) { return makeFrame(c, h); }); }, get diag() { return diag.slice(); }, get last() { return last; } };
})();
