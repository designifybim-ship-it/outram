/* Outram Concrete & Asphalt Solutions Inc — site.js
   Shared behaviour for every page. Every lookup is guarded, so a page
   without a given element simply skips that feature. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceMQ && reduceMQ.matches); }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  var hasIO = "IntersectionObserver" in window;
  /* a gentle fade-up when a page opens, for browsers without page transitions */
  if (!("onpagereveal" in window) && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) document.documentElement.classList.add("pg-fade");

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }
  window.outramToast = toast;

  /* ---------- Year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Header: stuck on scroll ---------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("stuck", window.scrollY > 10); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  var burger = $("#burger");
  var nav = $("#site-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("open", open);
      setMenu(open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && nav.classList.contains("open")) { burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); nav.classList.remove("open"); setMenu(false); }
    });
    window.matchMedia("(min-width:901px) and (orientation:landscape), (min-width:1101px)").addEventListener("change", function (m) { if (m.matches && nav.classList.contains("open")) { burger.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); setMenu(false); } });
  }
  function setMenu(open) {
    doc.documentElement.classList.toggle("menu-open", open);
    var h = $(".site-header"); if (h) h.classList.toggle("menu-on", open);
  }

  /* ---------- open / closed status (Barbados time, Mon-Sat 9-5) ---------- */
  (function () {
    var els = doc.querySelectorAll("[data-open-status]");
    if (!els.length) return;
    function update() {
      var now = new Date(Date.now() - 4 * 3600 * 1000), d = now.getUTCDay(), m = now.getUTCHours() * 60 + now.getUTCMinutes();
      var open = d >= 1 && d <= 6 && m >= 540 && m < 1020;
      var txt = open ? "Open now \u00b7 until 5 pm" : (d === 6 && m >= 1020) || d === 0 ? "Closed \u00b7 opens Monday 9 am" : m < 540 ? "Closed \u00b7 opens today 9 am" : "Closed \u00b7 opens tomorrow 9 am";
      for (var i = 0; i < els.length; i++) { els[i].classList.toggle("is-open", open); var b = els[i].querySelector("b"); if (b) b.textContent = txt; }
    }
    update(); setInterval(update, 60000);
  })();

  /* ---------- More dropdown ---------- */
  var moreBtn = $(".more-btn");
  var moreMenu = moreBtn ? doc.getElementById(moreBtn.getAttribute("aria-controls")) : null;
  function placeMore() {
    var hd = $(".site-header");
    if (!hd || !moreMenu) return;
    moreMenu.style.top = window.matchMedia("(min-width:901px) and (orientation:landscape), (min-width:1101px)").matches ? Math.max(0, hd.getBoundingClientRect().bottom) + "px" : "";
  }
  window.addEventListener("scroll", function () { if (moreMenu && moreMenu.classList.contains("open")) placeMore(); }, { passive: true });
  window.addEventListener("resize", placeMore);
  function setMore(open) {
    if (!moreBtn || !moreMenu) return;
    moreBtn.setAttribute("aria-expanded", String(open));
    clearTimeout(moreMenu._t);
    if (open) {
      placeMore();
      moreMenu.hidden = false;
      moreMenu.getBoundingClientRect();
      moreMenu.classList.add("open");
    } else {
      moreMenu.classList.remove("open");
      moreMenu._t = setTimeout(function () { if (!moreMenu.classList.contains("open")) moreMenu.hidden = true; }, 260);
    }
  }
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMore(moreBtn.getAttribute("aria-expanded") !== "true");
    });
    doc.addEventListener("click", function (e) {
      if (moreMenu.classList.contains("open") && !moreMenu.contains(e.target) && !moreBtn.contains(e.target)) setMore(false);
    });
  }
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (moreBtn && moreBtn.getAttribute("aria-expanded") === "true") { setMore(false); moreBtn.focus(); }
    if (burger && nav && nav.classList.contains("open")) {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
      nav.classList.remove("open");
      setMenu(false);
      burger.focus();
    }
  });

  /* ---------- Animated icons ---------- */
  function replay(svg) {
    if (!svg || reduced() || doc.hidden) return;
    svg.classList.remove("play");
    svg.getBoundingClientRect();
    svg.classList.add("play");
  }
  var visibleIcons = new Set();
  var cycleOffset = 0;
  var iconIO = null;
  function watchIcons(scope) {
    var icons = $$("svg.ic", scope || doc);
    if (!icons.length || reduced()) return;
    if (!hasIO) return;
    if (!iconIO) {
      iconIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var svg = en.target;
          if (en.isIntersecting) {
            visibleIcons.add(svg);
            if (!svg.dataset.played) {
              svg.dataset.played = "1";
              setTimeout(function () { replay(svg); }, 150);
            }
          } else {
            visibleIcons.delete(svg);
          }
        });
      }, { threshold: 0.4 });
    }
    icons.forEach(function (svg) {
      if (svg.dataset.watched) return;
      svg.dataset.watched = "1";
      iconIO.observe(svg);
    });
  }
  watchIcons();
  if (!reduced()) {
    setInterval(function () {
      if (doc.hidden || !visibleIcons.size) return;
      var list = Array.from(visibleIcons).filter(function (s) { return s.isConnected; });
      if (!list.length) return;
      var n = Math.min(8, list.length);
      if (cycleOffset >= list.length) cycleOffset = 0;
      for (var i = 0; i < n; i++) {
        (function (svg, d) { setTimeout(function () { replay(svg); }, d); })(list[(cycleOffset + i) % list.length], i * 220);
      }
      cycleOffset += n;
    }, 4500);
  }
  var HOVER_SEL = ".card,.tcard,.parish,.proj,.tip,.box,.step,.opt,.chip,.float-card,.ft-contact,.call-block,.mini-stat,.g-tile,.rev,a,button,li";
  doc.addEventListener("mouseover", function (e) {
    if (reduced()) return;
    var host = e.target.closest ? e.target.closest(HOVER_SEL) : null;
    if (!host) return;
    if (e.relatedTarget && host.contains(e.relatedTarget)) return;
    $$("svg.ic", host).slice(0, 4).forEach(replay);
  });
  window.outramIcons = {
    replay: replay,
    replayIn: function (scope) { if (scope) $$("svg.ic", scope).forEach(function (s, i) { setTimeout(function () { replay(s); }, 120 + i * 60); }); },
    watch: watchIcons
  };

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$(".reveal");
  if (revealEls.length) {
    revealEls.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("reveal"); }) : [el];
      var idx = Math.min(sibs.indexOf(el), 5);
      if (idx > 0) el.style.setProperty("--rd", (Math.min(idx, 4) * 60) + "ms");
    });
    var showAll = function () { revealEls.forEach(function (el) { el.classList.add("in"); }); };
    if (!hasIO || reduced()) {
      showAll();
    } else {
      var rIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); rIO.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
      revealEls.forEach(function (el) { rIO.observe(el); });
      /* safety net for fast scrolling and anchor jumps: anything above the fold bottom is shown */
      var ticking = false;
      var sweep = function () {
        ticking = false;
        var h = window.innerHeight;
        revealEls.forEach(function (el) {
          if (el.classList.contains("in")) return;
          if (el.getBoundingClientRect().top < h) { el.classList.add("in"); rIO.unobserve(el); }
        });
      };
      window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
      window.addEventListener("load", sweep);
      window.addEventListener("hashchange", function () { setTimeout(sweep, 60); });
      setTimeout(sweep, 400);
    }
  }

  /* ---------- Count-up stats ---------- */
  var counters = $$("[data-count]");
  if (counters.length) {
    var runCount = function (el) {
      var end = parseFloat(el.getAttribute("data-count")) || 0;
      if (reduced()) { el.textContent = String(end); return; }
      var start = null, dur = 1300;
      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!hasIO || reduced()) {
      counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
    } else {
      counters.forEach(function (el) { el.textContent = "0"; });
      var cIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { runCount(en.target); cIO.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cIO.observe(el); });
    }
  }

  /* ---------- Testimonial carousel ---------- */
  var tStage = $(".t-stage");
  if (tStage) {
    var slides = $$(".t-slide", tStage);
    var dots = $$(".t-dots button");
    var cur = 0, tTimer = null;
    var show = function (i, fromUser) {
      if (!slides.length) return;
      i = (i + slides.length) % slides.length;
      if (i === cur && !fromUser) return;
      var out = slides[cur];
      var inn = slides[i];
      var swap = function () {
        slides.forEach(function (s, k) { s.hidden = k !== i; s.classList.remove("fade"); });
        dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
        cur = i;
        if (inn) {
          inn.classList.add("fade");
          requestAnimationFrame(function () { requestAnimationFrame(function () { inn.classList.remove("fade"); }); });
          window.outramIcons.replayIn(inn);
        }
      };
      if (reduced() || !out || out === inn) { swap(); return; }
      out.classList.add("fade");
      setTimeout(swap, 420);
    };
    var startT = function () {
      stopT();
      if (reduced() || slides.length < 2) return;
      tTimer = setInterval(function () { if (!doc.hidden) show(cur + 1); }, 7000);
    };
    var stopT = function () { if (tTimer) { clearInterval(tTimer); tTimer = null; } };
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k, true); startT(); }); });
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stopT(); else startT(); });
    startT();
  }

  /* ---------- WhatsApp message forms ---------- */
  $$("form.wa-form").forEach(function (form) {
    var link = $(".wa-send", form);
    var val = function (name) {
      var el = form.elements[name];
      return el && el.value ? String(el.value).trim() : "";
    };
    var build = function () {
      var name = [val("first"), val("last")].filter(Boolean).join(" ");
      var parts = ["Hi Outram, my name is " + (name || "...") + "."];
      if (val("need")) parts.push("I need: " + val("need") + ".");
      if (val("parish")) parts.push("Parish: " + val("parish") + ".");
      if (val("phone")) parts.push("Phone: " + val("phone") + ".");
      if (val("email")) parts.push("Email: " + val("email") + ".");
      if (val("msg")) parts.push("Details: " + val("msg"));
      return "https://wa.me/12468223288?text=" + encodeURIComponent(parts.join(" "));
    };
    var update = function () { if (link) link.href = build(); };
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      update();
      window.open(build(), "_blank", "noopener");
    });
    update();
  });

  /* ---------- Copy buttons ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = doc.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        doc.body.appendChild(ta);
        ta.select();
        var ok = doc.execCommand("copy");
        doc.body.removeChild(ta);
        if (ok) { resolve(); } else { reject(new Error("copy failed")); }
      } catch (err) { reject(err); }
    });
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      copyText(text).then(function () { toast("Copied: " + text); }, function () { toast("Couldn't copy. Please copy it by hand: " + text); });
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var lb = $("#lightbox");
  var photoTiles = $$("button.g-tile[data-full]");
  if (lb && photoTiles.length) {
    var lbImg = $("img", lb), lbCap = $("figcaption", lb), lbIdx = 0;
    var openAt = function (i) {
      lbIdx = (i + photoTiles.length) % photoTiles.length;
      var t = photoTiles[lbIdx];
      if (lbImg) {
        /* show the new photo only once it has loaded, so the old one never flashes and the box doesn't jump */
        var src = t.getAttribute("data-full"), fig = lbImg.parentNode;
        lbImg.removeAttribute("width"); lbImg.removeAttribute("height");
        lbImg.alt = t.getAttribute("data-alt") || "";
        if (lbImg.getAttribute("src") !== src) {
          lbImg.removeAttribute("src"); fig.classList.add("loading");
          var pre = new Image();
          pre.onload = pre.onerror = function () {
            if (photoTiles[lbIdx] !== t) return;
            lbImg.src = src; fig.classList.remove("loading");
          };
          pre.src = src;
        }
      }
      if (lbCap) lbCap.textContent = t.getAttribute("data-caption") || "";
      if (!lb.open) {
        if (typeof lb.showModal === "function") { lb.showModal(); }
        else { window.open(t.getAttribute("data-full"), "_blank", "noopener"); }
      }
    };
    photoTiles.forEach(function (t, i) {
      t.addEventListener("click", function () { openAt(i); });
      /* start loading the big photo as soon as a finger or mouse lands on it */
      var warm = function () { if (!t._warm) { t._warm = 1; (new Image()).src = t.getAttribute("data-full"); } };
      t.addEventListener("pointerenter", warm); t.addEventListener("touchstart", warm, { passive: true });
    });
    var closeBtn = $(".lb-close", lb);
    if (closeBtn) closeBtn.addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); openAt(lbIdx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); openAt(lbIdx - 1); }
    });
  }

  /* ---------- Homepage video ---------- */
  $$(".vid-wrap").forEach(function (wrap) {
    var video = $("video", wrap);
    var btn = $(".vplay", wrap);
    if (!video || !btn) return;
    btn.addEventListener("click", function () {
      video.controls = true;
      wrap.classList.add("playing");
      var p = video.play();
      if (p && typeof p.catch === "function") p.catch(function () { /* playback blocked: controls stay visible */ });
    });
    video.addEventListener("ended", function () {
      wrap.classList.remove("playing");
      video.controls = false;
      try { video.currentTime = 0; } catch (e) { /* ignore */ }
      video.load();
    });
  });

  /* ---------- Live data from the Outram dashboard (Firebase, read-only) ---------- */
  var liveP = null;
  function strVal(f) { return f && (f.stringValue != null ? f.stringValue : f.integerValue != null ? String(f.integerValue) : ""); }
  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    return fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (r) {
      clearTimeout(t);
      if (r.status === 404) return {};
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  window.outramLive = function () {
    if (liveP) return liveP;
    var C = window.OUTRAM_FIREBASE || {};
    if (!C.apiKey || !C.projectId || String(C.apiKey).indexOf("PASTE") === 0 || !window.fetch) {
      liveP = Promise.resolve({ fullDates: {}, listings: [], mixers: [] });
      return liveP;
    }
    var base = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(C.projectId) + "/databases/(default)/documents/public/site";
    var key = "key=" + encodeURIComponent(C.apiKey);
    var arr = function (f) { return f && f.arrayValue && f.arrayValue.values || []; };
    var site = fetchJSON(base + "?" + key).then(function (d) {
      var out = { full: {}, mixers: [] };
      var fl = d && d.fields || {};
      arr(fl.fullDates).forEach(function (v) { if (v.stringValue) out.full[v.stringValue] = true; });
      /* each working mixer, with the days it is already booked */
      arr(fl.mixers).forEach(function (v) {
        var f = v.mapValue && v.mapValue.fields || {};
        var m = { id: strVal(f.id), name: strVal(f.name), model: strVal(f.model), booked: {} };
        arr(f.booked).forEach(function (b) { if (b.stringValue) m.booked[b.stringValue] = true; });
        if (m.id && m.name) out.mixers.push(m);
      });
      return out;
    }).catch(function () { return { full: {}, mixers: [] }; });
    var list = fetchJSON(base + "/listings?pageSize=100&" + key).then(function (d) {
      return (d.documents || []).map(function (x) {
        var f = x.fields || {};
        return { id: String(x.name || "").split("/").pop(), title: strVal(f.title), condition: strVal(f.condition), price: strVal(f.price),
          desc: strVal(f.desc), status: strVal(f.status) || "Available", photo: strVal(f.photo), created: strVal(f.created) };
      });
    }).catch(function () { return []; });
    var rent = fetchJSON(base + "/rentals?pageSize=100&" + key).then(function (d) {
      var out = {};
      (d.documents || []).forEach(function (x) {
        var f = x.fields || {};
        var num = function (v) { return v ? Number(v.integerValue != null ? v.integerValue : v.doubleValue) || 0 : 0; };
        out[String(x.name || "").split("/").pop()] = { name: strVal(f.name), model: strVal(f.model), desc: strVal(f.desc), photo: strVal(f.photo), price: num(f.price), order: num(f.order) };
      });
      return out;
    }).catch(function () { return {}; });
    liveP = Promise.all([site, list, rent]).then(function (r) {
      /* each working mixer: name and booked days from the summary, photo, price and description from its rental card */
      var mixers = r[0].mixers.map(function (m) {
        var c = r[2][m.id] || {};
        return { id: m.id, name: c.name || m.name, model: c.model || m.model, desc: c.desc || "", photo: c.photo || "", price: c.price || 0, order: c.order || 0, booked: m.booked };
      }).sort(function (a, b) { return a.order - b.order; });
      return { fullDates: r[0].full, mixers: mixers, listings: r[1] };
    });
    return liveP;
  };

  /* ---------- rental mixers: shared helpers (Rent page and Book online) ---------- */
  var MXV = "outram-mx-view";
  var mxEsc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var mxOkImg = function (s) { return /^data:image\/(jpeg|png|webp);base64,/.test(s) || /^https:\/\//.test(s) || /^\/img\/[\w\-\/]+\.(jpe?g|png|webp)$/.test(s); };
  var MX_ICON = '<svg class="ic xl" viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="M9 15l-3 5.5M13.2 14l3.2 3.6"/><g class="a-churn"><g transform="rotate(-32 11 9.5)"><path class="y" d="M6.5 4.5h7.5l4.5 3v4l-4.5 3H6.5a2.5 2.5 0 0 1-2.5-2.5v-5a2.5 2.5 0 0 1 2.5-2.5z"/></g></g><g class="a-spin"><circle class="o w" cx="17.8" cy="19.1" r="2.1"/><path class="o" d="M17.8 17.6v3"/></g></svg>';
  window.outramMx = {
    photo: function (m) {
      return mxOkImg(m.photo) ? '<img class="mx-img" src="' + mxEsc(m.photo) + '" alt="' + mxEsc(m.name) + '" loading="lazy">' : '<div class="mx-img none">' + MX_ICON + "</div>";
    },
    price: function (m) { var f = function (n) { return "$" + (Math.round(n * 100) / 100).toLocaleString("en-US"); }; return m.price ? f(m.price) + " <span>a day</span>" + (m.week ? '<em class="mx-week">' + f(m.week) + " a week</em>" : "") : '<span class="ask">Ask for the rate</span>'; },
    esc: mxEsc,
    view: function () { try { return localStorage.getItem(MXV) === "list" ? "list" : "grid"; } catch (e) { return "grid"; } },
    setView: function (v) { try { localStorage.setItem(MXV, v); } catch (e) { /* ignore */ } },
    /* grid / list switch: two small buttons that flip the view class on a container */
    toggle: function (box, onChange) {
      var v = window.outramMx.view();
      var wrap = document.createElement("div");
      wrap.className = "mx-view";
      wrap.setAttribute("role", "group");
      wrap.setAttribute("aria-label", "Show mixers as");
      wrap.innerHTML = '<button type="button" data-v="grid" aria-label="Grid view"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>Grid</button>' +
        '<button type="button" data-v="list" aria-label="List view"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="5" height="5" rx="1.2"/><rect x="3.5" y="15" width="5" height="5" rx="1.2"/><path d="M11.5 6.5h9M11.5 17.5h9"/></svg>List</button>';
      function set(x) {
        v = x;
        box.classList.toggle("is-list", v === "list");
        Array.prototype.forEach.call(wrap.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === v ? "true" : "false"); });
        if (onChange) onChange(v);
      }
      wrap.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("button[data-v]") : null;
        if (!b) return;
        window.outramMx.setView(b.getAttribute("data-v"));
        set(b.getAttribute("data-v"));
      });
      set(v);
      return wrap;
    }
  };

  /* ---------- rental and sale cards ---------- */
  (function (X) {
    var DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    X.freeFrom = function (m) {
      var t = new Date(); t.setHours(12, 0, 0, 0);
      for (var i = 1; i <= 120; i++) {
        var d = new Date(t); d.setDate(t.getDate() + i);
        var k = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
        if (d.getDay() === 0) continue;
        if (!(m.booked || {})[k]) return i === 1 ? "Free from tomorrow" : "Free from " + DN[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()];
      }
      return "Booked up for now";
    };
    X.rentCard = function (m) {
      var href = "/booking?svc=rental" + (m.id ? "&mixer=" + encodeURIComponent(m.id) : "") + "#booker";
      return '<article class="mx-card">' + X.photo(m) +
        '<div class="mx-body"><div class="mx-top"><h3>' + X.esc(m.name) + '</h3><p class="mx-price">' + X.price(m) + "</p></div>" +
        (m.model ? '<p class="mx-model">' + X.esc(m.model) + "</p>" : "") +
        (m.desc ? '<p class="mx-desc">' + X.esc(m.desc) + "</p>" : "") +
        '<p class="mx-free"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="M2.5 7h11v9.5h-11z"/><path class="y" d="M13.5 9.5h4l3.5 3.8v3.2h-7.5z"/><circle class="o w" cx="6.5" cy="17.5" r="1.8"/><circle class="o w" cx="17" cy="17.5" r="1.8"/></svg><span>' + X.esc(m.free || X.freeFrom(m)) + "</span></p>" +
        '<a class="btn btn-black" href="' + href + '">Enquire</a></div></article>';
    };
    X.saleCard = function (l) {
      var ask = "https://wa.me/12468223288?text=" + encodeURIComponent("Hi Outram, I'm interested in the " + l.title + " you have for sale.");
      return '<article class="mx-card">' + X.photo({ photo: l.photo, name: l.title }) +
        '<div class="mx-body">' + (l.status === "Reserved" ? '<span class="tag black mx-tag">Reserved</span>' : "") +
        '<div class="mx-top"><h3>' + X.esc(l.title) + '</h3><p class="mx-price">' + (l.price ? X.esc(l.price) : '<span class="ask">Message for price</span>') + "</p></div>" +
        (l.condition ? '<p class="mx-model">' + X.esc(l.condition) + "</p>" : "") +
        (l.desc ? '<p class="mx-desc">' + X.esc(l.desc) + "</p>" : "") +
        '<a class="btn btn-black" href="' + ask + '" target="_blank" rel="noopener">Enquire</a></div></article>';
    };
    X.forSale = function (live) {
      return (live.listings || []).filter(function (l) { return l.status !== "Sold" && l.title; })
        .sort(function (a, b) { return (a.status === "Reserved") - (b.status === "Reserved") || (b.created || "").localeCompare(a.created || ""); });
    };
    /* shown before the dashboard is connected, or if it has no mixers yet */
    X.fallbackRent = { name: "MT-480 concrete mixer", model: "2-bag drum, 9 HP diesel", photo: "/img/mt480.jpg", price: 80, week: 400,
      desc: "Heavy-duty mixer for driveways, slabs, foundations and repairs. Delivered with a full tank. Delivery from $80.", free: "Delivered island-wide, Monday to Saturday" };
  })(window.outramMx);

  /* ---------- Rent page: choose your mixer ---------- */
  var rmSec = $("#rent-mixers"), rmGrid = $("#rent-mixer-grid"), rmTools = $("#rent-mixer-tools");
  if (rmSec && rmGrid) {
    window.outramLive().then(function (live) {
      var M = live.mixers || [];
      if (!M.length) return;
      var X = window.outramMx;
      rmGrid.innerHTML = M.map(X.rentCard).join("");
      if (rmTools) rmTools.appendChild(X.toggle(rmGrid));
      rmSec.hidden = false;
    });
  }

  /* ---------- Home page: our mixers, for rent and for sale ---------- */
  var omSec = $("#our-mixers"), omGrid = $("#om-grid"), omTools = $("#om-tools");
  if (omSec && omGrid) {
    var X = window.outramMx, omTabs = $$("[data-om]", omSec), omNote = $("#om-note");
    var omData = { rent: [], sale: [] }, omOn = "rent";
    var omRender = function () {
      omTabs.forEach(function (b) {
        var on = b.getAttribute("data-om") === omOn;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        var c = b.querySelector(".n");
        if (c) c.textContent = String(omData[b.getAttribute("data-om")].length || "");
      });
      if (omOn === "rent") {
        omGrid.innerHTML = X.rentCard(X.fallbackRent);
        omGrid.classList.add("solo");
        if (omNote) omNote.innerHTML = 'All our mixers are the same MT-480. Tap Enquire and we confirm your dates. <a href="/rent">More about renting &rsaquo;</a>';
      } else {
        omGrid.classList.remove("solo");
        omGrid.innerHTML = omData.sale.length ? omData.sale.map(X.saleCard).join("") :
          '<div class="mx-empty"><p><b>Own your own MT-480.</b> The same 2-bag, 9 HP diesel mixer we rent out. Buy one outright or pay it off on rent-to-own.</p><a class="btn btn-black" href="/buy">Buying a mixer &rsaquo;</a></div>';
        if (omNote) omNote.innerHTML = 'Message us on WhatsApp for the price, or come and see one at Byde Mill. <a href="/buy">More about buying &rsaquo;</a>';
      }
    };
    omTabs.forEach(function (b) {
      b.addEventListener("click", function () { omOn = b.getAttribute("data-om"); omRender(); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var i = omTabs.indexOf(b), n = omTabs[(i + (e.key === "ArrowRight" ? 1 : omTabs.length - 1)) % omTabs.length];
        n.click(); n.focus();
      });
    });
    if (omTools) omTools.appendChild(X.toggle(omGrid));
    omRender();
    window.outramLive().then(function (live) {
      omData.rent = live.mixers || [];
      omRender();
    });
  }

  /* ---------- Buy page: mixers for sale ---------- */
  var saleSec = $("#for-sale"), saleGrid = $("#sale-grid");
  if (saleSec && saleGrid) {
    var esc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    window.outramLive().then(function (live) {
      var items = live.listings.filter(function (l) { return l.status !== "Sold" && l.title; })
        .sort(function (a, b) { return (a.status === "Reserved") - (b.status === "Reserved") || b.created.localeCompare(a.created); });
      if (!items.length) return;
      saleGrid.innerHTML = items.map(function (l) {
        var ask = "https://wa.me/12468223288?text=" + encodeURIComponent("Hi Outram, I'm interested in the " + l.title + " you have for sale.");
        var photo = /^data:image\/(jpeg|png|webp);base64,/.test(l.photo) || /^https:\/\//.test(l.photo)
          ? '<img class="sale-img" src="' + esc(l.photo) + '" alt="' + esc(l.title) + '" loading="lazy">'
          : '<div class="sale-img none cream"><svg class="ic xl" viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="M9 15l-3 5.5M13.2 14l3.2 3.6"/><g class="a-churn"><g transform="rotate(-32 11 9.5)"><path class="y" d="M6.5 4.5h7.5l4.5 3v4l-4.5 3H6.5a2.5 2.5 0 0 1-2.5-2.5v-5a2.5 2.5 0 0 1 2.5-2.5z"/></g></g><g class="a-spin"><circle class="o w" cx="17.8" cy="19.1" r="2.1"/><path class="o" d="M17.8 17.6v3"/></g></svg></div>';
        return '<article class="sale-card">' + photo +
          '<div class="sale-body">' + (l.status === "Reserved" ? '<span class="tag black">Reserved</span>' : "") +
          "<h3>" + esc(l.title) + "</h3>" + (l.condition ? '<p class="sale-cond">' + esc(l.condition) + "</p>" : "") +
          '<p class="sale-price">' + (l.price ? esc(l.price) : "Message for price") + "</p>" +
          (l.desc ? '<p class="sale-desc">' + esc(l.desc) + "</p>" : "") +
          '<a class="btn btn-black" href="' + ask + '" target="_blank" rel="noopener">Ask about this one</a></div></article>';
      }).join("");
      saleSec.hidden = false;
      if (window.outramIcons) window.outramIcons.watch(saleSec);
    });
  }

  /* ---------- Rent page: mixer hotspots ---------- */
  var spot = $(".spot");
  if (spot) {
    var hs = $$(".hs", spot);
    var items = $$(".spot-list li[data-hs]", spot);
    var active = -1, spotTimer = null, hovering = false;
    var setOn = function (i) {
      active = i;
      hs.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      items.forEach(function (li, k) {
        li.classList.toggle("on", k === i);
        if (k === i) window.outramIcons.replayIn(li);
      });
    };
    var bind = function (el, i) {
      el.addEventListener("mouseenter", function () { setOn(i); });
      el.addEventListener("focus", function () { setOn(i); });
      el.addEventListener("click", function () { setOn(i); });
    };
    hs.forEach(function (b, i) { bind(b, i); });
    items.forEach(function (li, i) {
      bind(li, i);
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOn(i); } });
    });
    spot.addEventListener("mouseenter", function () { hovering = true; });
    spot.addEventListener("mouseleave", function () { hovering = false; });
    if (!reduced() && items.length) {
      spotTimer = setInterval(function () {
        if (hovering || doc.hidden) return;
        if (spot.contains(doc.activeElement)) return;
        setOn((active + 1) % items.length);
      }, 2600);
    }
    setOn(0);
  }
})();

