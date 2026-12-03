// Applies a saved light or dark choice before first paint, so the page never flashes the other theme.
try {
  var t = localStorage.getItem("notenbruecke:theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
} catch (e) {}
