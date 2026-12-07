/*
 * theme-switcher.js
 * Permet de changer la palette de couleurs du site via le menu déroulant
 * #theme-select, en remplaçant dynamiquement le href de la feuille de style
 * #theme-link.
 *
 * Le thème choisi est conservé de deux façons complémentaires :
 * 1. localStorage, pour qu'il reste appliqué lors du rechargement d'une page.
 * 2. Un paramètre "?theme=..." ajouté automatiquement à tous les liens
 *    internes du site (E6, E7, Keeper, retour au portfolio, etc.), pour que
 *    le thème se transmette d'une page à l'autre même si le navigateur ne
 *    partage pas le localStorage entre fichiers ouverts en local (file://).
 */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-theme";
  var PARAM_KEY = "theme";
  var AVAILABLE_THEMES = [
    "theme-light-ciel.css",
    "theme-light-ivoire.css",
    "theme-light-brume.css",
    "theme-dark.css",
    "theme-terminal.css",
    "theme-metro.css"
  ];

  function isValidTheme(value) {
    return AVAILABLE_THEMES.indexOf(value) !== -1;
  }

  function getThemeFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var value = params.get(PARAM_KEY);
    return isValidTheme(value) ? value : null;
  }

  function getStoredTheme() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return isValidTheme(value) ? value : null;
    } catch (e) {
      return null; // stockage indisponible (navigation privée, etc.)
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* stockage indisponible : le paramètre d'URL prend le relais */
    }
  }

  // Ajoute/actualise "?theme=..." sur chaque lien interne (.html) de la page,
  // sans toucher aux liens externes, mailto, ou ancres de la page courante.
  function propagateThemeToLinks(theme) {
    var links = document.querySelectorAll('a[href]');
    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.indexOf(".html") === -1) {
        return;
      }

      var hash = "";
      var hashIndex = href.indexOf("#");
      var base = href;
      if (hashIndex !== -1) {
        hash = href.slice(hashIndex);
        base = href.slice(0, hashIndex);
      }

      var queryIndex = base.indexOf("?");
      var path = queryIndex !== -1 ? base.slice(0, queryIndex) : base;

      link.setAttribute("href", path + "?" + PARAM_KEY + "=" + theme + hash);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var themeLink = document.getElementById("theme-link");
    var themeSelect = document.getElementById("theme-select");
    if (!themeLink || !themeSelect) {
      return;
    }

    var initialTheme =
      getThemeFromUrl() || getStoredTheme() || themeLink.getAttribute("href");

    themeLink.setAttribute("href", initialTheme);
    themeSelect.value = initialTheme;
    storeTheme(initialTheme);
    propagateThemeToLinks(initialTheme);

    themeSelect.addEventListener("change", function () {
      var chosenTheme = themeSelect.value;
      themeLink.setAttribute("href", chosenTheme);
      storeTheme(chosenTheme);
      propagateThemeToLinks(chosenTheme);
    });
  });
})();
