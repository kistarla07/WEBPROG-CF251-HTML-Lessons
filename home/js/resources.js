// Resources page: keeps the same light / dark mode choice as the main page
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("themeBtn");
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function current() { return root.dataset.theme || (dark.matches ? "dark" : "light"); }
  function show() {
    var isDark = current() === "dark";
    btn.innerHTML = isDark ? SUN : MOON;
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  try { var saved = localStorage.getItem("theme"); if (saved) root.dataset.theme = saved; } catch (e) {}
  show();
  btn.addEventListener("click", function () {
    root.dataset.theme = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    show();
  });
  dark.addEventListener("change", show);
})();
