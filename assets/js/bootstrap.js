/* The static text below is Uzbek. For ru/en hide the page until main.js has translated it (no flash, no layout shift). */
    (function (d) {
      var l = new URLSearchParams(location.search).get("lang");
      try { l = l || localStorage.getItem("lingvex.lang"); } catch (e) {}
      if (l === "ru" || l === "en") { d.classList.add("i18n-wait"); setTimeout(function () { d.classList.remove("i18n-wait"); }, 3000); }
    })(document.documentElement);
