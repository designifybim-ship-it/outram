/* Outram dashboard: Letters & emails.
   A template gallery (pick, preview, start from blank) and a block editor:
   left rail (Add, Fill in, Design), page in the middle, settings on the right.
   On tablets the panels slide over the page; on phones they open as sheets from the bottom,
   and in phone landscape they open from the side so the page keeps its height. */
(function () {
  "use strict";
  const LT = (window.LT = {});
  const TPL = () => window.LT_TEMPLATES || [];
  const CATS = () => window.LT_CATS || { letter: [], email: [] };
  const SITE = "https://outramsolutions.com";
  const PAGE_W = { letter: 794, email: 680 };
  const g = { kind: "letter", cat: "All", q: "", tab: "tpl" };
  let ed = null;

  /* ---------- small helpers ---------- */
  const h = (s) => esc(s);
  const nid = () => "b" + Math.random().toString(36).slice(2, 9);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const daysBetween = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
  const svgI = (p, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    add: svgI('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
    fill: svgI('<path d="M4 7h10M4 12h7M4 17h6"/><path d="M15 15l5-5 2 2-5 5h-2z"/>'),
    design: svgI('<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.6-9-7.6z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="7.8" r="1.2"/>'),
    undo: svgI('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    redo: svgI('<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>'),
    back: svgI('<path d="M15 18l-6-6 6-6"/>'),
    eye: svgI('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    print: svgI('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
    more: svgI('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'),
    up: svgI('<path d="M12 19V5M6 11l6-6 6 6"/>', 16),
    down: svgI('<path d="M12 5v14M6 13l6 6 6-6"/>', 16),
    dup: svgI('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', 16),
    del: svgI('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', 16),
    x: svgI('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: svgI('<path d="M12 5v14M5 12h14"/>', 16),
    h: svgI('<path d="M5 5v14M19 5v14M5 12h14"/>', 26),
    p: svgI('<path d="M4 6h16M4 10h16M4 14h16M4 18h10"/>', 26),
    img: svgI('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>', 26),
    btn: svgI('<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M8 12h8"/>', 26),
    hr: svgI('<path d="M3 12h18"/><path d="M8 7h8M8 17h8" opacity=".35"/>', 26),
    sp: svgI('<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>', 26),
    facts: svgI('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 4v16"/>', 26),
    sig: svgI('<path d="M3 17c3-1 4-7 6-7s1 6 3 6 2-3 4-3 2 2 5 2"/><path d="M3 21h18"/>', 26),
    sign2: svgI('<path d="M3 18h7M14 18h7"/><path d="M4 14c1.5-1 2-4 3-4s.5 3 2 3M15 14c1.5-1 2-4 3-4s.5 3 2 3"/>', 26),
    desk: svgI('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', 18),
    mob: svgI('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', 18),
    b: "<b>B</b>", i: "<i>I</i>", u: "<u>U</u>",
    ul: svgI('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', 18),
    link: svgI('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 18),
    al: svgI('<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', 18),
    ac: svgI('<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', 18),
    ar: svgI('<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>', 18),
    field: svgI('<path d="M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2"/>', 18),
    search: svgI('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 18),
    mail: svgI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    wa: svgI('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>'),
    copy: svgI('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    dl: svgI('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    letter: svgI('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>', 30),
    email: svgI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', 30)
  };

  /* ---------- merge fields ---------- */
  const AUTO = ["Today", "Customer name", "Customer first name", "Customer address", "Customer phone", "Customer email",
    "Mixer", "Mixer serial", "Rental start", "Rental end", "Days rented", "Site address", "Daily rate", "Delivery fee", "Booking total",
    "Invoice number", "Invoice date", "Invoice total", "Amount paid", "Amount owed", "Due date", "Days overdue", "Payment status",
    "Business name", "Your name", "Business phone", "Business email", "Business address", "Website", "TIN", "Bank details", "Cash payments"];
  const GROUP = (f) => f.startsWith("Customer") ? "Customer" : /^(Mixer|Rental|Days rented|Site|Daily|Delivery fee|Booking)/.test(f) ? "Booking" :
    /^(Invoice|Amount|Due|Days overdue|Payment status)/.test(f) ? "Invoice" : AUTO.includes(f) ? "Your business" : "Type in";
  function ctxOf(doc) {
    const f = doc.fill || {};
    const d = f.d ? DB.docs.find((x) => x.id === f.d) : null;
    const b = f.b ? DB.bookings.find((x) => x.id === f.b) : (d && d.bookingId ? DB.bookings.find((x) => x.id === d.bookingId) : null);
    const c = f.c ? cust(f.c) : (b ? cust(b.customerId) : (d ? cust(d.customerId) : null));
    return { c, b, d, date: f.date };
  }
  function auto(name, X) {
    const s = DB.settings, { c, b, d } = X;
    const t = d ? docTotals(d) : null, m = b ? mixer(b.mixerId) : null;
    switch (name) {
      case "Today": return fd(X.date || today());
      case "Customer name": return c ? c.name : "";
      case "Customer first name": return c ? String(c.name || "").replace(/^Sample:\s*/, "").split(" ")[0] : "";
      case "Customer address": return c ? [c.address, c.parish].filter(Boolean).join(", ") : "";
      case "Customer phone": return c ? c.phone || "" : "";
      case "Customer email": return c ? c.email || "" : "";
      case "Mixer": return m ? m.name + (m.model ? ", " + m.model : "") : "";
      case "Mixer serial": return m ? m.serial || "" : "";
      case "Rental start": return b ? fd(b.start) : "";
      case "Rental end": return b ? fd(b.end) : "";
      case "Days rented": return b ? String(days(b.start, b.end)) : "";
      case "Site address": return b ? [b.site, b.parish].filter(Boolean).join(", ") : "";
      case "Daily rate": return b ? money(b.rate) : "";
      case "Delivery fee": return b ? money(b.fee) : "";
      case "Booking total": return b ? money(days(b.start, b.end) * num(b.rate) + num(b.fee)) : "";
      case "Invoice number": return d ? d.no || "" : "";
      case "Invoice date": return d ? fd(d.date) : "";
      case "Invoice total": return t ? money(t.total) : "";
      case "Amount paid": return t ? money(t.paid) : "";
      case "Amount owed": return t ? money(t.bal) : "";
      case "Due date": return d && d.due ? fd(d.due) : "";
      case "Days overdue": return d && d.due && d.due < today() ? String(daysBetween(d.due, today())) : "";
      case "Payment status": return t ? (t.bal <= 0.004 ? "Paid in full" : t.paid ? "Part paid, " + money(t.bal) + " outstanding" : "Not yet paid") : "";
      case "Business name": return s.business || "";
      case "Your name": return s.owner || "";
      case "Business phone": return s.phone || "";
      case "Business email": return s.email || "";
      case "Business address": return s.address || "";
      case "Website": return s.website || "";
      case "TIN": return s.tin || "";
      case "Bank details": return [s.bank + (s.branch ? ", " + s.branch : ""), "Account name: " + s.acctName, "Account number: " + s.acctNo + (s.acctType ? " (" + s.acctType + ")" : "")].join("\n");
      case "Cash payments": return s.cashNote || "";
    }
    return "";
  }
  const FIXEDF = ["Business name", "Your name", "Business phone", "Business email", "Business address", "Website", "TIN", "Bank details", "Cash payments"];
  function val(doc, name, X) {
    if (FIXEDF.includes(name)) return auto(name, X || ctxOf(doc));
    const v = (doc.vals || {})[name];
    if (v != null && String(v).trim() !== "") return String(v);
    return auto(name, X || ctxOf(doc));
  }
  function fieldsUsed(doc) {
    const out = [], seen = new Set();
    const scan = (s) => String(s || "").replace(/\{\{([^}]{1,48})\}\}/g, (m, n) => { n = n.trim(); if (!seen.has(n)) { seen.add(n); out.push(n); } return m; });
    if (doc.kind === "email") { scan(doc.subject); scan(doc.preheader); }
    doc.blocks.forEach((b) => { scan(b.html); scan(b.text); scan(b.url); scan(b.name); scan(b.title); scan(b.left); scan(b.right); scan(b.label); (b.rows || []).forEach((r) => { scan(r[0]); scan(r[1]); }); });
    return out;
  }
  /* mode: edit = chips you can click, out = filled (blank line if empty), thumb = chips, text = plain */
  function fillStr(s, doc, X, mode) {
    return String(s || "").replace(/\{\{([^}]{1,48})\}\}/g, (m, n) => {
      n = n.trim();
      const v = val(doc, n, X);
      if (mode === "text") return v || "[" + n + "]";
      if (mode === "mc") return n === "Customer first name" && !(doc.vals || {})[n] ? "*|FNAME|*" : (v ? h(v).replace(/\n/g, "<br>") : "[" + h(n) + "]");
      if (mode === "edit") return `<span class="ltf${v ? " on" : ""}" contenteditable="false" data-f="${h(n)}" title="${h(n)}">${v ? h(v).replace(/\n/g, "<br>") : h(n)}</span>`;
      if (mode === "thumb") return v && GROUP(n) === "Your business" ? h(v).replace(/\n/g, "<br>") : `<span class="ltf">${h(n)}</span>`;
      return v ? h(v).replace(/\n/g, "<br>") : `<span class="lt-blank">${h(n)}</span>`;
    });
  }

  /* ---------- clean pasted / typed HTML down to what letters need ---------- */
  function clean(html) {
    const t = document.createElement("template");
    t.innerHTML = html;
    const walk = (node) => {
      let out = "";
      node.childNodes.forEach((k, i) => {
        if (k.nodeType === 3) { out += h(k.nodeValue).replace(/ /g, " "); return; }
        if (k.nodeType !== 1) return;
        const tg = k.tagName;
        if (tg === "SPAN" && k.classList.contains("ltf")) { out += "{{" + (k.dataset.f || "").replace(/[{}]/g, "") + "}}"; return; }
        if (tg === "BR") { out += "<br>"; return; }
        const inner = walk(k);
        if (tg === "B" || tg === "STRONG") out += inner ? "<b>" + inner + "</b>" : "";
        else if (tg === "I" || tg === "EM") out += inner ? "<i>" + inner + "</i>" : "";
        else if (tg === "U") out += inner ? "<u>" + inner + "</u>" : "";
        else if (tg === "A") { const hr = k.getAttribute("href") || ""; out += /^(https?:|mailto:|tel:|\{\{)/.test(hr) ? `<a href="${h(hr)}">${inner}</a>` : inner; }
        else if (tg === "UL" || tg === "OL") out += `<${tg.toLowerCase()}>${inner}</${tg.toLowerCase()}>`;
        else if (tg === "LI") out += "<li>" + inner + "</li>";
        else if (tg === "DIV" || tg === "P") out += (out && !/<br>$/.test(out) && !/<\/(ul|ol)>$/.test(out) ? "<br>" : "") + inner;
        else out += inner;
      });
      return out;
    };
    return walk(t.content).replace(/(<br>)+$/, "");
  }

  /* ---------- rendering ---------- */
  function blockHTML(b, doc, X, mode) {
    const F = (s) => fillStr(s, doc, X, mode === "edit" ? "edit" : mode);
    const ed = mode === "edit";
    const ce = (k, cls, html) => ed ? `<div class="${cls}" contenteditable="true" spellcheck="true" data-k="${k}">${html}</div>` : `<div class="${cls}">${html}</div>`;
    const al = ` style="text-align:${b.align === "c" ? "center" : b.align === "r" ? "right" : "left"}"`;
    switch (b.t) {
      case "h": return `<div class="lt-h lt-h-${b.size || "l"}"${al}>${ce("html", "lt-tx", F(b.html))}</div>`;
      case "p": return `<div class="lt-p${b.size === "s" ? " lt-small" : ""}"${al}>${ce("html", "lt-tx", F(b.html))}</div>`;
      case "img": {
        const src = b.src ? (b.src.startsWith("/") && mode === "mc" ? SITE + b.src : b.src) : "";
        const w = `width:${b.w || 100}%;`, mar = b.align === "l" ? "margin-right:auto" : b.align === "r" ? "margin-left:auto" : "margin:0 auto";
        return src ? `<div class="lt-img" style="${w}${mar}"><img src="${h(src)}" alt="${h(b.label || "")}" style="height:${b.h || 220}px"></div>`
          : `<div class="lt-img lt-ph" style="${w}${mar};height:${b.h || 220}px">${I.img}<b>${h(b.label || "Image")}</b><span>${ed ? "Tap to choose a photo" : "Image placeholder"}</span></div>`;
      }
      case "btn": return `<div class="lt-btnw"${al}><span class="lt-btn lt-btn-${b.style || "y"}">${F(b.text)}</span></div>`;
      case "hr": return `<div class="lt-hr"></div>`;
      case "sp": return `<div class="lt-sp" style="height:${b.h || 16}px"></div>`;
      case "facts": return `<table class="lt-facts">${(b.rows || []).map((r, i) => `<tr><th>${ed ? `<span contenteditable="true" data-k="r${i}c0">${F(r[0])}</span>` : F(r[0])}</th><td>${ed ? `<span contenteditable="true" data-k="r${i}c1">${F(r[1])}</span>` : F(r[1])}</td></tr>`).join("")}</table>`;
      case "sig": return `<div class="lt-sig">${b.line ? '<div class="lt-sigline"></div>' : ""}<b>${F(b.name)}</b><span>${F(b.title)}</span></div>`;
      case "signlines": return `<div class="lt-sign2"><div><div class="lt-sigline"></div><b>${F(b.left)}</b><span>Signature and date</span></div><div><div class="lt-sigline"></div><b>${F(b.right)}</b><span>Signature and date</span></div></div>`;
    }
    return "";
  }
  function headHTML(doc, X, mode) {
    const s = DB.settings, d = doc.design || {};
    if (doc.kind === "email") {
      const dark = d.head !== "white";
      return `<div class="lt-ehead ${dark ? "dark" : "light"}" style="${dark ? "" : "border-bottom:4px solid " + h(d.accent || "#FFC000")}">${dark ? (typeof LOGO_LIGHT !== "undefined" ? uLogoOnDark() : "") : uLogo()}</div>`;
    }
    if (d.head === "none") return "";
    const v = d.ink === "bw" ? "w" : d.head === "band" ? "b" : d.head === "yellow" ? "k" : "w";
    const row = (n, t) => t ? `<span class="lt-cr">${cic(n, v)}<span>${h(t)}</span></span>` : "";
    const contact = `<div class="lt-contact"><div class="lt-cl">${row("location", s.address)}</div><div class="lt-cl">${row("phone", s.phone)}${row("email", s.email)}</div><div class="lt-cl">${row("globe", s.website)}</div></div>`;
    const oneLine = `<div class="lt-cl wrap">${row("location", s.address)}${row("phone", s.phone)}${row("email", s.email)}${row("globe", s.website)}</div>`;
    if (d.head === "clean") return `<div class="lt-head clean"><div class="lt-logo cl">${uLogo()}</div><div class="lt-contact cl">${[s.address, [s.phone, s.email].filter(Boolean).join("  ·  "), s.website].filter(Boolean).map((t) => `<div>${h(t)}</div>`).join("")}</div></div><div class="lt-crule"><i></i></div>`;
    if (d.head === "centre") return `<div class="lt-head centre"><div class="lt-logo">${uLogo()}</div><div class="lt-contact">${oneLine}</div></div><div class="lt-rule" style="background:var(--acc,#FFC000)"></div>`;
    if (d.head === "band") return `<div class="lt-head band"><div class="lt-logo sm">${d.ink === "bw" ? uLogo() : uLogoOnDark()}</div>${contact}</div><div class="lt-bandstrip"></div>`;
    if (d.head === "yellow") return `<div class="lt-head yband"><div class="lt-logo sm">${uLogo()}</div>${contact}</div><div class="lt-gap"></div>`;
    if (d.head === "side") return `<div class="lt-sidebar"></div><div class="lt-head sidest"><div class="lt-logo">${uLogo()}</div>${contact}</div><div class="lt-gap"></div>`;
    if (d.head === "minimal") return `<div class="lt-head minimal"><div class="lt-logo xs">${uLogo()}</div><div class="lt-contact">${oneLine}</div></div><div class="lt-rule k"></div>`;
    if (d.head === "line") return `<div class="lt-head line"><div class="lt-logo sm">${uLogo()}</div>${contact}</div><div class="lt-rule" style="background:var(--acc,#FFC000)"></div>`;
    return `<div class="lt-head"><div class="lt-pat"></div><div class="lt-logo">${uLogo()}</div>${contact}</div><div class="lt-bar"></div>`;
  }
  function footHTML(doc, mode) {
    const s = DB.settings, d = doc.design || {};
    if (doc.kind === "email") {
      return `<div class="lt-efoot"><b>${h(s.business)}</b><br>${h(s.address)} · ${h(s.phone)}<br><a>${h(s.website)}</a><br><span class="lt-unsub">You're getting this email because you signed up at ${h(s.website)}. <u>Unsubscribe</u></span></div>`;
    }
    if (d.head === "none") return "";
    if (d.head === "clean") return `<div class="lt-foot3"><b>We bring the mixer. You build the dream.</b><span>${[s.business, s.phone, s.website, s.tin ? "TIN " + s.tin : ""].filter(Boolean).map(h).join("  ·  ")}</span></div>`;
    if (["centre", "side", "minimal"].includes(d.head)) return `<div class="lt-foot2"><b>${h(s.business)}</b><span class="lt-cr">${cic("phone", "w")}<span>${h(s.phone)}</span></span><span class="lt-cr">${cic("email", "w")}<span>${h(s.email)}</span></span>${s.tin ? `<span>TIN ${h(s.tin)}</span>` : ""}</div>`;
    const fv = d.ink === "bw" ? "w" : "b";
    return `<div class="lt-foot"><span class="sl">We bring the mixer. You build the dream.</span><span class="lt-cr">${cic("phone", fv)}<span>${h(s.phone)}</span></span><span class="lt-cr">${cic("globe", fv)}<span>${h(s.website || "")}</span></span>${s.tin ? `<span>TIN ${h(s.tin)}</span>` : ""}</div>`;
  }
  /* contact icons: the dashboard's own icons, plus a globe drawn the same way for the website */
  const GLOBE = { w: ["#151515", "#FFC000"], b: ["#FFFFFF", "#FFC000"], k: ["#151515", "#FFFFFF"] };
  function cic(n, v) {
    if (n !== "globe") return ic(n, v);
    const [a, c] = GLOBE[v] || GLOBE.w;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26" class="i" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" stroke="${a}" stroke-width="1.7"/><path d="M12 2c2.8 2.7 4.2 6 4.2 10s-1.4 7.3-4.2 10c-2.8-2.7-4.2-6-4.2-10S9.2 4.7 12 2z" stroke="${a}" stroke-width="1.7"/><path d="M2.6 12h18.8" stroke="${c}" stroke-width="2.2"/></g></svg>`;
  }
  /* letters always fit one A4 page: if the words run long, spacing and text tighten a little (never below 10pt) */
  function fitOf(doc) {
    let m = document.getElementById("ltMeasure");
    if (!m) { m = document.createElement("div"); m.id = "ltMeasure"; m.setAttribute("aria-hidden", "true"); m.style.cssText = "position:absolute;left:-10000px;top:0;width:794px;visibility:hidden;pointer-events:none"; document.body.appendChild(m); }
    m.innerHTML = paperHTML(doc, "out", { nofit: true });
    const p = m.firstElementChild; let r = { cls: "", long: false };
    if (p) {
      p.style.minHeight = "0";
      for (let lv = 0; lv <= 2; lv++) {
        p.classList.remove("fit1", "fit2"); if (lv) p.classList.add("fit" + lv);
        if (p.offsetHeight <= 1118) { r = { cls: lv ? " fit" + lv : "", long: false }; break; }
        if (lv === 2) r = { cls: " fit2", long: true };
      }
    }
    m.innerHTML = ""; return r;
  }
  function refit() {
    if (!ed || ed.doc.kind !== "letter") return;
    const p = document.querySelector("#ledFit .lt-page"); if (!p) return;
    const r = fitOf(ed.doc);
    p.classList.remove("fit1", "fit2"); if (r.cls) p.classList.add(r.cls.trim());
    const w = $("#ledLong"); if (w) w.hidden = !r.long;
    fitCanvas();
  }
  /* logo for dark email header */
  function uLogoOnDark() { return uLogo().replace(/#151515/gi, "#ffffff").replace(/#000000/gi, "#ffffff"); }
  const LHEADS = [["clean", "Clean"], ["bar", "Classic"], ["line", "Simple"], ["centre", "Centred"], ["band", "Black band"], ["yellow", "Yellow band"], ["side", "Side stripe"], ["minimal", "Minimal"], ["none", "No letterhead"]];
  function paperHTML(doc, mode, opts = {}) {
    const X = ctxOf(doc), d = doc.design || {};
    const blocks = doc.blocks.map((b) => mode === "edit"
      ? `<div class="lb lb-${b.t}${ed && ed.sel === b.id ? " sel" : ""}" data-id="${b.id}">${blockHTML(b, doc, X, mode)}${blockTools(b)}</div>`
      : `<div class="lb-o lb-${b.t}">${blockHTML(b, doc, X, mode)}</div>`).join("");
    const font = "Poppins,system-ui,sans-serif";
    const style = `--acc:${doc.kind === "letter" && d.ink === "bw" ? "#151515" : h(d.accent || "#FFC000")};font-family:${font};`;
    if (doc.kind === "email") {
      const pre = opts.pre ? `<div class="lt-pre"><b>${fillStr(doc.subject, doc, X, "text") ? h(fillStr(doc.subject, doc, X, "text")) : ""}</b><span>${h(fillStr(doc.preheader, doc, X, "text"))}</span></div>` : "";
      return `<div class="lt-email${opts.mobile ? " mob" : ""}" style="${style}background:${h(d.bg || "#F4F1EA")}">${pre}<div class="lt-ecard">${headHTML(doc, X, mode)}<div class="lt-ebody">${blocks}${mode === "edit" ? addBar() : ""}</div>${footHTML(doc, mode)}</div></div>`;
    }
    const ft = opts.nofit ? { cls: "" } : fitOf(doc);
    return `<div class="lt-page${d.ink === "bw" ? " bw" : ""} lth-${h(d.head || "bar")}${ft.cls}" style="${style}">${headHTML(doc, X, mode)}<div class="lt-body">${blocks}${mode === "edit" ? addBar() : ""}</div>${footHTML(doc, mode)}</div>`;
  }
  const addBar = () => `<button class="lt-addbar" type="button" data-act="openadd">${I.plus} Add a block</button>`;
  function blockTools(b) {
    return `<div class="lb-tools" contenteditable="false"><span class="lb-name">${{ h: "Title", p: "Text", img: "Image", btn: "Button", hr: "Divider", sp: "Space", facts: "Details", sig: "Signature", signlines: "Signature lines" }[b.t] || "Block"}</span><button data-act="sheet" title="Settings" class="lb-gear">${I.design.replace(/width="20" height="20"/, 'width="16" height="16"')}</button><button data-act="up" title="Move up">${I.up}</button><button data-act="down" title="Move down">${I.down}</button><button data-act="dup" title="Duplicate">${I.dup}</button><button data-act="del" title="Delete">${I.del}</button></div>`;
  }

  /* ---------- gallery page ---------- */
  function allFor(kind) { return TPL().filter((t) => t.kind === kind); }
  V.letters = function () {
    if (g.kind === "email" && g.tab === "tpl") return emailsView();
    const mine = (DB.letters || []).slice().sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));
    const list = allFor(g.kind), cats = CATS()[g.kind];
    const q = g.q.trim().toLowerCase();
    const shown = list.filter((t) => (g.cat === "All" || t.cat === g.cat) && (!q || (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(q)));
    let hh = hdr("Letters & emails", "Ready-made letters and emails with your branding. Pick one, fill in the details, then print it or send it.",
      `<button class="btn y" onclick="LT.start('blank-letter')">${ic("invoice", "k")}Write a letter</button>`);
    hh += tabsHTML(mine.length);
    if (g.tab === "mine") {
      hh += mine.length ? `<div class="lt-mine">${mine.map((d) => {
        const X = ctxOf(d);
        return `<div class="lt-mrow"><button class="lt-mth ${d.kind}" onclick="LT.edit('${d.id}')" aria-label="Open ${h(d.name)}"><div class="lt-sc" data-w="${PAGE_W[d.kind]}">${paperHTML(d, "thumb")}</div></button>
        <div class="lt-mi"><b>${h(d.name)}</b><span>${d.kind === "email" ? "Email" : "Letter"}${X.c ? " · " + h(X.c.name) : ""} · Saved ${fd((d.updated || "").slice(0, 10))}</span></div>
        <div class="lt-ma"><button class="btn sm y" onclick="LT.edit('${d.id}')">Edit</button>${d.kind === "letter" ? `<button class="btn sm ib" title="Print" aria-label="Print" onclick="LT.printSaved('${d.id}')">${I.print}</button>` : `<button class="btn sm ib" title="Copy" aria-label="Copy" onclick="LT.copySaved('${d.id}')">${I.copy}</button>`}<button class="btn sm ib" title="Make a copy" aria-label="Make a copy" onclick="LT.dupSaved('${d.id}')">${I.dup}</button><button class="btn sm ib del" title="Delete" aria-label="Delete" onclick="LT.delSaved('${d.id}')">${I.del}</button></div></div>`;
      }).join("")}</div>` : emptyBox("invoice", "Nothing saved yet. Pick a template, fill it in and tap Save.", `<button class="btn sm y" onclick="LT.go({tab:'tpl'})">See templates</button>`);
      $("#main").innerHTML = hh; LT.fitThumbs(); return;
    }
    hh += `<div class="lt-gal"><aside class="lt-cats">
      <div class="lt-seg" role="group" aria-label="Letters or emails"><button aria-pressed="${g.kind === "letter"}" onclick="LT.go({kind:'letter',cat:'All',q:''})">Letters <span>${allFor("letter").length}</span></button><button aria-pressed="${g.kind === "email"}" onclick="LT.go({kind:'email',cat:'All',q:''})">Emails <span>${(window.LT_EMAILS || []).length}</span></button></div>
      <label class="lt-search">${I.search}<input type="search" placeholder="Search templates" value="${h(g.q)}" oninput="LT.search(this.value)"></label>
      <nav class="lt-catlist">${["All"].concat(cats).map((c) => `<button aria-pressed="${g.cat === c}" onclick="LT.go({cat:'${c.replace(/'/g, "\\'")}'})">${h(c)}<span>${c === "All" ? list.length : list.filter((t) => t.cat === c).length}</span></button>`).join("")}</nav>
    </aside><section class="lt-main"><div class="lt-gtitle"><h2>${g.cat === "All" ? (g.kind === "letter" ? "All letters" : "All emails") : h(g.cat)}</h2><span>${shown.length} template${shown.length === 1 ? "" : "s"}</span></div>
    <div class="lt-grid ${g.kind}">
      ${g.cat === "All" && !q ? `<button class="lt-card lt-blank-card" onclick="LT.start('blank-${g.kind}')"><div class="lt-th ${g.kind}"><div class="lt-blankin">${I.plus}<b>Start from blank</b><span>${g.kind === "letter" ? "Letterhead and signature" : "Header and footer"}</span></div></div><div class="lt-ci"><b>Blank ${g.kind}</b><span>Build your own</span></div></button>` : ""}
      ${shown.map((t) => `<div class="lt-card"><div class="lt-th ${t.kind}" onclick="LT.preview('${t.key}')" role="button" tabindex="0" aria-label="Preview ${h(t.name)}"><div class="lt-sc" data-w="${PAGE_W[t.kind]}">${paperHTML(tplDoc(t), "thumb")}</div>
        <div class="lt-ov"><button class="btn y" onclick="event.stopPropagation();LT.start('${t.key}')">Use template</button><button class="btn" onclick="event.stopPropagation();LT.preview('${t.key}')">${I.eye}Preview</button></div></div>
        <div class="lt-ci"><b>${h(t.name)}</b><span>${h(t.desc)}</span></div></div>`).join("")}
      ${shown.length ? "" : `<div class="lt-none">No templates match “${h(g.q)}”.</div>`}
    </div></section></div>`;
    $("#main").innerHTML = hh;
    LT.fitThumbs();
  };

  function tabsHTML(n) { return `<div class="lt-tabs" role="tablist"><button role="tab" aria-selected="${g.tab === "tpl"}" onclick="LT.go({tab:'tpl'})">Templates</button><button role="tab" aria-selected="${g.tab === "mine"}" onclick="LT.go({tab:'mine',kind:'letter'})">Saved letters <span class="n">${n}</span></button></div>`; }
  /* ---------- emails: plain text to copy into Gmail ---------- */
  const EM = () => window.LT_EMAILS || [];
  const MINE = () => (DB.settings.myEmails = DB.settings.myEmails || []);
  /* the email open in the editor: key is "t3" (built-in), "m<id>" (his own) or "new" */
  const es = { key: "", c: "", q: "", open: false, subj: "", body: "", dirty: false, phone: false };
  /* ---------- signature ---------- */
  const SIGF = /^\s*(\{\{(Your name|Business name|Business phone|Business email|Website|Business address)\}\}[\s·|,]*)+\s*$/;
  function sigCfg() {
    const s = DB.settings, o = s.emailSig || {};
    return { on: o.on !== false, name: o.name != null ? o.name : (s.owner || ""), title: o.title != null ? o.title : "Owner", phone: o.phone != null ? o.phone : (s.phone || ""),
      email: o.email != null ? o.email : (s.email || ""), web: o.web != null ? o.web : String(s.website || "").replace(/^https?:\/\//, ""), logo: o.logo !== false,
      tag: o.tag != null ? o.tag : "Mixer rental · Rent-to-own · Repairs · Asphalt" };
  }
  function sigText(c) {
    c = c || sigCfg();
    return [c.name, [c.title, DB.settings.business].filter(Boolean).join(", "), c.phone ? "Phone/WhatsApp: " + c.phone : "", c.email ? "Email: " + c.email : "", c.web].filter((x) => String(x).trim()).join("\n");
  }
  function sigHTML(c, local) {
    c = c || sigCfg();
    const web = c.web ? (/^https?:/.test(c.web) ? c.web : "https://" + c.web) : "";
    const logo = (local ? "../" : SITE + "/") + "logo-dark.png";
    const row = (k, v, href) => v ? `<tr><td style="padding:1px 10px 1px 0;color:#B57F00;font-weight:bold;font-size:12px;vertical-align:top">${k}</td><td style="padding:1px 0;font-size:13px"><a href="${h(href)}" style="color:#111;text-decoration:none">${h(v)}</a></td></tr>` : "";
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:#111;line-height:1.45">
<tr><td style="font-size:17px;font-weight:bold;color:#111;padding:0">${h(c.name)}</td></tr>
<tr><td style="font-size:13px;color:#6b6b6b;padding:1px 0 0">${h([c.title, DB.settings.business].filter(Boolean).join(" · "))}</td></tr>
<tr><td style="padding:10px 0 8px"><div style="width:56px;height:3px;background:#FFC000;line-height:3px;font-size:0">&nbsp;</div></td></tr>
<tr><td style="padding:0"><table cellpadding="0" cellspacing="0" border="0">${row("T", c.phone, "tel:" + String(c.phone || "").replace(/[^\d+]/g, ""))}${row("E", c.email, "mailto:" + c.email)}${row("W", c.web, web)}</table></td></tr>
${c.logo ? `<tr><td style="padding:12px 0 0"><img src="${logo}" width="132" alt="${h(DB.settings.business)}" style="display:block;width:132px;height:auto;border:0"></td></tr>` : ""}
${c.tag ? `<tr><td style="padding:6px 0 0;font-size:11.5px;color:#8a8a8a">${h(c.tag)}</td></tr>` : ""}</table>`;
  }
  function stripSig(body) {
    const L = String(body).replace(/\s+$/, "").split("\n");
    while (L.length && (SIGF.test(L[L.length - 1]) || !L[L.length - 1].trim())) L.pop();
    return L.join("\n");
  }
  /* ---------- filling in {{fields}} ---------- */
  function fillFor(cid, txt) {
    const c = cid ? cust(cid) : null, X = { c, b: null, d: null };
    return String(txt).replace(/\{\{([^}]{1,48})\}\}/g, (m, n) => {
      n = n.trim();
      let v = auto(n, X);
      if (!v && n === "Customer first name") v = "[name]";
      if (!v && n === "Customer name") v = "[customer's name]";
      return v || "[" + n.toLowerCase() + "]";
    });
  }
  const hiBr = (t) => h(t).replace(/\[([^\]\n]{1,80})\]/g, '<mark class="em-fill">[$1]</mark>');
  function srcOf(key) {
    if (key === "new") return { title: "New email", cat: "", subject: "", body: "Hi {{Customer first name}},\n\n\n\nThanks,", mine: false };
    if (key[0] === "m") { const m = MINE().find((x) => "m" + x.id === key); return m ? Object.assign({ mine: true, cat: "My emails" }, m) : null; }
    const e = EM()[+key.slice(1)]; return e ? Object.assign({ mine: false }, e) : null;
  }
  function load(key) {
    const t = srcOf(key); if (!t) return;
    es.key = key; es.dirty = false;
    es.subj = fillFor(es.c, t.subject);
    es.body = fillFor(es.c, sigCfg().on ? stripSig(t.body) : t.body);
  }
  /* picking a different customer swaps their details into what's already written */
  function swapCustomer(nc) {
    const oc = es.c;
    if (es.key) {
      const names = ["Customer first name", "Customer name", "Customer email", "Customer phone", "Customer address"];
      names.forEach((n) => {
        const a = fillFor(oc, "{{" + n + "}}"), b = fillFor(nc, "{{" + n + "}}");
        if (a && a !== b) { es.subj = es.subj.split(a).join(b); es.body = es.body.split(a).join(b); }
      });
    }
    es.c = nc;
  }
  function custMatches(q) {
    q = q.trim().toLowerCase();
    const cs = DB.customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
    if (!q) return cs.slice(0, 8);
    const dq = q.replace(/\D/g, "");
    return cs.filter((c) => (String(c.name) + " " + (c.email || "")).toLowerCase().includes(q) || (dq.length > 2 && String(c.phone || "").replace(/\D/g, "").includes(dq))).slice(0, 8);
  }
  function whoHTML() {
    const c = es.c ? cust(es.c) : null;
    if (c) return `<div class="ec-row"><span class="ec-l">To</span><div class="ec-to"><b>${h(c.name)}</b>${c.email ? `<span>${h(c.email)}</span>` : `<span class="em-noemail">No email saved <input id="emNewMail" type="email" placeholder="Add their email" onkeydown="if(event.key==='Enter')LT.emSaveMail()"><button class="btn sm y" onclick="LT.emSaveMail()">Save</button></span>`}</div><button class="ec-link" onclick="LT.emWho('')">Change</button></div>`;
    const L = custMatches(es.q);
    return `<div class="ec-row"><span class="ec-l">To</span><div class="em-pick"><input id="emQ" type="search" autocomplete="off" placeholder="Type a customer's name, phone or email" value="${h(es.q)}" oninput="LT.emFind(this.value)" onfocus="LT.emList(true)" onkeydown="LT.emKey(event)">
      <div class="em-drop" id="emDrop" ${es.open ? "" : "hidden"}>${L.map((x) => `<button type="button" onmousedown="event.preventDefault()" onclick="LT.emWho('${x.id}')"><b>${h(x.name)}</b><span>${h(x.email || x.phone || "No contact details")}</span></button>`).join("") || `<p>No customer matches “${h(es.q)}”.</p>`}</div></div></div>`;
  }
  /* ---------- the emails page: list on the left, one email open on the right ---------- */
  function emailsView() {
    const list = EM(), mine = MINE(), q = g.q.trim().toLowerCase();
    if (!es.key || !srcOf(es.key)) load(mine.length ? "m" + mine[0].id : "t0");
    const hit = (e) => !q || (e.title + " " + (e.when || "") + " " + e.subject + " " + e.body).toLowerCase().includes(q);
    const groups = [["My emails", mine.filter(hit).map((m) => ["m" + m.id, m])]].concat((window.LT_EMAIL_CATS || []).map((cat) => [cat, list.map((e, i) => ["t" + i, e]).filter(([, e]) => e.cat === cat && hit(e))]));
    const t = srcOf(es.key), sc = sigCfg();
    let hh = hdr("Letters & emails", "Pick an email, choose who it's for, then open it in Gmail.", `<button class="btn" onclick="LT.sigEdit()">${I.sig.replace(/width="\d+" height="\d+"/, 'width="20" height="20"')}Email signature</button>`);
    hh += tabsHTML((DB.letters || []).length);
    hh += `<div class="ec ${es.phone ? "ec-reading" : ""}"><aside class="ec-side">
      <div class="lt-seg" role="group" aria-label="Letters or emails"><button aria-pressed="false" onclick="LT.go({kind:'letter',cat:'All',q:''})">Letters</button><button aria-pressed="true">Emails</button></div>
      <button class="btn y ec-new" onclick="LT.emOpen('new')">${I.plus}New email</button>
      <label class="lt-search">${I.search}<input type="search" placeholder="Search emails" value="${h(g.q)}" oninput="LT.search(this.value)"></label>
      <nav class="ec-list">${groups.filter(([, L]) => L.length).map(([cat, L]) => `<div class="ec-cat">${h(cat)}</div>${L.map(([k, e]) => `<button class="${k === es.key ? "on" : ""}" onclick="LT.emOpen('${k}')"><b>${h(e.title)}</b>${e.when ? `<span>${h(e.when)}</span>` : ""}</button>`).join("")}`).join("") || `<p class="muted" style="padding:8px">No emails match “${h(g.q)}”.</p>`}</nav>
    </aside><section class="ec-main">
      <button class="ec-back" onclick="LT.emBack()">${I.back}All emails</button>
      <div class="ec-card">
        <div class="ec-head"><h2>${es.key === "new" ? "New email" : h(t.title)}</h2>${t.mine ? `<button class="ec-link red" onclick="LT.emDelMine()">Delete</button>` : ""}</div>
        <div id="emWho">${whoHTML()}</div>
        <div class="ec-row"><span class="ec-l">Subject</span><input id="ecSubj" class="ec-subj" value="${h(es.subj)}" placeholder="Subject" oninput="LT.emEdit()"></div>
        <div class="ec-body" id="ecBody" contenteditable="true" spellcheck="true" oninput="LT.emEdit()" onclick="LT.emMark(event)">${hiBr(es.body)}</div>
        <div class="ec-sig">${sc.on ? `<div class="ec-sigin">${sigHTML(sc, true)}</div>` : `<p class="muted">No signature on this email.</p>`}
          <div class="ec-sigacts"><button class="ec-link" onclick="LT.sigEdit()">Edit signature</button><button class="ec-link" onclick="LT.sigOn(${!sc.on})">${sc.on ? "Leave it off" : "Add my signature"}</button></div></div>
        ${/\[[^\]\n]{1,80}\]/.test(es.subj + es.body) ? `<p class="ec-tip"><mark class="em-fill">[Yellow]</mark> words still need filling in. Click one to type over it.</p>` : ""}
        <div class="ec-foot"><button class="btn y" onclick="LT.emGmail()">${I.mail}<span>Open in Gmail</span></button><button class="btn" onclick="LT.emCopy(this)">${I.copy}<span>Copy</span></button>
          ${!t.mine || es.dirty ? `<button class="btn ec-save" onclick="LT.emSaveMine()">${I.plus}<span>${t.mine ? "Save changes" : "Save as my email"}</span></button>` : ""}</div>
      </div></section></div>`;
    $("#main").innerHTML = hh;
  }
  const readEditor = () => {
    const s = document.getElementById("ecSubj"), b = document.getElementById("ecBody");
    if (s) es.subj = s.value;
    if (b) es.body = b.innerText.replace(/ /g, " ").replace(/\n{3,}$/, "\n\n");
  };
  LT.emEdit = () => { readEditor(); es.dirty = true; };
  LT.emMark = (ev) => {
    const m = ev.target.closest("mark.em-fill"); if (!m) return;
    const r = document.createRange(); r.selectNodeContents(m); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  };
  /* phone (one column): the email opens on its own screen, so start at its top, and Back returns to the same spot in the list.
     Wider screens: the list stays exactly where it was and the email shows beside it (pinned in view). */
  const oneColumn = () => window.matchMedia("(max-width:900px)").matches;
  LT.emOpen = (k) => {
    if (es.dirty && k !== es.key && !confirm("Leave this email? Your changes to it will be lost.")) return;
    const y = window.scrollY;
    load(k); es.phone = true; emailsView();
    if (oneColumn()) { es.listY = y; window.scrollTo(0, 0); } else window.scrollTo(0, y);
  };
  LT.emBack = () => { es.phone = false; emailsView(); window.scrollTo(0, es.listY || 0); };
  LT.emWho = (id) => {
    const y = window.scrollY;
    readEditor(); swapCustomer(id); es.q = ""; es.open = false; emailsView(); window.scrollTo(0, y);
    if (!id) { const i = document.getElementById("emQ"); if (i) i.focus(); }
  };
  LT.emList = (o) => { es.open = o; const d = document.getElementById("emDrop"); if (d) d.hidden = !o; };
  LT.emFind = (v) => {
    es.q = v; es.open = true;
    document.getElementById("emWho").innerHTML = whoHTML();
    const i = document.getElementById("emQ"); i.focus(); i.setSelectionRange(v.length, v.length);
  };
  LT.emKey = (ev) => {
    const d = document.getElementById("emDrop"); if (!d) return;
    const bs = [...d.querySelectorAll("button")];
    if (ev.key === "ArrowDown") { ev.preventDefault(); LT.emList(true); if (bs[0]) bs[0].focus(); }
    else if (ev.key === "Enter" && bs.length) { ev.preventDefault(); bs[0].click(); }
    else if (ev.key === "Escape") LT.emList(false);
  };
  document.addEventListener("click", (ev) => { if (es.open && !ev.target.closest(".em-pick")) LT.emList(false); });
  document.addEventListener("keydown", (ev) => {
    const d = document.getElementById("emDrop"); if (!d || !d.contains(document.activeElement)) return;
    const bs = [...d.querySelectorAll("button")], k = bs.indexOf(document.activeElement);
    if (ev.key === "ArrowDown") { ev.preventDefault(); (bs[k + 1] || bs[k]).focus(); }
    if (ev.key === "ArrowUp") { ev.preventDefault(); k > 0 ? bs[k - 1].focus() : document.getElementById("emQ").focus(); }
    if (ev.key === "Escape") { LT.emList(false); document.getElementById("emQ").focus(); }
  });
  LT.emSaveMail = () => {
    const c = cust(es.c), i = document.getElementById("emNewMail"), v = (i && i.value || "").trim();
    if (!c) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { alert("Please type a full email address, like name@gmail.com"); return; }
    readEditor(); c.email = v; save(); toast("Email saved to " + c.name); emailsView();
  };
  function copyText(t, btn, done, html) {
    const ok = () => { if (btn) { const sp = btn.querySelector("span") || btn, old = sp.textContent; sp.textContent = "Copied"; btn.classList.add("ok"); setTimeout(() => { sp.textContent = old; btn.classList.remove("ok"); }, 1600); } toast(done); };
    if (html && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([t], { type: "text/plain" }) })]).then(ok, () => plainCopy());
    } else plainCopy();
    function plainCopy() {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => fallback());
      else fallback();
    }
    function fallback() { const ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { alert(t); } ta.remove(); }
  }
  /* what goes to Gmail: the email as written, then the signature */
  const fullText = () => { const b = es.body.replace(/\s+$/, ""); return b + (sigCfg().on ? (/,$/.test(b) ? "\n" : "\n\n") + sigText() : ""); };
  LT.emGmail = () => {
    readEditor();
    const c = es.c ? cust(es.c) : null;
    window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(c && c.email ? c.email : "") + "&su=" + encodeURIComponent(es.subj) + "&body=" + encodeURIComponent(fullText()), "_blank", "noopener");
  };
  LT.emCopy = (btn) => {
    readEditor();
    const sc = sigCfg();
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">${h(es.body.replace(/\s+$/, "")).replace(/\n/g, "<br>")}${sc.on ? (/,\s*$/.test(es.body) ? "<br>" : "<br><br>") + sigHTML(sc) : ""}</div>`;
    copyText(fullText(), btn, "Email copied. Paste it into the message in Gmail.", html);
  };
  /* his own emails, saved with {{fields}} so they work for any customer */
  LT.emSaveMine = () => {
    readEditor();
    const t = srcOf(es.key);
    const back = (s) => {
      const c = es.c ? cust(es.c) : null;
      if (c) {
        const first = String(c.name || "").replace(/^Sample:\s*/, "").split(" ")[0];
        if (c.name) s = s.split(c.name).join("{{Customer name}}");
        if (first) s = s.split(first).join("{{Customer first name}}");
      }
      return s.split("[name]").join("{{Customer first name}}").split("[customer's name]").join("{{Customer name}}");
    };
    const title = prompt("Name this email so you can find it again:", t.mine ? t.title : (es.key === "new" ? (es.subj || "My email") : t.title + " (mine)"));
    if (title === null) return;
    const rec = { title: title.trim() || "My email", subject: back(es.subj), body: back(es.body), when: "" };
    if (t.mine) Object.assign(MINE().find((x) => "m" + x.id === es.key), rec);
    else { rec.id = uid(); MINE().unshift(rec); es.key = "m" + rec.id; }
    es.dirty = false; save(); toast("Saved under My emails"); emailsView();
  };
  LT.emDelMine = () => {
    if (!confirm("Delete this email from My emails?")) return;
    DB.settings.myEmails = MINE().filter((x) => "m" + x.id !== es.key); es.key = ""; save(); toast("Email deleted"); emailsView();
  };
  /* ---------- signature editor ---------- */
  LT.sigOn = (on) => { readEditor(); DB.settings.emailSig = Object.assign({}, DB.settings.emailSig || {}, { on }); save(); emailsView(); };
  function sigForm() {
    const v = (k) => (document.getElementById("sg_" + k) || {}).value || "";
    return { on: true, name: v("name").trim(), title: v("title").trim(), phone: v("phone").trim(), email: v("email").trim(), web: v("web").trim(), tag: v("tag").trim(), logo: !!(document.getElementById("sg_logo") || {}).checked };
  }
  LT.sigEdit = () => {
    if (document.getElementById("ecBody")) readEditor();
    const c = sigCfg();
    const f = (k, l, ph, t = "text", span) => `<label class="fl${span ? " span2" : ""}">${l}<input id="sg_${k}" type="${t}" value="${h(c[k])}" placeholder="${h(ph)}" oninput="LT.sigLive()"></label>`;
    modal("Email signature", "email", `<div class="f f2">
      ${f("name", "Your name", "Ijariah Outram")}${f("title", "Job title", "Owner")}${f("phone", "Phone", "246-822-3288", "tel")}${f("email", "Email", "outrammixers@gmail.com", "email")}${f("web", "Website", "outramsolutions.com")}${f("tag", "Line under the logo", "Mixer rental · Repairs · Asphalt")}
      <label class="fl em-chk span2"><span><input id="sg_logo" type="checkbox" ${c.logo ? "checked" : ""} onchange="LT.sigLive()"> Show the Outram logo</span></label>
      <div class="span2"><div class="em-sigtitle">Preview</div><div class="em-sigbig" id="sgPv">${sigHTML(c, true)}</div></div>
      <div class="span2 em-gmailhow"><b>Good to know</b><p>Every email here gets this signature, including new ones you write. <b>Open in Gmail</b> adds it as plain text, because Gmail won't take pictures that way. Use <b>Copy</b> and paste into Gmail to send it with the logo.</p></div></div>`,
      `<button class="btn" onclick="LT.sigCopy(this)">${I.copy}<span>Copy signature</span></button><button class="btn" onclick="closeM()">Cancel</button><button class="btn y" onclick="LT.sigSave()">Save signature</button>`);
  };
  LT.sigLive = () => { const p = document.getElementById("sgPv"); if (p) p.innerHTML = sigHTML(sigForm(), true); };
  LT.sigSave = () => {
    const c = sigForm();
    if (!c.name) { alert("Please add your name."); return; }
    DB.settings.emailSig = Object.assign({}, c, { on: (DB.settings.emailSig || {}).on !== false });
    save(); closeM(); toast("Signature saved"); if (g.kind === "email") emailsView();
  };
  LT.sigCopy = (btn) => { const c = document.getElementById("sg_name") ? sigForm() : sigCfg(); copyText(sigText(c), btn, "Signature copied.", sigHTML(c)); };
  function tplDoc(t) { return { kind: t.kind, name: t.name, blocks: t.blocks, design: t.design, subject: t.subject, preheader: t.preheader, vals: {}, fill: {} }; }
  LT.go = (o) => { Object.assign(g, o); V.letters(); };
  let qT;
  LT.search = (v) => { g.q = v; clearTimeout(qT); qT = setTimeout(() => { const pos = document.activeElement && document.activeElement.selectionStart; V.letters(); const i = document.querySelector(".lt-search input"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } } }, 180); };
  LT.fitThumbs = () => {
    const fit = () => document.querySelectorAll(".lt-sc").forEach((sc) => {
      const box = sc.parentElement, w = +sc.dataset.w || 794;
      if (!box.clientWidth) return;
      sc.style.width = w + "px";
      sc.style.transform = `scale(${box.clientWidth / w})`;
    });
    fit();
    if (!LT._ro && window.ResizeObserver) { LT._ro = new ResizeObserver(() => fit()); }
    if (LT._ro) { LT._ro.disconnect(); const m = $("#main"); if (m) LT._ro.observe(m); }
  };
  LT.blankPick = () => modal("Start from blank", "invoice", `<div class="lt-pick"><button onclick="closeM();LT.start('blank-letter')">${I.letter}<b>Letter</b><span>On your letterhead, ready to print or save as a PDF.</span></button><button onclick="closeM();LT.start('blank-email')">${I.email}<b>Email</b><span>Branded email for Mailchimp or Gmail.</span></button></div>`, `<button class="btn" onclick="closeM()">Cancel</button>`);
  LT.preview = (key) => {
    const t = TPL().find((x) => x.key === key); if (!t) return;
    const doc = tplDoc(t);
    LT._pv = { key, mobile: false };
    modal(h(t.name), t.kind === "email" ? "email" : "invoice",
      `<div class="lt-pvmeta"><span class="lt-tag">${h(t.cat)}</span><span>${h(t.desc)}</span>${t.kind === "email" ? `<div class="lt-dev"><button aria-pressed="true" onclick="LT.pvDev(false,this)">${I.desk}Desktop</button><button aria-pressed="false" onclick="LT.pvDev(true,this)">${I.mob}Mobile</button></div>` : ""}</div>
       <div class="lt-pvbox ${t.kind}" id="ltPv"><div class="lt-sc" data-w="${PAGE_W[t.kind]}">${paperHTML(doc, "thumb", { pre: t.kind === "email" })}</div></div>`,
      `<button class="btn" onclick="closeM()">Close</button><button class="btn y" onclick="closeM();LT.start('${key}')">Use this template</button>`, true);
    setTimeout(LT.fitPv, 30);
  };
  LT.pvDev = (mob, btn) => {
    const t = TPL().find((x) => x.key === LT._pv.key);
    btn.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    const box = $("#ltPv"); box.classList.toggle("mob", mob);
    box.innerHTML = `<div class="lt-sc" data-w="${mob ? 375 : 680}">${paperHTML(tplDoc(t), "thumb", { pre: true, mobile: mob })}</div>`;
    LT.fitPv();
  };
  /* scale the page from its top-left corner and centre it by hand: a page wider than the box can't be centred with auto margins (on a phone it slid off to the right) */
  LT.fitPv = () => { const box = $("#ltPv"); if (!box) return; const sc = box.querySelector(".lt-sc"); if (!sc) return; const w = +sc.dataset.w || 794, bw = box.clientWidth; if (!bw) return; const s = Math.min(1, (bw - 24) / w); sc.style.width = w + "px"; sc.style.transformOrigin = "0 0"; sc.style.transform = `scale(${s})`; sc.style.marginLeft = Math.max(0, (bw - w * s) / 2) + "px"; sc.style.marginRight = "0"; sc.style.marginBottom = (sc.scrollHeight * (s - 1)) + "px"; box.style.height = ""; box.style.padding = "12px 0"; };
  window.addEventListener("resize", () => { if (document.getElementById("ltPv")) LT.fitPv(); });

  /* ---------- saved list actions ---------- */
  const saved = (id) => (DB.letters || []).find((x) => x.id === id);
  LT.printSaved = (id) => printDoc(saved(id));
  LT.copySaved = (id) => copyEmail(saved(id));
  LT.dupSaved = (id) => { const d = clone(saved(id)); d.id = uid(); d.name += " (copy)"; d.updated = new Date().toISOString(); d.blocks.forEach((b) => (b.id = nid())); DB.letters.unshift(d); save(); toast("Duplicated"); V.letters(); };
  LT.delSaved = (id) => { const d = saved(id); if (!d || !confirm("Delete “" + d.name + "”? This can't be undone.")) return; DB.letters = DB.letters.filter((x) => x.id !== id); save(); toast("Deleted"); V.letters(); };

  /* ---------- opening the editor ---------- */
  LT.start = (key, fill) => {
    const t = TPL().find((x) => x.key === key); if (!t) return;
    const doc = clone(tplDoc(t));
    doc.id = ""; doc.tpl = key; doc.cat = t.cat; doc.blocks.forEach((b) => (b.id = nid())); doc.fill = fill || {};
    if (key.startsWith("blank")) doc.name = t.kind === "email" ? "Untitled email" : "Untitled letter";
    openEditor(doc);
  };
  LT.edit = (id) => { const d = saved(id); if (d) openEditor(clone(d)); };
  /* used from invoices: open a letter already filled for that invoice */
  LT.forInvoice = (docId, key) => { location.hash = "#letters"; setTimeout(() => LT.start(key || "pay-reminder", { d: docId }), 30); };
  LT.forCustomer = (cid, key) => { closeM(); location.hash = "#letters"; setTimeout(() => (key ? LT.start(key, { c: cid }) : LT.go({ tab: "tpl" })), 30); };

  function openEditor(doc) {
    doc.vals = doc.vals || {}; doc.fill = doc.fill || {}; doc.design = doc.design || {};
    ed = { doc, sel: null, panel: null, hist: [JSON.stringify(doc)], hi: 0, dirty: !doc.id, mobile: false, sheet: false };
    let root = $("#led");
    if (!root) { root = document.createElement("div"); root.id = "led"; document.body.appendChild(root); bindEditor(root); }
    root.className = "led " + doc.kind;
    root.hidden = false;
    document.documentElement.classList.add("led-open");
    root.innerHTML = `
      <header class="led-top">
        <button class="led-ib led-back" data-act="close" title="Back to Letters & emails">${I.back}<span>Letters & emails</span></button>
        <div class="led-title"><input id="ledName" value="${h(doc.name)}" aria-label="Name" maxlength="80"><span id="ledState"></span></div>
        <div class="led-dev" ${doc.kind === "email" ? "" : "hidden"}><button data-act="dev" data-v="d" aria-pressed="true" title="Desktop view">${I.desk}</button><button data-act="dev" data-v="m" aria-pressed="false" title="Mobile view">${I.mob}</button></div>
        <div class="led-acts">
          <button class="led-ib wide-only" data-act="undo" title="Undo">${I.undo}</button><button class="led-ib wide-only" data-act="redo" title="Redo">${I.redo}</button>
          <button class="btn led-pv wide-only" data-act="preview">${I.eye}<span>Preview</span></button>
          ${doc.kind === "letter" ? `<button class="btn led-main wide-only" data-act="print">${I.print}<span>Print / PDF</span></button>` : `<button class="btn led-main wide-only" data-act="copy">${I.copy}<span>Copy for Mailchimp</span></button>`}
          <button class="led-ib" data-act="more" title="More" aria-haspopup="menu">${I.more}</button>
          <button class="btn y led-save" data-act="save">Save</button>
        </div>
        <div class="led-menu" id="ledMenu" hidden role="menu"></div>
      </header>
      <div class="led-body">
        <nav class="led-rail" aria-label="Editor tools">
          <button data-act="panel" data-p="add">${I.add}<span>Add</span></button>
          <button data-act="panel" data-p="fill">${I.fill}<span>Who's it for</span><i id="ledMiss" hidden></i></button>
          <button data-act="panel" data-p="design">${I.design}<span>Design</span></button>
          <button class="rail-x" data-act="undo">${I.undo}<span>Undo</span></button>
          <button class="rail-x" data-act="redo">${I.redo}<span>Redo</span></button>
        </nav>
        <aside class="led-panel" id="ledPanel" hidden></aside>
        <main class="led-stage" id="ledStage"><div class="led-long" id="ledLong" hidden>This letter is too long for one page, so the bottom will print on a second page. Take out some words to fit it on one page.</div><div class="led-sizer" id="ledSizer"><div class="led-fit" id="ledFit"></div></div></main>
        <aside class="led-insp" id="ledInsp"></aside>
      </div>
      <div class="led-scrim" data-act="scrim"></div>`;
    drawCanvas(); drawInsp(); state();
    if (!LT._edRO && window.ResizeObserver) LT._edRO = new ResizeObserver(() => fitCanvas());
    if (LT._edRO) { LT._edRO.disconnect(); LT._edRO.observe($("#ledStage")); }
  }
  function closeEditor(force) {
    if (!ed) return;
    if (!force && ed.dirty && !confirm("Leave without saving your changes?")) return;
    const root = $("#led"); root.hidden = true; root.innerHTML = "";
    document.documentElement.classList.remove("led-open");
    ed = null;
    if (page() === "letters") V.letters();
  }

  /* ---------- canvas ---------- */
  function drawCanvas() {
    const fit = $("#ledFit");
    fit.innerHTML = paperHTML(ed.doc, "edit", { mobile: ed.mobile });
    fit.dataset.w = ed.doc.kind === "email" ? (ed.mobile ? 375 : 680) : 794;
    const lw = $("#ledLong"); if (lw) lw.hidden = !(ed.doc.kind === "letter" && fitOf(ed.doc).long);
    fitCanvas();
    missCount();
  }
  function fitCanvas() {
    if (!ed) return;
    const st = $("#ledStage"), fit = $("#ledFit"), sz = $("#ledSizer");
    if (!st || !fit) return;
    const w = +fit.dataset.w || 794;
    const pad = window.innerWidth < 600 ? 16 : 48;
    const s = Math.min(1, (st.clientWidth - pad) / w);
    fit.style.width = w + "px";
    fit.style.transform = `scale(${s})`;
    sz.style.width = w * s + "px";
    sz.style.height = fit.offsetHeight * s + "px";
    ed.scale = s;
  }
  function blockEl(id) { return document.querySelector(`#ledFit .lb[data-id="${id}"]`); }
  function select(id, opts = {}) {
    if (!ed) return;
    ed.sel = id;
    document.querySelectorAll("#ledFit .lb.sel").forEach((e) => e.classList.remove("sel"));
    const el = id && blockEl(id); if (el) el.classList.add("sel");
    drawInsp();
    if (id && opts.sheet !== false) showSheet(true);
    if (!id) showSheet(false);
  }
  function showSheet(on) { const r = $("#led"); if (r) r.classList.toggle("insp-on", !!on); }
  const B = (id) => ed.doc.blocks.find((b) => b.id === id);

  /* history: every change is a snapshot; typing is grouped */
  let histT;
  let fitT;
  function changed(redraw, group) {
    ed.dirty = true;
    if (redraw) drawCanvas(); else { clearTimeout(fitT); fitT = setTimeout(refit, 400); }
    clearTimeout(histT);
    const push = () => { const snap = JSON.stringify(ed.doc); if (snap !== ed.hist[ed.hi]) { ed.hist = ed.hist.slice(0, ed.hi + 1); ed.hist.push(snap); if (ed.hist.length > 80) ed.hist.shift(); ed.hi = ed.hist.length - 1; } state(); };
    if (group) histT = setTimeout(push, 500); else push();
    state(); missCount();
  }
  function undo(dir) {
    if (!ed) return;
    const i = ed.hi + dir; if (i < 0 || i >= ed.hist.length) return;
    ed.hi = i; ed.doc = JSON.parse(ed.hist[i]); ed.dirty = true;
    if (ed.sel && !B(ed.sel)) ed.sel = null;
    drawCanvas(); drawInsp(); if (ed.panel) drawPanel(); state();
  }
  function state() {
    const s = $("#ledState"); if (!s || !ed) return;
    s.textContent = ed.dirty ? "Unsaved changes" : "All changes saved";
    s.className = ed.dirty ? "dirty" : "";
    document.querySelectorAll('#led [data-act="undo"]').forEach((b) => (b.disabled = ed.hi <= 0));
    document.querySelectorAll('#led [data-act="redo"]').forEach((b) => (b.disabled = ed.hi >= ed.hist.length - 1));
  }
  function missCount() {
    const m = $("#ledMiss"); if (!m || !ed) return;
    const n = fieldsUsed(ed.doc).filter((f) => !val(ed.doc, f)).length;
    m.textContent = ""; m.hidden = true;
  }

  /* ---------- side panels ---------- */
  function openPanel(p) {
    if (!ed) return;
    ed.panel = ed.panel === p ? null : p;
    document.querySelectorAll('#led .led-rail [data-act="panel"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === ed.panel));
    const el = $("#ledPanel"); el.hidden = !ed.panel;
    $("#led").classList.toggle("panel-on", !!ed.panel);
    if (ed.panel) { showSheet(false); drawPanel(); }
  }
  const ADD = [["h", "Title"], ["p", "Text"], ["img", "Image"], ["btn", "Button"], ["facts", "Details table"], ["hr", "Divider"], ["sp", "Space"], ["sig", "Signature"], ["signlines", "Signature lines"]];
  function drawPanel() {
    const el = $("#ledPanel"), doc = ed.doc, X = ctxOf(doc);
    const head = (t, sub) => `<div class="lp-head"><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ""}</div><button class="led-ib" data-act="panelx" title="Close">${I.x}</button></div>`;
    if (ed.panel === "add") {
      el.innerHTML = head("Add", ed.sel ? "Adds below the selected block." : "Adds at the end.") +
        `<div class="lp-add">${ADD.filter(([t]) => doc.kind === "email" || t !== "btn").map(([t, n]) => `<button data-act="addb" data-t="${t}">${I[t === "signlines" ? "sign2" : t]}<span>${n}</span></button>`).join("")}</div>
        <div class="lp-note">Tip: type <b>{{</b> and a name in any text, like {{Customer name}}, to add a detail that fills in by itself.</div>`;
    } else if (ed.panel === "fill") {
      const used = fieldsUsed(doc);
      const cs = DB.customers.slice().sort((a, b) => a.name.localeCompare(b.name));
      const bs = DB.bookings.filter((b) => !doc.fill.c || b.customerId === doc.fill.c).sort((a, b) => b.start.localeCompare(a.start));
      const ds = DB.docs.filter((d) => d.type === "invoice" && (!doc.fill.c || d.customerId === doc.fill.c)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      const groups = {};
      used.forEach((f) => { (groups[GROUP(f)] = groups[GROUP(f)] || []).push(f); });
      const order = ["Type in"];
      el.innerHTML = head("Who's it for?", "Set the date, then pick a customer. Their name, address, booking and invoice details go in by themselves.") +
        `<div class="lp-fill">
          <label>Date on the letter<input type="date" data-act="filldate" data-f="Today" value="${h(doc.fill.date || today())}"></label>
          <label>Customer<select data-act="fillc"><option value="">Choose a customer…</option>${cs.map((c) => `<option value="${c.id}"${doc.fill.c === c.id || (X.c && X.c.id === c.id) ? " selected" : ""}>${h(c.name)}</option>`).join("")}</select></label>
          <label>Booking<select data-act="fillb"><option value="">None</option>${bs.map((b) => `<option value="${b.id}"${X.b && X.b.id === b.id ? " selected" : ""}>${h(mname(b.mixerId))} · ${fd(b.start)}${doc.fill.c ? "" : " · " + h(cname(b.customerId))}</option>`).join("")}</select></label>
          <label>Invoice<select data-act="filld"><option value="">None</option>${ds.map((d) => { const t = docTotals(d); return `<option value="${d.id}"${X.d && X.d.id === d.id ? " selected" : ""}>${h(d.no)} · ${money(t.bal)} owed</option>`; }).join("")}</select></label>
        </div>
        ${order.filter((k) => groups[k]).map((k) => `<div class="lp-group"><h4>Other details <span style="font-weight:400">(optional, or write them on the page)</span></h4>${groups[k].map((f) => {
          const a = auto(f, X), v = (doc.vals || {})[f] || "";
          const big = f === "Bank details" || /details|Description|story|Duties|Refund details|Main story|Tip|About|What happened|What needs|Why it matters/i.test(f);
          return `<label class="lp-f"><span>${h(f)}${a && !v ? '<em>Filled in</em>' : ""}</span>${big ? `<textarea rows="3" data-act="val" data-f="${h(f)}" placeholder="${h(a || "Type " + f.toLowerCase())}">${h(v)}</textarea>` : `<input data-act="val" data-f="${h(f)}" value="${h(v)}" placeholder="${h(a || "Type " + f.toLowerCase())}">`}</label>`;
        }).join("")}</div>`).join("")}
        ${used.length ? "" : `<div class="lp-note">This ${doc.kind} has no details to fill in yet.</div>`}`;
    } else if (ed.panel === "design") {
      const d = doc.design;
      const sw = (k, list) => list.map(([v, n]) => `<button class="lp-sw" data-act="des" data-k="${k}" data-v="${v}" aria-pressed="${(d[k] || list[0][0]) === v}" title="${n}" style="background:${v}"></button>`).join("");
      el.innerHTML = head("Design", "Changes the look of this " + doc.kind + " only.") + `<div class="lp-des">
        ${doc.kind === "letter" ? `<h4>Print in</h4><div class="lp-ink">${[["colour", "Colour"], ["bw", "Black only"]].map(([v, n]) => `<button data-act="des" data-k="ink" data-v="${v}" aria-pressed="${(d.ink || "colour") === v}"><i class="ink-${v}"></i>${n}</button>`).join("")}</div><p class="lp-tip">Black only saves ink and looks clean on any printer.</p>
          <h4>Letterhead</h4><div class="lp-lh">${LHEADS.map(([v, n]) => `<button data-act="des" data-k="head" data-v="${v}" aria-pressed="${(d.head || "bar") === v}"><span class="lh-th"><span class="lh-sc">${v === "none" ? `<span class="lh-blank">Blank top for paper that already has your letterhead</span>` : paperHTML({ kind: "letter", blocks: [], design: Object.assign({}, d, { head: v }) }, "thumb")}</span></span><b>${n}</b></button>`).join("")}</div>`
          : `<h4>Header</h4><div class="lp-opts">${[["black", "Black"], ["white", "White"]].map(([v, n]) => `<button data-act="des" data-k="head" data-v="${v}" aria-pressed="${(d.head || "black") === v}">${n}</button>`).join("")}</div>
             <h4>Background</h4><div class="lp-sws">${sw("bg", [["#F4F1EA", "Warm grey"], ["#FFFFFF", "White"], ["#FFF6D6", "Soft yellow"], ["#151515", "Black"]])}</div>`}
        ${doc.kind === "letter" && d.ink === "bw" ? "" : `<h4>Accent colour</h4><div class="lp-sws">${sw("accent", [["#FFC000", "Outram yellow"], ["#E5A200", "Deep gold"], ["#151515", "Black"]])}</div>`}
        ${doc.kind === "email" ? `<h4>Inbox details</h4><label class="lp-f"><span>Subject line</span><input data-act="meta" data-k="subject" value="${h(doc.subject || "")}"></label><label class="lp-f"><span>Preview text</span><input data-act="meta" data-k="preheader" value="${h(doc.preheader || "")}"></label>` : ""}
      </div>`;
    }
  }

  /* ---------- inspector (block settings) ---------- */
  function drawInsp() {
    const el = $("#ledInsp"); if (!el || !ed) return;
    const b = ed.sel && B(ed.sel);
    if (!b) {
      const doc = ed.doc;
      el.innerHTML = `<div class="li-head"><h3>${doc.kind === "email" ? "Email" : "Letter"} settings</h3></div><div class="li-body">
        <label class="lp-f"><span>Name</span><input data-act="meta" data-k="name" value="${h(doc.name)}"></label>
        ${doc.kind === "email" ? `<label class="lp-f"><span>Subject line</span><input data-act="meta" data-k="subject" value="${h(doc.subject || "")}"></label><label class="lp-f"><span>Preview text</span><input data-act="meta" data-k="preheader" value="${h(doc.preheader || "")}"></label>` : ""}
        <div class="li-hint">${I.add}<p>Tap any words on the ${doc.kind} to change them. Use <b>Who's it for</b> to pick a customer, then <b>Print</b>.</p></div></div>`;
      return;
    }
    const names = { h: "Title", p: "Text", img: "Image", btn: "Button", hr: "Divider", sp: "Space", facts: "Details table", sig: "Signature", signlines: "Signature lines" };
    const align = () => `<div class="li-row"><span>Alignment</span><div class="li-seg">${[["l", I.al], ["c", I.ac], ["r", I.ar]].map(([v, ico]) => `<button data-act="set" data-k="align" data-v="${v}" aria-pressed="${(b.align || "l") === v}" title="${{ l: "Left", c: "Centre", r: "Right" }[v]}">${ico}</button>`).join("")}</div></div>`;
    let body = "";
    if (b.t === "h" || b.t === "p") {
      body = `<div class="li-tb" role="toolbar" aria-label="Text formatting">
          <button data-cmd="bold" title="Bold">${I.b}</button><button data-cmd="italic" title="Italic">${I.i}</button><button data-cmd="underline" title="Underline">${I.u}</button>
          <button data-cmd="insertUnorderedList" title="Bullet list">${I.ul}</button><button data-cmd="link" title="Link">${I.link}</button>
          <button data-act="fieldmenu" title="Insert a detail">${I.field}<span>Detail</span></button></div>
        <div class="li-fmenu" id="liFmenu" hidden></div>
        <div class="li-text lt-${b.t === "h" ? "h lt-h-m" : "p"}" contenteditable="true" spellcheck="true" data-k="html" data-insp="1">${fillStr(b.html, ed.doc, ctxOf(ed.doc), "edit")}</div>
        <p class="li-note">Type in the box above or straight on the page. Select words, then tap a button to format them. <b>Detail</b> drops in something like the customer's name.</p>
        ${align()}
        <div class="li-row"><span>Size</span><div class="li-seg">${(b.t === "h" ? [["l", "Large"], ["m", "Medium"], ["s", "Small"]] : [["n", "Normal"], ["s", "Small"]]).map(([v, n]) => `<button data-act="set" data-k="size" data-v="${v}" aria-pressed="${(b.size || (b.t === "h" ? "l" : "n")) === v}">${n}</button>`).join("")}</div></div>`;
    } else if (b.t === "img") {
      const lib = [["/img/hero-mixer.jpg", "Mixer on site"], ["/img/mt480.jpg", "MT-480"], ["/img/about-banner.jpg", "About"], ["/img/block-wall.jpg", "Block wall"], ["/img/gallery-banner.jpg", "Job site"], ["/img/pothole-fixed.jpg", "Pothole fixed"], ["/img/sample-mixer-3.jpg", "Mixer close-up"], ["/img/booking-banner.jpg", "Booking"]]
        .concat((DB.mixers || []).filter((m) => m.photo).map((m) => [m.photo, m.name]));
      body = `<div class="li-imgnow">${b.src ? `<img src="${h(b.src)}" alt="">` : `<div class="lt-ph mini">${I.img}<span>Placeholder</span></div>`}</div>
        <div class="li-row2"><label class="btn sm y li-up">Upload photo<input type="file" accept="image/*" data-act="upload" hidden></label>${b.src ? `<button class="btn sm" data-act="set" data-k="src" data-v="">Use placeholder</button>` : ""}</div>
        <h4 class="li-h4">Your photos</h4><div class="li-lib">${lib.map(([src, n]) => `<button data-act="set" data-k="src" data-v="${h(src)}" aria-pressed="${b.src === src}" title="${h(n)}"><img src="${h(src)}" alt="${h(n)}" loading="lazy"></button>`).join("")}</div>
        <label class="lp-f"><span>Placeholder label</span><input data-act="setin" data-k="label" value="${h(b.label || "")}"></label>
        <div class="li-row"><span>Height</span><input type="range" min="80" max="460" step="10" value="${b.h || 220}" data-act="setnum" data-k="h"><b>${b.h || 220}px</b></div>
        <div class="li-row"><span>Width</span><div class="li-seg">${[100, 75, 50].map((v) => `<button data-act="set" data-k="w" data-v="${v}" aria-pressed="${(b.w || 100) == v}">${v}%</button>`).join("")}</div></div>${(b.w || 100) < 100 ? align() : ""}`;
    } else if (b.t === "btn") {
      body = `<label class="lp-f"><span>Button text</span><input data-act="setin" data-k="text" value="${h(b.text)}"></label>
        <label class="lp-f"><span>Link</span><input data-act="setin" data-k="url" value="${h(b.url)}" placeholder="https://"></label>
        <div class="li-row"><span>Style</span><div class="li-seg">${[["y", "Yellow"], ["k", "Black"], ["o", "Outline"]].map(([v, n]) => `<button data-act="set" data-k="style" data-v="${v}" aria-pressed="${(b.style || "y") === v}">${n}</button>`).join("")}</div></div>${align()}`;
    } else if (b.t === "facts") {
      body = `<p class="li-note">Edit straight on the page, or here.</p><div class="li-rows">${b.rows.map((r, i) => `<div class="li-fr"><input data-act="row" data-i="${i}" data-c="0" value="${h(r[0])}" aria-label="Label"><input data-act="row" data-i="${i}" data-c="1" value="${h(r[1])}" aria-label="Value"><button class="led-ib" data-act="rowdel" data-i="${i}" title="Remove row">${I.del}</button></div>`).join("")}</div>
        <button class="btn sm" data-act="rowadd">${I.plus} Add a row</button>`;
    } else if (b.t === "sp") {
      body = `<div class="li-row"><span>Height</span><input type="range" min="4" max="120" step="4" value="${b.h || 16}" data-act="setnum" data-k="h"><b>${b.h || 16}px</b></div>`;
    } else if (b.t === "sig") {
      body = `<label class="lp-f"><span>Name</span><input data-act="setin" data-k="name" value="${h(b.name)}"></label><label class="lp-f"><span>Title</span><input data-act="setin" data-k="title" value="${h(b.title)}"></label>
        <label class="li-check"><input type="checkbox" data-act="setchk" data-k="line"${b.line ? " checked" : ""}> Line to sign on</label>`;
    } else if (b.t === "signlines") {
      body = `<label class="lp-f"><span>Left</span><input data-act="setin" data-k="left" value="${h(b.left)}"></label><label class="lp-f"><span>Right</span><input data-act="setin" data-k="right" value="${h(b.right)}"></label>`;
    } else body = `<p class="li-note">A divider line. Move it with the arrows, or delete it.</p>`;
    el.innerHTML = `<div class="li-head"><button class="led-ib li-close" data-act="desel" title="Done">${I.x}</button><h3>${names[b.t]}</h3>
      <div class="li-acts"><button class="led-ib" data-act="up" title="Move up">${I.up}</button><button class="led-ib" data-act="down" title="Move down">${I.down}</button><button class="led-ib" data-act="dup" title="Duplicate">${I.dup}</button><button class="led-ib" data-act="del" title="Delete">${I.del}</button></div></div><div class="li-body">${body}</div>`;
  }
  function fieldMenu() {
    const m = $("#liFmenu"); if (!m) return;
    if (!m.hidden) { m.hidden = true; return; }
    const groups = {};
    AUTO.forEach((f) => (groups[GROUP(f)] = groups[GROUP(f)] || []).push(f));
    m.innerHTML = Object.keys(groups).map((k) => `<h5>${k}</h5><div>${groups[k].map((f) => `<button data-act="insfield" data-f="${h(f)}">${h(f)}</button>`).join("")}</div>`).join("") +
      `<h5>Something else</h5><div class="li-own"><input id="liOwn" placeholder="e.g. Pay by date"><button class="btn sm" data-act="insown">Add</button></div>`;
    m.hidden = false;
  }

  /* ---------- block actions ---------- */
  function newBlock(t) {
    const base = { id: nid(), t };
    return Object.assign(base, {
      h: { html: "New title", size: "m", align: "l" }, p: { html: "Write something here.", align: "l", size: "n" },
      img: { label: "Photo", src: "", h: 220, w: 100, align: "c" }, btn: { text: "Book a mixer", url: SITE + "/booking", style: "y", align: "l" },
      hr: {}, sp: { h: 24 }, facts: { rows: [["Label", "Value"], ["Label", "Value"]] },
      sig: { name: "{{Your name}}", title: "Founder, {{Business name}}", line: true }, signlines: { left: "Customer: {{Customer name}}", right: "For {{Business name}}" }
    }[t] || {});
  }
  function act(a, id) {
    const bl = ed.doc.blocks, i = bl.findIndex((b) => b.id === id);
    if (i < 0) return;
    if (a === "up" && i > 0) [bl[i - 1], bl[i]] = [bl[i], bl[i - 1]];
    else if (a === "down" && i < bl.length - 1) [bl[i + 1], bl[i]] = [bl[i], bl[i + 1]];
    else if (a === "dup") { const c = clone(bl[i]); c.id = nid(); bl.splice(i + 1, 0, c); ed.sel = c.id; }
    else if (a === "del") { bl.splice(i, 1); ed.sel = null; showSheet(false); }
    else return;
    changed(true); drawInsp();
    const el = ed.sel && blockEl(ed.sel); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- outputs ---------- */
  function missing(doc) { return fieldsUsed(doc).filter((f) => !val(doc, f)); }
  /* Letters are sized to fit one page by measuring them, so the Poppins font must be ready first.
     iPhone and iPad load each weight only when it's first needed and measure with a narrower stand-in until then,
     which made letters come out a size too big and run onto a second page. */
  const FONT_W = ["400", "500", "700"];
  function fontsLoaded() { try { return !document.fonts || FONT_W.every((w) => document.fonts.check(w + " 14px Poppins")); } catch (e) { return true; } }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const all = Promise.all(FONT_W.map((w) => document.fonts.load(w + " 14px Poppins").catch(() => {})));
    return Promise.race([all, new Promise((r) => setTimeout(r, 2500))]);
  }
  loadFonts().then(() => { try { refit(); } catch (e) {} });
  function printDoc(doc) {
    if (!fontsLoaded()) { loadFonts().then(() => printDoc(doc)); return; }
    const miss = missing(doc);
    if (miss.length) toast("Empty details print as blank lines to fill in by hand");
    doPrint(`<div class="lt-print">${paperHTML(doc, "out")}</div>`, doc.name);
  }
  function plain(doc) {
    const X = ctxOf(doc);
    const txt = (s) => { const d = document.createElement("div"); d.innerHTML = fillStr(String(s || "").replace(/<li>/g, "\n• ").replace(/<br>/g, "\n"), doc, X, "text"); return d.textContent; };
    return doc.blocks.map((b) => b.t === "h" || b.t === "p" ? txt(b.html) : b.t === "facts" ? b.rows.map((r) => txt(r[0]) + ": " + txt(r[1])).join("\n")
      : b.t === "btn" ? txt(b.text) + ": " + txt(b.url) : b.t === "sig" ? txt(b.name) + "\n" + txt(b.title) : b.t === "signlines" ? "" : b.t === "img" ? "" : "").filter(Boolean).join("\n\n");
  }
  function emailHTML(doc) {
    const X = ctxOf(doc), s = DB.settings, d = doc.design || {}, acc = d.accent || "#FFC000";
    const font = "Poppins,Arial,Helvetica,sans-serif";
    const F = (x) => fillStr(x, doc, X, "mc");
    const al = (b) => b.align === "c" ? "center" : b.align === "r" ? "right" : "left";
    const rows = doc.blocks.map((b) => {
      if (b.t === "h") return `<tr><td style="padding:8px 32px 4px;text-align:${al(b)};font-family:${font};font-size:${b.size === "s" ? 18 : b.size === "m" ? 22 : 28}px;line-height:1.25;font-weight:bold;color:#151515">${F(b.html)}</td></tr>`;
      if (b.t === "p") return `<tr><td style="padding:6px 32px;text-align:${al(b)};font-family:${font};font-size:${b.size === "s" ? 13 : 16}px;line-height:1.6;color:#333333">${F(b.html)}</td></tr>`;
      if (b.t === "img") return b.src ? `<tr><td style="padding:8px 32px" align="center"><img src="${h(b.src.startsWith("/") ? SITE + b.src : b.src)}" width="${Math.round(536 * (b.w || 100) / 100)}" alt="${h(b.label || "")}" style="display:block;width:100%;max-width:${Math.round(536 * (b.w || 100) / 100)}px;height:auto;border-radius:10px"></td></tr>`
        : `<tr><td style="padding:8px 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td height="${b.h || 220}" align="center" style="background:#EFEAE0;border-radius:10px;font-family:${font};font-size:14px;color:#777777">Image: ${h(b.label || "photo")}</td></tr></table></td></tr>`;
      if (b.t === "btn") { const bg = b.style === "k" ? "#151515" : b.style === "o" ? "#ffffff" : acc, co = b.style === "k" ? "#ffffff" : "#151515"; return `<tr><td style="padding:12px 32px" align="${al(b)}"><a href="${h(fillStr(b.url, doc, X, "text"))}" style="display:inline-block;background:${bg};color:${co};font-family:${font};font-size:16px;font-weight:bold;text-decoration:none;padding:14px 26px;border-radius:999px;border:2px solid ${b.style === "o" ? "#151515" : bg}">${F(b.text)}</a></td></tr>`; }
      if (b.t === "hr") return `<tr><td style="padding:14px 32px"><div style="height:1px;background:#E5E0D4;line-height:1px;font-size:1px">&nbsp;</div></td></tr>`;
      if (b.t === "sp") return `<tr><td height="${b.h || 16}" style="font-size:1px;line-height:1px">&nbsp;</td></tr>`;
      if (b.t === "facts") return `<tr><td style="padding:8px 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #EAE3CC;border-radius:10px">${b.rows.map((r, i) => `<tr><td style="padding:10px 14px;font-family:${font};font-size:14px;color:#666666;${i ? "border-top:1px solid #EFE9D6;" : ""}">${F(r[0])}</td><td style="padding:10px 14px;font-family:${font};font-size:14px;font-weight:bold;color:#151515;text-align:right;${i ? "border-top:1px solid #EFE9D6;" : ""}">${F(r[1])}</td></tr>`).join("")}</table></td></tr>`;
      if (b.t === "sig") return `<tr><td style="padding:14px 32px 6px;font-family:${font};font-size:15px;color:#151515"><b>${F(b.name)}</b><br><span style="color:#666666;font-size:13px">${F(b.title)}</span></td></tr>`;
      return "";
    }).join("");
    const dark = d.head !== "white";
    const logo = `<img src="${SITE}/logo.png" width="180" alt="${h(s.business)}" style="display:block;width:180px;height:auto${dark ? ";background:#ffffff;padding:8px 12px;border-radius:8px" : ""}">`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(fillStr(doc.subject, doc, X, "text"))}</title></head>
<body style="margin:0;padding:0;background:${h(d.bg || "#F4F1EA")}">
<div style="display:none;max-height:0;overflow:hidden">${h(fillStr(doc.preheader, doc, X, "text"))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${h(d.bg || "#F4F1EA")}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="padding:22px 32px;background:${dark ? "#151515" : "#ffffff"};border-bottom:4px solid ${acc}">${logo}</td></tr>
<tr><td style="padding:18px 0 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:22px 32px;background:#151515;font-family:${font};font-size:12px;line-height:1.6;color:#cccccc" align="center"><b style="color:${acc}">${h(s.business)}</b><br>${h(s.address)} · ${h(s.phone)}<br><a href="${SITE}" style="color:#ffffff">${h(s.website)}</a><br><br>You're getting this email because you signed up at ${h(s.website)}.<br><a href="*|UNSUB|*" style="color:#ffffff">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
  }
  function copyEmail(doc) {
    const html = emailHTML(doc);
    const done = () => modal("Copied for Mailchimp", "email", `<ol class="lt-steps"><li>In Mailchimp, go to <b>Campaigns → Email templates → Create template</b>.</li><li>Choose <b>Code your own → Paste in code</b>.</li><li>Paste (Ctrl+V or ⌘+V), save, and use it for your campaign.</li><li>Swap any grey <b>Image</b> boxes for your own photos in Mailchimp.</li></ol><p class="meta">“Hi *|FNAME|*” fills in each subscriber's first name. The unsubscribe link is already in the footer.</p>`,
      `<button class="btn" onclick="LT.dlEmail()">${I.dl} Download .html</button><button class="btn y" onclick="closeM()">Done</button>`);
    LT._lastEmail = { html, name: doc.name };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(html).then(done, () => { done(); toast("Couldn't copy. Use Download instead."); });
    else { done(); }
  }
  LT.dlEmail = () => { if (LT._lastEmail) dl(LT._lastEmail.name.replace(/[^\w-]+/g, "-").toLowerCase() + ".html", LT._lastEmail.html, "text/html"); };
  function gmail(doc) {
    const X = ctxOf(doc);
    const to = X.c && X.c.email ? X.c.email : "";
    const su = doc.kind === "email" ? fillStr(doc.subject, doc, X, "text") : doc.name;
    window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + encodeURIComponent(su) + "&body=" + encodeURIComponent(plain(doc)), "_blank", "noopener");
  }
  function whatsapp(doc) {
    const X = ctxOf(doc);
    const ph = X.c && X.c.phone ? String(X.c.phone).replace(/\D/g, "") : "";
    const num = ph.length === 7 ? "1246" + ph : ph.length === 10 ? "1" + ph : ph;
    window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(plain(doc)), "_blank", "noopener");
  }
  function saveDoc() {
    const d = ed.doc;
    d.name = (d.name || "").trim() || (d.kind === "email" ? "Untitled email" : "Untitled letter");
    d.updated = new Date().toISOString();
    d.fill = d.fill || {}; if (!d.fill.date && d.kind === "letter") d.fill.date = today();
    DB.letters = DB.letters || [];
    if (!d.id) { d.id = uid(); DB.letters.unshift(clone(d)); }
    else { const i = DB.letters.findIndex((x) => x.id === d.id); if (i >= 0) DB.letters[i] = clone(d); else DB.letters.unshift(clone(d)); }
    save(); ed.dirty = false; state(); toast("Saved");
  }
  function preview() {
    const doc = ed.doc, email = doc.kind === "email";
    const pv = document.createElement("div");
    pv.className = "led-pv-ov";
    pv.innerHTML = `<div class="led-pv-top"><b>Preview</b>${email ? `<div class="led-dev"><button data-v="d" aria-pressed="${!ed.mobile}">${I.desk}</button><button data-v="m" aria-pressed="${ed.mobile}">${I.mob}</button></div>` : ""}<button class="btn" data-x>${I.x}<span>Close</span></button></div><div class="led-pv-stage"><div class="led-sizer"><div class="led-fit"></div></div></div>`;
    document.body.appendChild(pv);
    const draw = (mob) => {
      const fit = pv.querySelector(".led-fit"), sz = pv.querySelector(".led-sizer"), st = pv.querySelector(".led-pv-stage");
      fit.innerHTML = paperHTML(doc, "out", { pre: email, mobile: mob });
      const w = email ? (mob ? 375 : 680) : 794, s = Math.min(1, (st.clientWidth - 24) / w);
      fit.style.width = w + "px"; fit.style.transform = `scale(${s})`; sz.style.width = w * s + "px"; sz.style.height = fit.offsetHeight * s + "px";
    };
    draw(ed.mobile);
    pv.addEventListener("click", (e) => {
      if (e.target.closest("[data-x]")) { pv.remove(); return; }
      const dv = e.target.closest("[data-v]");
      if (dv) { pv.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", b === dv)); draw(dv.dataset.v === "m"); }
    });
  }
  function moreMenu() {
    const m = $("#ledMenu"); if (!m) return;
    if (!m.hidden) { m.hidden = true; return; }
    const letter = ed.doc.kind === "letter";
    m.innerHTML = [
      ["undo", I.undo, "Undo", "narrow-only"], ["redo", I.redo, "Redo", "narrow-only"], ["preview", I.eye, "Preview", "narrow-only"],
      letter ? ["print", I.print, "Print / save as PDF", "narrow-only"] : ["copy", I.copy, "Copy for Mailchimp", "narrow-only"],
      letter ? null : ["dlhtml", I.dl, "Download .html", ""],
      ["gmail", I.mail, "Send with Gmail", ""], ["whatsapp", I.wa, "Send on WhatsApp", ""],
      ["saveas", I.dup, "Save as a copy", ""], ["props", I.fill, (letter ? "Letter" : "Email") + " settings", ""]
    ].filter(Boolean).map(([a, ico, t, c]) => `<button role="menuitem" class="${c}" data-act="${a}">${ico}<span>${t}</span></button>`).join("");
    m.hidden = false;
  }

  /* ---------- events ---------- */
  function bindEditor(root) {
    let selRange = null;
    const keepSel = () => { const s = window.getSelection(); if (!s.rangeCount) return; const n = s.anchorNode; if (root.querySelector("#ledFit").contains(n) || (n && (n.nodeType === 1 ? n : n.parentElement).closest(".li-text"))) selRange = s.getRangeAt(0).cloneRange(); };
    document.addEventListener("selectionchange", () => { if (ed) keepSel(); });
    const restoreSel = () => { if (!selRange) return false; const s = window.getSelection(); s.removeAllRanges(); s.addRange(selRange); return true; };
    const syncEditable = (el) => {
      if (el.dataset.insp) { const b = B(ed.sel); if (!b) return; b.html = clean(el.innerHTML); changed(false, true); redrawBlock(b); return; }
      const lb = el.closest(".lb"); if (!lb) return;
      const b = B(lb.dataset.id); if (!b) return;
      const k = el.dataset.k, v = clean(el.innerHTML);
      if (k === "html") b.html = v;
      else { const m = k.match(/^r(\d+)c(\d)$/); if (m) b.rows[+m[1]][+m[2]] = v.replace(/<[^>]+>/g, ""); }
      changed(false, true);
    };
    root.addEventListener("mousedown", (e) => { if (e.target.closest(".li-tb [data-cmd], .li-tb [data-act]")) e.preventDefault(); });
    root.addEventListener("click", (e) => {
      if (!ed) return;
      const cmd = e.target.closest("[data-cmd]");
      if (cmd) {
        restoreSel();
        const c = cmd.dataset.cmd;
        if (c === "link") { const u = prompt("Link address (https://…)", "https://"); if (u && /^(https?:|mailto:|tel:)/.test(u)) document.execCommand("createLink", false, u); }
        else document.execCommand(c, false, null);
        const ed2 = window.getSelection().anchorNode; const ce = ed2 && (ed2.nodeType === 1 ? ed2 : ed2.parentElement).closest("[contenteditable=true]"); if (ce) syncEditable(ce);
        return;
      }
      const ltf = e.target.closest("#ledFit .ltf");
      if (ltf) { e.preventDefault(); openPanel("fill"); if (ed.panel !== "fill") openPanel("fill"); setTimeout(() => { const i = root.querySelector(`#ledPanel [data-f="${CSS.escape(ltf.dataset.f)}"]`); if (i) { i.scrollIntoView({ block: "center" }); i.focus(); } }, 50); return; }
      const t = e.target.closest("[data-act]");
      const a = t && t.dataset.act;
      if (a === "close") return closeEditor();
      if (a === "save") return saveDoc();
      if (a === "undo") return undo(-1);
      if (a === "redo") return undo(1);
      if (a === "preview") { $("#ledMenu").hidden = true; return preview(); }
      if (a === "print") { $("#ledMenu").hidden = true; return printDoc(ed.doc); }
      if (a === "copy") { $("#ledMenu").hidden = true; return copyEmail(ed.doc); }
      if (a === "dlhtml") { $("#ledMenu").hidden = true; LT._lastEmail = { html: emailHTML(ed.doc), name: ed.doc.name }; return LT.dlEmail(); }
      if (a === "gmail") { $("#ledMenu").hidden = true; return gmail(ed.doc); }
      if (a === "whatsapp") { $("#ledMenu").hidden = true; return whatsapp(ed.doc); }
      if (a === "saveas") { $("#ledMenu").hidden = true; ed.doc.id = ""; ed.doc.name += " (copy)"; $("#ledName").value = ed.doc.name; return saveDoc(); }
      if (a === "props") { $("#ledMenu").hidden = true; return select(null, { sheet: false }) || showSheet(true); }
      if (a === "more") return moreMenu();
      if (a === "dev") { ed.mobile = t.dataset.v === "m"; root.querySelectorAll('.led-top [data-act="dev"]').forEach((b) => b.setAttribute("aria-pressed", b === t)); return drawCanvas(); }
      if (a === "panel") return openPanel(t.dataset.p);
      if (a === "panelx" || a === "scrim") { if (ed.panel) openPanel(ed.panel); showSheet(false); return; }
      if (a === "openadd") { if (ed.panel !== "add") openPanel("add"); return; }
      if (a === "addb") {
        const nb = newBlock(t.dataset.t), bl = ed.doc.blocks, i = ed.sel ? bl.findIndex((b) => b.id === ed.sel) : -1;
        bl.splice(i >= 0 ? i + 1 : bl.length, 0, nb); ed.sel = nb.id; changed(true); drawInsp();
        if (window.innerWidth < 900) openPanel("add");
        const el = blockEl(nb.id); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      if (a === "des") { ed.doc.design[t.dataset.k] = t.dataset.v; changed(true); drawPanel(); return; }
      if (a === "desel") return select(null);
      if (a === "sheet") { const lb = t.closest(".lb"); if (lb && ed.sel !== lb.dataset.id) select(lb.dataset.id); showSheet(true); if (ed.panel) openPanel(ed.panel); return; }
      if (a === "fieldmenu") return fieldMenu();
      if (a === "insfield" || a === "insown") {
        const f = a === "insown" ? ($("#liOwn").value || "").trim().replace(/[{}]/g, "") : t.dataset.f; if (!f) return;
        restoreSel();
        const s = window.getSelection(), an = s.rangeCount && s.anchorNode, inCanvas = an && (root.querySelector("#ledFit").contains(an) || (an.nodeType === 1 ? an : an.parentElement).closest(".li-text"));
        if (inCanvas) document.execCommand("insertHTML", false, `<span class="ltf" contenteditable="false" data-f="${h(f)}">${h(f)}</span>&nbsp;`);
        else { const b = B(ed.sel); if (b && (b.t === "h" || b.t === "p")) b.html += " {{" + f + "}}"; }
        $("#liFmenu").hidden = true;
        const ce = inCanvas && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement).closest("[contenteditable=true]");
        if (ce) syncEditable(ce);
        changed(true);
        return;
      }
      if (["up", "down", "dup", "del"].includes(a)) { const lb = t.closest(".lb"); return act(a, lb ? lb.dataset.id : ed.sel); }
      if (a === "set") { const b = B(ed.sel); if (!b) return; const k = t.dataset.k; b[k] = k === "w" ? +t.dataset.v : t.dataset.v; changed(true); drawInsp(); return; }
      if (a === "rowadd") { const b = B(ed.sel); b.rows.push(["Label", "Value"]); changed(true); drawInsp(); return; }
      if (a === "rowdel") { const b = B(ed.sel); b.rows.splice(+t.dataset.i, 1); changed(true); drawInsp(); return; }
      const lb = e.target.closest("#ledFit .lb");
      if (lb) {
        if (ed.sel !== lb.dataset.id) select(lb.dataset.id, { sheet: !e.target.closest("[contenteditable=true]") || window.innerWidth >= 1100 });
        const b = B(lb.dataset.id);
        if (b && b.t === "img" && !e.target.closest(".lb-tools")) { showSheet(true); }
        return;
      }
      if (e.target.closest("#ledStage") && !e.target.closest(".lt-page,.lt-ecard")) select(null);
      if (!e.target.closest("#ledMenu,[data-act=more]")) { const m = $("#ledMenu"); if (m) m.hidden = true; }
    });
    root.addEventListener("input", (e) => {
      if (!ed) return;
      const t = e.target;
      if (t.id === "ledName") { ed.doc.name = t.value; return changed(false, true); }
      if (t.isContentEditable || t.closest("[contenteditable=true]")) return syncEditable(t.closest("[contenteditable=true]") || t);
      const a = t.dataset.act;
      if (a === "val") { ed.doc.vals[t.dataset.f] = t.value; const lab = t.closest(".lp-f"); if (lab) lab.classList.toggle("miss", !val(ed.doc, t.dataset.f)); changed(false, true); refreshChips(t.dataset.f); return; }
      if (a === "meta") { ed.doc[t.dataset.k] = t.value; if (t.dataset.k === "name") $("#ledName").value = t.value; return changed(false, true); }
      if (a === "setin") { const b = B(ed.sel); b[t.dataset.k] = t.value; changed(false, true); redrawBlock(b); return; }
      if (a === "setnum") { const b = B(ed.sel); b[t.dataset.k] = +t.value; t.nextElementSibling.textContent = t.value + "px"; changed(false, true); redrawBlock(b); return; }
      if (a === "row") { const b = B(ed.sel); b.rows[+t.dataset.i][+t.dataset.c] = t.value; changed(false, true); redrawBlock(b); return; }
    });
    root.addEventListener("change", (e) => {
      if (!ed) return;
      const t = e.target, a = t.dataset.act;
      if (a === "filldate") { ed.doc.fill = Object.assign({}, ed.doc.fill, { date: t.value || undefined }); changed(true); return; }
      if (a === "fillc") { ed.doc.fill = { c: t.value || undefined, date: ed.doc.fill.date }; changed(true); drawPanel(); return; }
      if (a === "fillb") { const b = DB.bookings.find((x) => x.id === t.value); ed.doc.fill = Object.assign({}, ed.doc.fill, { b: t.value || undefined, c: b ? b.customerId : ed.doc.fill.c }); changed(true); drawPanel(); return; }
      if (a === "filld") { const d = DB.docs.find((x) => x.id === t.value); ed.doc.fill = Object.assign({}, ed.doc.fill, { d: t.value || undefined, c: d ? d.customerId : ed.doc.fill.c, b: d && d.bookingId ? d.bookingId : ed.doc.fill.b }); changed(true); drawPanel(); return; }
      if (a === "setchk") { const b = B(ed.sel); b[t.dataset.k] = t.checked; changed(true); return; }
      if (a === "upload") { const f = t.files && t.files[0]; if (!f) return; shrinkPhoto(f, (out) => { const b = B(ed.sel); b.src = out; changed(true); drawInsp(); }, 1200, 280000); }
    });
    root.addEventListener("paste", (e) => {
      const ce = e.target.closest && e.target.closest("[contenteditable=true]"); if (!ce) return;
      e.preventDefault();
      const txt = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, txt);
    });
    root.addEventListener("keydown", (e) => {
      if (!ed) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(e.shiftKey ? 1 : -1); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); undo(1); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveDoc(); }
      else if (e.key === "Escape") { if (!$("#ledMenu").hidden) $("#ledMenu").hidden = true; else if (ed.panel) openPanel(ed.panel); else if (ed.sel) select(null); }
    });
    window.addEventListener("resize", () => fitCanvas());
  }
  function redrawBlock(b) {
    const el = blockEl(b.id); if (!el) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = paperHTML({ ...ed.doc, blocks: [b] }, "edit");
    const nb = tmp.querySelector(".lb"); if (nb) { nb.classList.add("sel"); el.replaceWith(nb); }
    fitCanvas();
  }
  function refreshChips(f) {
    const v = val(ed.doc, f);
    document.querySelectorAll(`#ledFit .ltf[data-f="${CSS.escape(f)}"]`).forEach((s) => { s.innerHTML = v ? h(v).replace(/\n/g, "<br>") : h(f); s.classList.toggle("on", !!v); });
    fitCanvas(); missCount();
  }

  /* menu + storage */
  if (typeof PAGES !== "undefined" && !PAGES.some((p) => p[0] === "letters")) {
    const i = PAGES.findIndex((p) => p[0] === "expenses");
    PAGES.splice(i + 1, 0, ["letters", "Letters & emails", "email"]);
    
  }
})();
