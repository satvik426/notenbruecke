/*
 * Notenbrücke embed. Paste where the check should appear:
 *   <script src="https://notenbruecke.satwiks409.workers.dev/embed.js" data-partner="your-id" async></script>
 * It adds one iframe after the script tag and keeps its height in step with the content.
 */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) return;
  var origin = new URL(script.src).origin;
  var partner = script.getAttribute("data-partner") || "demo";

  var frame = document.createElement("iframe");
  frame.src = origin + "/embed/" + encodeURIComponent(partner) +
    "?page=" + encodeURIComponent(location.origin + location.pathname);
  frame.title = script.getAttribute("data-title") || "Class XII eligibility check";
  frame.loading = "lazy";
  frame.style.cssText = "display:block;width:100%;height:900px;border:0;color-scheme:light";
  script.parentNode.insertBefore(frame, script.nextSibling);

  window.addEventListener("message", function (event) {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    var data = event.data || {};
    if (data.type === "notenbruecke:height" && data.height > 0 && data.height < 30000) {
      frame.style.height = Math.ceil(data.height) + "px";
    }
    if (data.type === "notenbruecke:scroll" && data.top >= 0) {
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: frame.getBoundingClientRect().top + window.scrollY + data.top - 90,
        behavior: calm ? "auto" : "smooth",
      });
    }
  });
})();