/* Header nav: sliding pill that follows the mouse and rests on the current page */
(function () {
  var nav = document.getElementById("site-nav");
  if (!nav) return;
  var ul = nav.querySelector("ul");
  if (!ul) return;
  var mq = window.matchMedia("(min-width:901px) and (orientation:landscape), (min-width:1101px)");
  var pill = document.createElement("span");
  pill.className = "nav-pill";
  pill.setAttribute("aria-hidden", "true");
  ul.insertBefore(pill, ul.firstChild);
  var links = Array.prototype.slice.call(ul.querySelectorAll(":scope > li > .nav-link"));
  var current = links.filter(function (a) { return a.getAttribute("aria-current") === "page" || a.classList.contains("active"); })[0] || null;
  var on = null;
  function moveTo(a, instant) {
    if (!mq.matches) return;
    if (on) on.classList.remove("pill-on");
    on = a;
    if (!a) { pill.classList.remove("show"); return; }
    var ur = ul.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (instant) pill.style.transition = "none";
    pill.style.width = r.width + "px";
    pill.style.transform = "translateX(" + (r.left - ur.left) + "px)";
    if (instant) { pill.getBoundingClientRect(); pill.style.transition = ""; }
    pill.classList.add("show");
    a.classList.add("pill-on");
  }
  links.forEach(function (a) {
    a.addEventListener("mouseenter", function () { moveTo(a); });
    a.addEventListener("focus", function () { moveTo(a); });
  });
  ul.addEventListener("mouseleave", function () { moveTo(current); });
  function reset() { if (mq.matches) moveTo(current, true); else { pill.classList.remove("show"); if (on) on.classList.remove("pill-on"); on = null; } }
  window.addEventListener("resize", reset);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reset);
  window.addEventListener("load", reset);
  reset();
})();

