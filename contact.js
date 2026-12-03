/* Outram: contact page. Phone chat preview + three-step message form sent on WhatsApp. */
(function () {
  "use strict";
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- phone chat ---------- */
  var chat = null, status = null; /* the phone on the contact page is a static picture */
  var DEMO = [
    ["me", "Hi! Do you have a mixer free on Saturday? Pouring a driveway in St. George."],
    ["them", "Morning! Yes, we have one free Saturday. What's the address?"],
    ["me", "Lot 12, near the church."],
    ["them", "Perfect. Delivery to St. George is $80. We'll drop it off between 9 and 11 am."],
    ["me", "Great, thank you!"]
  ];
  var demoTimer = null, previewing = false;
  function bubble(who, text, cls) {
    var b = doc.createElement("div");
    b.className = "cx-b cx-" + who + (cls ? " " + cls : "");
    b.innerHTML = esc(text).replace(/\n/g, "<br>");
    chat.appendChild(b);
    requestAnimationFrame(function () { b.classList.add("in"); });
    chat.scrollTop = chat.scrollHeight;
    return b;
  }
  function typing() {
    var t = doc.createElement("div");
    t.className = "cx-b cx-them cx-typing in";
    t.innerHTML = "<i></i><i></i><i></i>";
    chat.appendChild(t);
    chat.scrollTop = chat.scrollHeight;
    if (status) status.textContent = "typing…";
    return t;
  }
  function playDemo() {
    if (!chat) return;
    clearTimeout(demoTimer);
    chat.innerHTML = "";
    if (!chat) return;
    if (reduce) { DEMO.forEach(function (m) { bubble(m[0], m[1]); }); return; }
    var i = 0;
    (function next() {
      if (previewing) return;
      if (i >= DEMO.length) { demoTimer = setTimeout(function () { if (!previewing) playDemo(); }, 6000); return; }
      var m = DEMO[i++];
      if (m[0] === "them") {
        var t = typing();
        demoTimer = setTimeout(function () {
          t.remove(); if (status) status.textContent = "Mon–Sat, 9 to 5";
          if (!previewing) { bubble("them", m[1]); demoTimer = setTimeout(next, 1400); }
        }, 1300);
      } else {
        bubble("me", m[1]);
        demoTimer = setTimeout(next, 1100);
      }
    })();
  }
  if (chat) {
    if ("IntersectionObserver" in window) {
      var started = false;
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting && !started) { started = true; playDemo(); o.disconnect(); }
      }, { threshold: 0.3 }).observe(chat);
    } else playDemo();
  }

  /* ---------- form ---------- */
  var form = $("#cf-form");
  if (!form) return;
  var F = form.elements;
  var steps = $$(".bk-step", form), prog = $$(".cf-progress li");
  var errEl = $("#cf-err"), back = $("#cf-back"), next = $("#cf-next"), bar = $("#cf-bar"), done = $("#cf-done"), mail = $("#cf-mail");
  var state = { step: 1, max: 1 };
  function val(n) { var e = F[n]; return e ? String(e.value || "").trim() : ""; }
  function radio(n) { var e = $('input[name="' + n + '"]:checked', form); return e ? e.value : ""; }

  function message(short) {
    var L = [];
    var name = val("name");
    L.push("Hi Outram!" + (name ? " This is " + name + "." : ""));
    if (radio("need")) L.push((short ? "" : "\n*Topic:* ") + (short ? "About: " + radio("need") : radio("need")));
    if (val("msg")) L.push((short ? "" : "\n") + val("msg"));
    if (!short) {
      var d = [];
      if (val("parish")) d.push("Parish: " + val("parish"));
      if (val("phone")) d.push("Phone / WhatsApp: " + val("phone"));
      if (val("email")) d.push("Email: " + val("email"));
      if (d.length) { L.push(""); L.push("*My details*"); L = L.concat(d); }
      L.push(""); L.push("Thanks!");
    } else if (val("parish")) L.push("I'm in " + val("parish") + ".");
    return L.join("\n").replace(/\n{3,}/g, "\n\n");
  }
  var previewBubble = null;
  function preview() {
    if (!chat) return;
    var has = radio("need") || val("msg") || val("name");
    if (!has) return;
    if (!previewing) { previewing = true; clearTimeout(demoTimer); chat.innerHTML = ""; previewBubble = null; if (status) status.textContent = "Mon–Sat, 9 to 5"; }
    if (!previewBubble) previewBubble = bubble("me", "", "cx-draft");
    previewBubble.innerHTML = esc(message(true)).replace(/\n/g, "<br>");
    chat.scrollTop = chat.scrollHeight;
  }

  function bad(f, on) { var el = $('[data-f="' + f + '"]', form); if (el) el.classList.toggle("bad", on); }
  function check(n) {
    if (n === 1 && !radio("need")) return "Pick what your message is about.";
    if (n === 2 && !val("msg")) { bad("msg", true); return "Write a short message, or tap a quick question."; }
    if (n === 3 && !val("name")) { bad("name", true); return "Tell us your name."; }
    return "";
  }
  function go(n, init) {
    state.step = n; state.max = Math.max(state.max, n);
    steps.forEach(function (s) { s.hidden = +s.getAttribute("data-step") !== n; });
    prog.forEach(function (li) {
      var k = +li.getAttribute("data-go"), b = li.querySelector("button");
      li.classList.toggle("current", k === n);
      li.classList.toggle("done", k <= state.max && k !== n);
      b.disabled = !(k <= state.max && k !== n);
    });
    back.style.visibility = n === 1 ? "hidden" : "visible";
    mail.hidden = n !== 3;
    next.className = n === 3 ? "btn btn-wa" : "btn btn-black";
    next.innerHTML = n === 3 ? $("#cf-again").innerHTML.replace("Open WhatsApp again", "Send on WhatsApp") : "Continue &rsaquo;";
    errEl.textContent = "";
    if (init) return;
    var h = steps[n - 1].querySelector("h2"); if (h) h.focus({ preventScroll: true });
    var top = $(".cf-card").getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 100, behavior: "smooth" });
  }
  prog.forEach(function (li) { li.querySelector("button").addEventListener("click", function () { go(+li.getAttribute("data-go")); }); });
  back.addEventListener("click", function () { if (state.step > 1) go(state.step - 1); });

  /* picking a topic moves straight on */
  $$('input[name="need"]', form).forEach(function (r) {
    r.addEventListener("change", function () { preview(); setTimeout(function () { if (state.step === 1) go(2); }, 260); });
  });
  /* quick questions add to the message */
  $$(".chip-btn", form).forEach(function (c) {
    c.addEventListener("click", function () {
      var ta = F.msg, t = c.getAttribute("data-add");
      if (ta.value.indexOf(t) === -1) ta.value = (ta.value.trim() ? ta.value.trim() + " " : "") + t;
      c.classList.add("on"); bad("msg", false); errEl.textContent = ""; preview(); ta.focus();
    });
  });
  form.addEventListener("input", function (e) {
    var f = e.target.closest && e.target.closest("[data-f]"); if (f) f.classList.remove("bad");
    errEl.textContent = ""; preview();
    mail.href = "mailto:outrammixers@gmail.com?subject=" + encodeURIComponent("Message from the website" + (radio("need") ? ": " + radio("need") : "")) + "&body=" + encodeURIComponent(message(false).replace(/\*/g, ""));
  });
  form.addEventListener("change", preview);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = check(state.step);
    if (m) { errEl.textContent = m; return; }
    if (state.step < 3) { go(state.step + 1); return; }
    var url = "https://wa.me/12468223288?text=" + encodeURIComponent(message(false));
    window.open(url, "_blank", "noopener");
    if (window.outramTrack) window.outramTrack("message");
    $("#cf-again").href = url;
    steps.forEach(function (s) { s.hidden = true; });
    done.hidden = false; bar.hidden = true;
    prog.forEach(function (li) { li.classList.remove("current"); li.classList.add("done"); li.querySelector("button").disabled = true; });
    if (chat && previewBubble) {
      previewBubble.classList.remove("cx-draft");
      var t = typing();
      setTimeout(function () { t.remove(); if (status) status.textContent = "Mon–Sat, 9 to 5"; bubble("them", "Thanks" + (val("name") ? ", " + val("name").split(" ")[0] : "") + "! We'll get back to you on WhatsApp shortly."); }, 1400);
    }
  });
  $("#cf-new").addEventListener("click", function () {
    form.reset(); $$(".chip-btn.on", form).forEach(function (c) { c.classList.remove("on"); });
    state = { step: 1, max: 1 }; done.hidden = true; bar.hidden = false;
    previewing = false; previewBubble = null; playDemo(); go(1);
  });
  go(1, true);
})();
