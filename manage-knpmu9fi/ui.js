/* Outram dashboard v2: button icons, grouped menu, phone tab bar, version check. */
(function () {
  "use strict";

  /* ---------- icons: the website's two-tone style (black outline, yellow details) ---------- */
  var P = {
    plus: '<path class="o" d="M12 5v14M5 12h14"/>',
    edit: '<path class="o" d="M4 20h4L18.5 9.5l-4-4L4 16z"/><path class="y" d="M14.5 5.5l4 4 1.6-1.6a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0z"/>',
    trash: '<path class="o" d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/><path class="ys" d="M10 11v5M14 11v5"/>',
    whatsapp: '<path class="o" d="M7.4 20.3A9 9 0 1 0 3.7 16.6L2.4 21.6z"/><path class="y" d="M8.05 7.95c.45-.45 1.15-.4 1.5.12l.95 1.4c.3.45.22 1.05-.18 1.4l-.55.45c.55 1.15 1.45 2.05 2.6 2.6l.45-.55c.35-.4.95-.48 1.4-.18l1.4.95c.52.35.57 1.05.12 1.5l-.75.75c-.65.65-1.65.85-2.5.45-2.2-1.05-3.95-2.8-5-5-.4-.85-.2-1.85.45-2.5z"/>',
    check: '<circle class="y" cx="12" cy="12" r="9"/><path class="o" d="M8 12.3l2.8 2.8 5.4-5.5"/>',
    x: '<path class="o" d="M6 6l12 12M18 6L6 18"/>',
    open: '<path class="o" d="M14 4h6v6M20 4l-9 9"/><path class="o" d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    print: '<path class="o" d="M7 9V3.5h10V9"/><rect class="o" x="3" y="9" width="18" height="8" rx="2"/><path class="y" d="M7 14h10v6.5H7z"/>',
    download: '<path class="o" d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path class="ys" d="M4 19.5h16"/>',
    calendar: '<rect class="o" x="3" y="5" width="18" height="16" rx="2"/><path class="o" d="M3 10h18M8 3v4M16 3v4"/><rect class="yd" x="7" y="13" width="4" height="4" rx="1"/>',
    invoice: '<path class="o" d="M6 3h9l4 4v14H6z"/><path class="o" d="M15 3v4h4"/><path class="ys" d="M9 12h7M9 16h5"/>',
    receipt: '<path class="o" d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path class="ys" d="M9 8h6M9 12h6"/>',
    cash: '<rect class="o" x="2.5" y="6" width="19" height="12" rx="2"/><circle class="y" cx="12" cy="12" r="2.8"/>',
    mixer: '<path class="o" d="M9 15l-3 5.5M13.2 14l3.2 3.6"/><g transform="rotate(-32 11 9.5)"><path class="y" d="M6.5 4.5h7.5l4.5 3v4l-4.5 3H6.5a2.5 2.5 0 0 1-2.5-2.5v-5a2.5 2.5 0 0 1 2.5-2.5z"/></g><circle class="o" cx="17.8" cy="19.1" r="2.1"/>',
    wrench: '<path class="o" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/><circle class="yd" cx="5.1" cy="18.9" r="1.2"/>',
    clock: '<circle class="o" cx="12" cy="12" r="9.5"/><path class="ys" d="M12 12V5.8"/><path class="o" d="M12 12l3.6 2.1"/><circle class="yd" cx="12" cy="12" r="1.1"/>',
    mail: '<rect class="o" x="2" y="5" width="20" height="14" rx="2"/><path class="o" d="M2.5 6.5L12 13l9.5-6.5"/><circle class="y" cx="20" cy="5" r="2.6"/>',
    copy: '<rect class="o" x="8" y="8" width="12" height="12" rx="2"/><path class="o" d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    eye: '<path class="o" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="y" cx="12" cy="12" r="3"/>',
    userplus: '<circle class="o" cx="9" cy="8" r="4"/><path class="o" d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path class="ys" d="M19 8v6M16 11h6"/>',
    signout: '<path class="o" d="M10 4H5v16h5M16 8l4 4-4 4M20 12H9"/>',
    left: '<path class="o" d="M15 5l-7 7 7 7"/>',
    right: '<path class="o" d="M9 5l7 7-7 7"/>',
    photo: '<rect class="o" x="3" y="5" width="18" height="14" rx="2"/><path class="o" d="M3 16l5-5 4 4 3-3 6 6"/><circle class="yd" cx="16" cy="9" r="1.6"/>',
    truck: '<path class="o" d="M2.5 7h11v9.5h-11z"/><path class="y" d="M13.5 9.5h4l3.5 3.8v3.2h-7.5z"/><circle class="o" cx="6.5" cy="17.5" r="1.8"/><circle class="o" cx="17" cy="17.5" r="1.8"/>',
    undo: '<path class="o" d="M9 14L4 9l5-5"/><path class="o" d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    clipboard: '<rect class="o" x="5" y="4" width="14" height="17" rx="2"/><path class="y" d="M9 2.5h6v3H9z"/><path class="ys" d="M8.5 12l2 2 4-4"/>',
    template: '<rect class="o" x="3" y="3" width="18" height="18" rx="2"/><path class="o" d="M3 9h18M9 9v12"/><rect class="yd" x="12" y="12" width="6" height="2.5" rx="1"/>',
    sheet: '<rect class="o" x="3" y="4" width="18" height="16" rx="2"/><path class="o" d="M3 9h18M3 14h18M9 4v16"/>',
    tag: '<path class="o" d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle class="y" cx="7.5" cy="7.5" r="1.8"/>',
    phone: '<path class="o" d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/><path class="ys" d="M14.5 2.5a7 7 0 0 1 7 7M14.5 6a3.5 3.5 0 0 1 3.5 3.5"/>',
    pen: '<path class="o" d="M3 21c3-1 5-3 7-5"/><path class="o" d="M14 4l6 6-8 8-6-6z"/><path class="yd" d="M14 4l3-1.5L21.5 7 20 10z"/>',
    home: '<path class="o" d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/><rect class="yd" x="10.2" y="15" width="3.6" height="6"/>',
    menu: '<path class="o" d="M4 7h16M4 12h16M4 17h16"/>',
    refresh: '<path class="o" d="M20 11a8 8 0 1 0-2.3 5.7"/><path class="o" d="M20 4v7h-7"/>'
  };
  function svg(name, cls) {
    return '<svg class="uic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + P[name] + "</svg>";
  }
  window.uiIcon = svg;

  /* label -> icon. First match wins. */
  var RULES = [
    [/^(‹|◀|<)$/, "left", "Previous"], [/^(›|▶|>)$/, "right", "Next"], [/^(✕|×)$/, "x", "Close"],
    [/whatsapp/i, "whatsapp"], [/gmail/i, "mail"],
    [/remove photo/i, "photo"], [/^(delete|remove|clear)/i, "trash"],
    [/^edit|signature/i, "edit"],
    [/print|pdf|^colour$|black (&|and) white|blank \(/i, "print"],
    [/download/i, "download"],
    [/record payment|^paid$|got paid|payment/i, "cash"],
    [/receipt/i, "receipt"],
    [/count (my )?cash|save count/i, "cash"],
    [/expense/i, "receipt"],
    [/booking|^calendar$|^today$/i, "calendar"],
    [/invoice|quote/i, "invoice"],
    [/agreement/i, "clipboard"],
    [/customer/i, "userplus"],
    [/mixer|^add a mixer/i, "mixer"],
    [/log service/i, "wrench"],
    [/listing/i, "tag"],
    [/letter|email|mail/i, "mail"],
    [/template/i, "template"],
    [/copy/i, "copy"],
    [/preview/i, "eye"],
    [/history/i, "clock"],
    [/mark delivered/i, "truck"], [/mark returned/i, "undo"], [/mark done|^done$|^mark /i, "check"],
    [/spreadsheet/i, "sheet"],
    [/sign out/i, "signout"],
    [/^save|^use this|^use placeholder/i, "check"],
    [/^cancel$|^close$/i, "x"],
    [/^open|go to/i, "open"],
    [/^\+|^add/i, "plus"]
  ];
  function pick(t) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(t)) return RULES[i];
    return null;
  }
  function decorate(root) {
    var list = root.querySelectorAll("button.btn, a.btn");
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.getAttribute("data-ui") === "1" || b.classList.contains("menu") || b.classList.contains("x")) continue;
      b.setAttribute("data-ui", "1");
      if (b.querySelector("svg,img")) continue;
      var t = (b.textContent || "").replace(/\s+/g, " ").trim();
      if (!t) continue;
      var r = pick(t);
      if (!r) continue;
      if (r[2]) { b.innerHTML = svg(r[1]); b.setAttribute("aria-label", r[2]); b.classList.add("ico-only"); }
      else b.insertAdjacentHTML("afterbegin", svg(r[1]));
    }
  }
  window.uiDecorate = decorate;

  /* ---------- grouped menu ---------- */
  var GROUPS = [
    ["", ["home", "calendar"]],
    ["Rentals", ["bookings", "agreements", "mixers", "customers"]],
    ["Money", ["docs", "payments", "expenses", "report", "cash"]],
    ["Messages", ["letters", "content"]],
    ["Website", ["visits"]],
    ["", ["settings"]]
  ];
  function item(p) {
    return '<a href="#' + p[0] + '" data-k="' + p[0] + '" title="' + p[1].replace(/"/g, "&quot;") + '"><span class="ico-w">' + window.ic(p[2], "b") + '</span><span class="ico-k">' + window.ic(p[2], "k") + "</span><span>" + p[1] + "</span></a>";
  }
  function navHtml() {
    var pages = (typeof PAGES !== "undefined" && PAGES) || [];
    var by = {}; pages.forEach(function (p) { by[p[0]] = p; });
    var used = {}, h = "";
    GROUPS.forEach(function (g) {
      var items = g[1].filter(function (k) { return by[k]; });
      if (!items.length) return;
      h += '<div class="ngrp">' + (g[0] ? '<div class="ngt">' + g[0] + "</div>" : "");
      items.forEach(function (k) { used[k] = 1; var p = by[k]; h += item(p); });
      h += "</div>";
    });
    var rest = pages.filter(function (p) { return !used[p[0]]; });
    if (rest.length) {
      h += '<div class="ngrp"><div class="ngt">More</div>';
      rest.forEach(function (p) { h += item(p); });
      h += "</div>";
    }
    return h;
  }
  function newNav() {
    var n = document.getElementById("nav"); if (!n) return;
    n.innerHTML = navHtml();
    var p = (location.hash || "#home").slice(1).split("/")[0] || "home";
    n.querySelectorAll("a").forEach(function (a) { a.classList.toggle("on", a.dataset.k === p); });
  }
  window.nav = newNav;

  /* ---------- phone / iPad portrait tab bar ---------- */
  var TABS = [["home", "Home", "home"], ["bookings", "Bookings", "truck"], ["docs", "Invoices", "invoice"], ["payments", "Payments", "cash"]];
  function tabbar() {
    if (document.getElementById("tabbar")) return;
    var d = document.createElement("nav");
    d.id = "tabbar"; d.className = "tabbar"; d.setAttribute("aria-label", "Main pages");
    d.innerHTML = TABS.map(function (t) { return '<a href="#' + t[0] + '" data-k="' + t[0] + '">' + svg(t[2]) + "<span>" + t[1] + "</span></a>"; }).join("") +
      '<button type="button" id="tabMore">' + svg("menu") + "<span>More</span></button>";
    document.body.appendChild(d);
    document.getElementById("tabMore").addEventListener("click", function (e) { e.stopPropagation(); var s = document.getElementById("side"); if (s) s.classList.add("open"); });
  }
  function markTabs() {
    var p = (location.hash || "#home").slice(1).split("/")[0] || "home";
    var inTabs = TABS.some(function (t) { return t[0] === p; });
    document.querySelectorAll("#tabbar a").forEach(function (a) { a.classList.toggle("on", a.dataset.k === p); });
    var m = document.getElementById("tabMore"); if (m) m.classList.toggle("on", !inTabs);
    document.querySelectorAll("#nav a").forEach(function (a) { a.classList.toggle("on", a.dataset.k === p); });
  }
  window.addEventListener("hashchange", markTabs);

  /* ---------- version: show it, and refresh when a newer one is published ---------- */
  var VER = window.APP_VERSION || "";
  function showVersion() {
    var f = document.querySelector(".side .foot"); if (!f || document.getElementById("appVer")) return;
    var s = document.createElement("span"); s.id = "appVer"; s.className = "ver"; s.textContent = "Version " + VER;
    f.appendChild(s);
  }
  function busy() {
    var ov = document.getElementById("ov");
    var led = document.querySelector(".led:not([hidden])");
    return (ov && ov.classList.contains("show")) || !!led || (window.cloudPending && window.cloudPending());
  }
  var checking = false, updateWaiting = "";
  function applyUpdate(v) {
    /* reload once per new version; if the site still serves the old page, just offer the button */
    var tried = ""; try { tried = sessionStorage.getItem("outramUpd") || ""; } catch (e) {}
    if (tried === v) { offerUpdate(v); return; }
    try { sessionStorage.setItem("outramUpd", v); } catch (e) {}
    location.replace(location.pathname + "?v=" + encodeURIComponent(v) + location.hash);
  }
  function offerUpdate(v) {
    updateWaiting = v;
    if (document.getElementById("updBar")) return;
    var b = document.createElement("div"); b.id = "updBar"; b.className = "updbar"; b.setAttribute("role", "status");
    b.innerHTML = "<span><b>New version " + v.replace(/[<>&"]/g, "") + "</b> is ready.</span>";
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "btn sm y"; btn.innerHTML = svg("refresh") + "Update now";
    btn.addEventListener("click", function () { location.replace(location.pathname + "?v=" + encodeURIComponent(v) + "&r=" + Date.now() + location.hash); });
    b.appendChild(btn); document.body.appendChild(b);
  }
  function checkVersion() {
    if (checking || !VER) return; checking = true;
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      checking = false;
      var v = j && j.version; if (!v || v === VER) return;
      if (!busy()) applyUpdate(v); else offerUpdate(v);
    }).catch(function () { checking = false; });
  }
  setInterval(function () { var t = ""; try { t = sessionStorage.getItem("outramUpd") || ""; } catch (e) {} if (updateWaiting && updateWaiting !== t && !busy()) applyUpdate(updateWaiting); }, 15000);
  setInterval(checkVersion, 5 * 60 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkVersion(); });

  /* ---------- collapsible sidebar (computer and iPad sideways) ---------- */
  var MARK = '<svg class="mark" viewBox="117 399 187 196" aria-hidden="true"><path fill="#FFC000" d="M117 399L162 444L128.5 477.5L117 466Z"/><path fill="#FFFFFF" d="M177 457L210 490L117 583L117 517Z"/><path fill="#FFC000" d="M224 509L304 589L244 589L224 569L198 595L138 595Z"/></svg>';
  function setMini(on) {
    document.documentElement.classList.toggle("nav-mini", on);
    try { localStorage.setItem("outramNavMini", on ? "1" : "0"); } catch (e) {}
    var t = document.getElementById("navTog");
    if (t) { t.innerHTML = svg(on ? "right" : "left"); t.setAttribute("aria-label", on ? "Show the full menu" : "Shrink the menu"); t.title = t.getAttribute("aria-label"); }
  }
  function collapseSetup() {
    var br = document.querySelector(".side .brand"); if (!br || document.getElementById("navTog")) return;
    br.insertAdjacentHTML("afterbegin", MARK);
    var t = document.createElement("button"); t.type = "button"; t.id = "navTog"; t.className = "nav-tog";
    t.addEventListener("click", function () { setMini(!document.documentElement.classList.contains("nav-mini")); });
    br.appendChild(t);
    var on = false; try { on = localStorage.getItem("outramNavMini") === "1"; } catch (e) {}
    setMini(on);
    var so = document.querySelector(".side .foot .so"); if (so && !so.querySelector("svg")) { so.insertAdjacentHTML("afterbegin", svg("signout")); so.title = "Sign out"; }
  }

  /* ---------- start ---------- */
  var busyFrame = false;
  var mo = new MutationObserver(function () {
    if (busyFrame) return; busyFrame = true;
    requestAnimationFrame(function () { busyFrame = false; decorate(document.body); markTabs(); });
  });
  function start() {
    if (typeof window.ic === "function") newNav();
    tabbar(); showVersion(); decorate(document.body); markTabs();
    var bx = document.querySelector("#login .box");
    if (bx && VER && !document.getElementById("lgVer")) { var lv = document.createElement("div"); lv.id = "lgVer"; lv.className = "lg-ver"; lv.textContent = "Version " + VER; bx.appendChild(lv); }
    mo.observe(document.body, { childList: true, subtree: true });
    collapseSetup();
    setTimeout(checkVersion, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