/* ---------- Mailing list, welcome message and cookie notice ---------- */
(function () {
  "use strict";
  var doc = document;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return v; } catch (e) { return null; } }
  var canStore = (function () { try { localStorage.setItem("outram-t", "1"); localStorage.removeItem("outram-t"); return true; } catch (e) { return false; } })();
  var EMAIL = "outrammixers@gmail.com";

  /* mailing list */
  Array.prototype.forEach.call(doc.querySelectorAll(".ml-form"), function (form) {
    var input = form.querySelector("input[type=email]"), msg = form.querySelector(".ml-msg"), btn = form.querySelector("button");
    var base = msg ? msg.innerHTML : "";
    function say(t, cls) { if (!msg) return; msg.className = "ml-msg" + (cls ? " " + cls : ""); msg.textContent = t; }
    function mailto(email) {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Add me to the Outram mailing list") +
        "&body=" + encodeURIComponent("Hi Outram,\n\nPlease add " + email + " to your mailing list.\n\nThanks!");
      say("Your email app should open with a short note to us. Just tap send and you're on the list.", "ok");
    }
    input.addEventListener("input", function () { input.classList.remove("bad"); if (msg && msg.classList.contains("err")) { msg.className = "ml-msg"; msg.innerHTML = base; } });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = String(input.value || "").trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) || email.length > 120) { input.classList.add("bad"); say("Please enter a valid email address.", "err"); input.focus(); return; }
      btn.disabled = true; say("Adding you…");
      mailchimp(email).then(function (r) {
        if (r === "ok" || r === "already") {
          form.reset(); store("outram-ml", "1");
          if (window.outramTrack) window.outramTrack("subscribe");
          say(r === "already" ? "You're already on the list. Thanks!" : "Almost done! Check your inbox and tap the button in our email to confirm.", "ok");
          btn.disabled = false; return;
        }
        if (r === "check") {
          var fin = "https://outramsolutions.us7.list-manage.com/subscribe/post?u=3e9d039938be69247fa77a8da&id=d3de9317ae&f_id=002ea0e0f0&EMAIL=" + encodeURIComponent(email);
          if (msg) { msg.className = "ml-msg ok"; msg.innerHTML = 'One quick check: <a href="' + fin + '" target="_blank" rel="noopener">tap here to finish signing up</a>.'; }
          btn.disabled = false; return;
        }
        firebaseSave(email);
      });
    });
    function firebaseSave(email) {
      var C = window.OUTRAM_FIREBASE || {};
      if (!C.apiKey || !C.projectId || String(C.apiKey).indexOf("PASTE") === 0 || !window.fetch) { btn.disabled = false; mailto(email); return; }
      var url = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(C.projectId) + "/databases/(default)/documents/subscribers?key=" + encodeURIComponent(C.apiKey);
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: {
        email: { stringValue: email.toLowerCase() }, source: { stringValue: (location.pathname || "/").slice(0, 80) }, created: { stringValue: new Date().toISOString() }
      } }) }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        form.reset(); store("outram-ml", "1");
        if (window.outramTrack) window.outramTrack("subscribe");
        say("You're on the list. Thanks for joining!", "ok");
      }).catch(function () { mailto(email); }).then(function () { btn.disabled = false; });
    }
  });

  /* Mailchimp: add the email to the Outram audience without leaving the site (sends Outram's branded welcome email) */
  function mailchimp(email) {
    return new Promise(function (resolve) {
      var cb = "outramMc" + Date.now(), done = false, sc = doc.createElement("script");
      var t = setTimeout(function () { finish("fail"); }, 9000);
      function finish(r) { if (done) return; done = true; clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (sc.parentNode) sc.parentNode.removeChild(sc); resolve(r); }
      window[cb] = function (d) {
        var msg = String((d && d.msg) || "").toLowerCase();
        finish(d && d.result === "success" ? "ok" : msg.indexOf("already subscribed") > -1 ? "already" : (d && d.result === "redirect") || msg.indexOf("captcha") > -1 ? "check" : "fail");
      };
      sc.onerror = function () { finish("fail"); };
      sc.src = "https://outramsolutions.us7.list-manage.com/subscribe/post-json?u=3e9d039938be69247fa77a8da&id=d3de9317ae&f_id=002ea0e0f0" +
        "&EMAIL=" + encodeURIComponent(email) + "&b_3e9d039938be69247fa77a8da_d3de9317ae=&c=" + cb;
      doc.head.appendChild(sc);
    });
  }

  if (!canStore) return;
  var path = location.pathname.replace(/\.html$/, "");
  var LOGO = "/logo-black.png";

  /* cookie notice */
  function cookies() {
    if (store("outram-cookies-v1")) return;
    var ck = doc.createElement("div");
    ck.className = "ck"; ck.setAttribute("role", "region"); ck.setAttribute("aria-label", "Cookie notice");
    ck.innerHTML = '<b>Cookies and storage</b><p>We only use what the site needs to work, like saving your booking progress. No tracking or advertising cookies.</p>' +
      '<div class="ck-acts"><button class="btn btn-black" type="button">Got it</button><a href="/policies#privacy">Read more</a></div>';
    doc.body.appendChild(ck);
    requestAnimationFrame(function () { requestAnimationFrame(function () { ck.classList.add("in"); }); });
    function done() { store("outram-cookies-v1", "1"); ck.classList.remove("in"); setTimeout(function () { ck.remove(); }, 400); }
    ck.querySelector("button").addEventListener("click", done);
    ck.querySelector("a").addEventListener("click", function () { store("outram-cookies-v1", "1"); });
  }

  /* welcome message (first visit only) */
  function welcome() {
    var wl = doc.createElement("div"), last = doc.activeElement;
    wl.className = "wl"; wl.setAttribute("role", "dialog"); wl.setAttribute("aria-modal", "true"); wl.setAttribute("aria-labelledby", "wl-title");
    wl.innerHTML = '<div class="wl-card">' +
      '<button class="wl-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
      '<div class="wl-photo" role="presentation"></div>' +
      '<div class="wl-body"><img class="wl-face" src="/img/founder-avatar.jpg?v=2" width="240" height="240" alt="Ijariah Outram">' +
      '<h2 id="wl-title">Welcome to our <span style="white-space:nowrap">new website</span></h2>' +
      '<p>Thanks for stopping by. We built this site so you can book a mixer any time of day, check the delivery price for your parish and see what we have for sale, without having to call around first.</p>' +
      '<p>Have a look around. If you need us, we&rsquo;re only a WhatsApp away.</p>' +
      '<div class="wl-sign"><b>Ijariah Outram</b><span>Founder, Outram</span></div></div></div>';
    doc.body.appendChild(wl);
    doc.documentElement.classList.add("wl-open");
    requestAnimationFrame(function () { requestAnimationFrame(function () { wl.classList.add("in"); }); });
    var x = wl.querySelector(".wl-x"); x.focus({ preventScroll: true });
    function close() {
      store("outram-welcome-v1", "1");
      doc.removeEventListener("keydown", key);
      wl.classList.remove("in"); doc.documentElement.classList.remove("wl-open");
      setTimeout(function () { wl.remove(); if (last && last.focus) last.focus({ preventScroll: true }); setTimeout(cookies, 500); }, 350);
    }
    function key(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = wl.querySelectorAll("a,button"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    doc.addEventListener("keydown", key);
    x.addEventListener("click", close);
    wl.addEventListener("click", function (e) { if (e.target === wl) close(); });
  }

  var wantWelcome = !store("outram-welcome-v1") && !/^\/(booking|manage)/.test(path);
  setTimeout(wantWelcome ? welcome : cookies, wantWelcome ? 900 : 1200);
})();

