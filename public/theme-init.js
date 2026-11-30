(function () {
  try {
    var saved = localStorage.getItem("scana-theme");
    var root = document.documentElement;
    if (saved === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else if (saved === "system") {
      var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", prefersDark);
      root.classList.toggle("light", !prefersDark);
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  } catch (e) {}
})();
