/* Outram dashboard: label table cells so tables can show as cards on tablets and phones. */
(function () {
  function label(root) {
    root.querySelectorAll(".tw table").forEach(function (t) {
      var head = t.querySelector("tr");
      if (!head || !head.querySelector("th")) return;
      var names = Array.prototype.map.call(head.children, function (c) { return c.textContent.trim(); });
      Array.prototype.forEach.call(t.querySelectorAll("tr"), function (tr) {
        if (tr === head) return;
        Array.prototype.forEach.call(tr.children, function (td, i) {
          if (td.tagName !== "TD") return;
          if (names[i]) td.setAttribute("data-label", names[i]); else td.removeAttribute("data-label");
          var empty = !td.textContent.trim() || td.textContent.trim() === "—";
          td.classList.toggle("lt-emp", empty && !td.querySelector("button,img,svg,input"));
        });
      });
    });
  }
  var busy = false;
  var mo = new MutationObserver(function () {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () { ["main", "modal"].forEach(function (id) { var e = document.getElementById(id); if (e) label(e); }); busy = false; });
  });
  function start() {
    ["main", "modal"].forEach(function (id) { var e = document.getElementById(id); if (e) { mo.observe(e, { childList: true, subtree: true }); label(e); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  /* close the menu after picking a page on a phone */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("#nav a");
    if (a) { var s = document.getElementById("side"); if (s) s.classList.remove("open"); }
    if (e.target.closest && !e.target.closest(".side") && !e.target.closest(".btn.menu")) { var sd = document.getElementById("side"); if (sd && sd.classList.contains("open")) sd.classList.remove("open"); }
  });
})();