/* ---------- Visit counts (no cookies, nothing personal) ----------
   Adds 1 to today's totals in Firebase: page views per page, plus taps on WhatsApp,
   call buttons, sent bookings and mailing list sign-ups. Shown in the dashboard. */
(function () {
  "use strict";
  var C = window.OUTRAM_FIREBASE || {};
  var on = C.apiKey && C.projectId && String(C.apiKey).indexOf("PASTE") !== 0 && window.fetch &&
    !navigator.webdriver && /outramsolutions\.com$/.test(location.hostname);
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function slug() {
    var p = location.pathname.replace(/\.html$/, "").replace(/^\/+|\/+$/g, "") || "home";
    if (document.querySelector('meta[name="robots"][content="noindex"]')) p = "not-found";
    return "p_" + p.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
  }
  function bump(fields) {
    if (!on) return;
    var db = "projects/" + C.projectId + "/databases/(default)";
    try {
      fetch("https://firestore.googleapis.com/v1/" + db + "/documents:commit?key=" + encodeURIComponent(C.apiKey), {
        method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: [{ transform: { document: db + "/documents/stats/" + day(),
          fieldTransforms: fields.map(function (f) { return { fieldPath: f, increment: { integerValue: "1" } }; }) } }] })
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }
  window.outramTrack = function (ev) { bump(["ev_" + ev]); };
  bump(["views", slug()]);
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (/wa\.me\//.test(h) && !a.closest("#bk-form")) window.outramTrack("whatsapp");
    else if (/^tel:/.test(h)) window.outramTrack("call");
  }, true);
})();

/* replay a list badge's icon when its row is hovered */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".spot-list li"), function (li) {
    li.addEventListener("mouseenter", function () {
      var svg = li.querySelector("svg.ic");
      if (!svg) return;
      svg.classList.remove("play"); svg.getBoundingClientRect(); svg.classList.add("play");
    });
  });
})();
