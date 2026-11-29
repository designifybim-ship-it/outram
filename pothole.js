/* Outram: pothole report. Four steps, sent as a WhatsApp message. */
(function () {
  "use strict";
  var form = document.getElementById("ph-form");
  if (!form) return;
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  var WA = "12468223288";
  var F = form.elements;
  var steps = $$(".bk-step", form);
  var prog = $$(".ph-progress li");
  var errEl = $("#ph-err"), back = $("#ph-back"), next = $("#ph-next"), bar = $("#ph-bar"), done = $("#ph-done");
  var state = { step: 1, max: 1, lat: null, lng: null, ref: newRef() };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function newRef() {
    var c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 4; i++) s += c.charAt(Math.floor(Math.random() * c.length));
    return "PH-" + s;
  }
  function val(n) { var e = F[n]; return e ? String(e.value || "").trim() : ""; }
  function radio(n) { var e = $('input[name="' + n + '"]:checked', form); return e ? e.value : ""; }
  function checks(n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); }
  function isOn(n) { var e = F[n]; return !!(e && e.checked); }
  function mapLink() { return state.lat != null ? "https://maps.google.com/?q=" + state.lat.toFixed(5) + "," + state.lng.toFixed(5) : ""; }
  function whereText() { return [val("where"), val("parish")].filter(Boolean).join(", ") || (state.lat != null ? "My current location" : ""); }
  function moreText() { return [radio("road"), radio("depth")].concat(checks("issue")).filter(Boolean).join(" · "); }
  function youText() { return [val("name"), val("phone")].filter(Boolean).join(", "); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function nowText() {
    var d = new Date(), h = d.getHours();
    return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() + " at " + ((h % 12) || 12) + ":" + pad(d.getMinutes()) + (h < 12 ? " am" : " pm");
  }

  /* summary card */
  function setSum(id, t) {
    var li = doc.getElementById(id); if (!li) return;
    li.classList.toggle("empty", !t);
    li.querySelector("div span").textContent = t || "–";
  }
  function summary() {
    $("#phs-ref").textContent = state.ref;
    setSum("phs-where", whereText());
    setSum("phs-size", radio("size"));
    setSum("phs-more", moreText());
    setSum("phs-you", youText());
  }

  /* review */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function review() {
    var rows = [
      ["Where", [whereText(), radio("road")].filter(Boolean).join("\n") + (mapLink() ? "\nLocation pinned on the map" : ""), 1],
      ["Size", radio("size"), 2],
      ["Details", [radio("depth")].concat(checks("issue")).filter(Boolean).join(", "), 2],
      ["Notes", val("notes"), 2],
      ["You", [youText(), isOn("updates") ? "Keep me posted" : ""].filter(Boolean).join("\n"), 3]
    ];
    $("#ph-review").innerHTML = rows.map(function (r) {
      return '<div class="row"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1] || "–") + '</dd><button type="button" class="edit" data-edit="' + r[2] + '">Edit</button></div>';
    }).join("");
  }
  $("#ph-review").addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-edit]");
    if (b) go(+b.getAttribute("data-edit"));
  });

  /* WhatsApp message */
  function message() {
    var L = [];
    function head(t) { L.push(""); L.push("*" + t + "*"); }
    function row(k, v) { if (v) L.push(k + ": " + v); }
    L.push("Hi Outram! I'd like to report a pothole.");
    L.push("");
    L.push("*Pothole report " + state.ref + "*");
    L.push("Sent: " + nowText());
    head("Where");
    row("Road or landmark", val("where"));
    row("Parish", val("parish"));
    row("Type of road", radio("road"));
    row("Map", mapLink());
    head("How bad");
    row("Size", radio("size"));
    row("Depth", radio("depth"));
    if (checks("issue").length) row("Also", checks("issue").join(", "));
    row("Notes", val("notes"));
    if (youText() || isOn("updates")) {
      head("Me");
      row("Name", val("name"));
      row("Phone / WhatsApp", val("phone"));
      if (isOn("updates")) L.push("Please let me know when asphalt repairs start in my area.");
    }
    L.push("");
    L.push("I'll attach a photo below if I have one. Thanks!");
    return L.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* steps */
  function bad(f, on) { var el = $('[data-f="' + f + '"]', form); if (el) el.classList.toggle("bad", on); }
  function check(n) {
    if (n === 1) {
      var okWhere = !!(val("where") || state.lat != null), okP = !!val("parish");
      bad("where", !okWhere); bad("parish", !okP);
      if (!okWhere || !okP) return "Add the road or a landmark (or use your location) and the parish.";
    }
    if (n === 2) {
      var ok = !!radio("size");
      $("#ph-size-msg").classList.toggle("show", !ok);
      if (!ok) return "Pick the size that's closest.";
    }
    return "";
  }
  function go(n, init) {
    state.step = n; state.max = Math.max(state.max, n);
    steps.forEach(function (s) { s.hidden = +s.getAttribute("data-step") !== n; });
    prog.forEach(function (li) {
      var k = +li.getAttribute("data-go"), b = li.querySelector("button");
      li.classList.toggle("current", k === n);
      li.classList.toggle("done", k < n || (k <= state.max && k !== n));
      b.disabled = !(k <= state.max && k !== n);
      if (k === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    back.style.visibility = n === 1 ? "hidden" : "visible";
    next.innerHTML = n === 4 ? '<svg class="ic wa-ic" viewBox="0 0 24 24" aria-hidden="true"><path class="o wa-b" d="M7.4 20.3A9 9 0 1 0 3.7 16.6L2.4 21.6z"/><path class="y wa-h" d="M8.05 7.95c.45-.45 1.15-.4 1.5.12l.95 1.4c.3.45.22 1.05-.18 1.4l-.55.45c.55 1.15 1.45 2.05 2.6 2.6l.45-.55c.35-.4.95-.48 1.4-.18l1.4.95c.52.35.57 1.05.12 1.5l-.75.75c-.65.65-1.65.85-2.5.45-2.2-1.05-3.95-2.8-5-5-.4-.85-.2-1.85.45-2.5z"/></svg>Send on WhatsApp' : "Continue &rsaquo;";
    next.className = n === 4 ? "btn btn-wa" : "btn btn-black";
    if (n === 4) review();
    errEl.textContent = "";
    var h = steps[n - 1] && steps[n - 1].querySelector("h2");
    var top = $(".ph-layout").getBoundingClientRect().top;
    if (init) return;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 100, behavior: "smooth" });
    if (h) h.focus({ preventScroll: true });
  }
  prog.forEach(function (li) {
    li.querySelector("button").addEventListener("click", function () { go(+li.getAttribute("data-go")); });
  });
  back.addEventListener("click", function () { if (state.step > 1) go(state.step - 1); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = check(state.step);
    if (m) { errEl.textContent = m; return; }
    if (state.step < 4) { go(state.step + 1); return; }
    var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(message());
    window.open(url, "_blank", "noopener");
    if (window.outramTrack) window.outramTrack("pothole");
    $("#ph-done-wa").href = url;
    $("#ph-done-msg").textContent = "Your report " + state.ref + " is on its way to us on WhatsApp. If WhatsApp didn't open, tap the button below.";
    steps.forEach(function (s) { s.hidden = true; });
    done.hidden = false; bar.hidden = true; errEl.textContent = "";
    prog.forEach(function (li) { li.classList.remove("current"); li.classList.add("done"); li.querySelector("button").disabled = true; });
  });
  $("#ph-new").addEventListener("click", function () {
    form.reset(); state = { step: 1, max: 1, lat: null, lng: null, ref: newRef() };
    $(".ph-loc-note").textContent = "Only if you're standing near it and it's safe to stop.";
    done.hidden = true; bar.hidden = false; summary(); go(1);
  });
  form.addEventListener("input", function (e) {
    var f = e.target.closest && e.target.closest("[data-f]");
    if (f) f.classList.remove("bad");
    errEl.textContent = "";
    if (e.target.name === "size") $("#ph-size-msg").classList.remove("show");
    summary();
  });
  form.addEventListener("change", function () { errEl.textContent = ""; summary(); });

  /* location */
  var locBtn = $(".ph-loc", form), note = $(".ph-loc-note", form);
  locBtn.addEventListener("click", function () {
    if (!navigator.geolocation) { note.textContent = "Your browser can't share location. Type the road or a landmark instead."; return; }
    note.textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(function (p) {
      state.lat = p.coords.latitude; state.lng = p.coords.longitude;
      note.innerHTML = "Location added. <a href=\"" + mapLink() + "\" target=\"_blank\" rel=\"noopener\">Check it on the map</a>";
      locBtn.classList.add("got");
      bad("where", false); errEl.textContent = ""; summary();
    }, function () {
      note.textContent = "We couldn't get your location. Type the road or a landmark instead.";
    }, { enableHighAccuracy: true, timeout: 12000 });
  });

  summary(); go(1, true);
})();
