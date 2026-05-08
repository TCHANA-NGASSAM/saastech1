/**
 * Custom FR ↔ EN translation toggle
 * Uses Google Translate widget under the hood but exposes only a simple button.
 * Language preference is persisted in localStorage across page navigations.
 */

(function () {
  'use strict';

  // Read saved language from localStorage, default to 'fr'
  var savedLang = localStorage.getItem('cmit_lang');
  var currentLang = (savedLang === 'en') ? 'en' : 'fr';

  /* =============================================================
   * Cookie helpers – Google Translate stores its choice in
   * a cookie named "googtrans" (e.g. /fr/en).
   * ============================================================= */

  function clearGoogTransCookie() {
    var domains = [
      '',
      window.location.hostname,
      '.' + window.location.hostname
    ];
    domains.forEach(function (d) {
      var base = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
      document.cookie = d ? base + '; domain=' + d : base;
    });
  }

  function setGoogTransCookie(fromLang, toLang) {
    var val = '/' + fromLang + '/' + toLang;
    var domains = [
      '',
      window.location.hostname,
      '.' + window.location.hostname
    ];
    domains.forEach(function (d) {
      var c = 'googtrans=' + val + '; path=/';
      document.cookie = d ? c + '; domain=' + d : c;
    });
  }

  /* =============================================================
   * On page load: restore saved language or default to French
   * ============================================================= */

  if (currentLang === 'en') {
    // Set cookie so Google Translate picks it up
    setGoogTransCookie('fr', 'en');
  } else {
    clearGoogTransCookie();
  }

  /* =============================================================
   * Core translation helpers
   * ============================================================= */

  function whenReady(cb, attempts) {
    attempts = attempts || 0;
    var select = document.querySelector('.goog-te-combo');
    if (select) {
      cb(select);
    } else if (attempts < 50) {
      setTimeout(function () { whenReady(cb, attempts + 1); }, 200);
    }
  }

  function setLanguage(lang) {
    localStorage.setItem('cmit_lang', lang);
    if (lang === 'fr') {
      clearGoogTransCookie();
      window.location.reload();
    } else {
      setGoogTransCookie('fr', lang);
      whenReady(function (select) {
        select.value = lang;
        select.dispatchEvent(new Event('change'));
      });
    }
  }

  function updateButtons() {
    var label = currentLang === 'fr' ? 'EN' : 'FR';
    var buttons = document.querySelectorAll('.btn-translate .lang-label');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = label;
    }
  }

  function toggleLanguage() {
    currentLang = currentLang === 'fr' ? 'en' : 'fr';
    setLanguage(currentLang);
    updateButtons();
  }

  // Expose globally so onclick can reach it
  window.toggleLanguage = toggleLanguage;

  /* -----------------------------------------------------------
   * Google Translate widget initialisation (hidden)
   * --------------------------------------------------------- */
  window.googleTranslateElementInit = function () {
    new google.translate.TranslateElement(
      { pageLanguage: 'fr', autoDisplay: false },
      'google_translate_element'
    );

    // If saved language is EN, apply translation after widget loads
    if (currentLang === 'en') {
      whenReady(function (select) {
        select.value = 'en';
        select.dispatchEvent(new Event('change'));
      });
    }
  };

  // Update button labels on page load
  document.addEventListener('DOMContentLoaded', updateButtons);

  /* -----------------------------------------------------------
   * Suppress Google Translate hover tooltip ("Texte d'origine /
   * Évaluez cette traduction"). Google injects a floating
   * container at body level that ignores most CSS, so we strip
   * it out as soon as it appears.
   * --------------------------------------------------------- */
  function killGoogleTooltip() {
    var selectors = [
      '.goog-tooltip',
      '.goog-te-balloon-frame',
      '#goog-gt-tt',
      '.VIpgJd-ZVi9od-aZ2wEe-wOHMyf',
      '.VIpgJd-ZVi9od-ORHb-OEVmcd',
      '.VIpgJd-ZVi9od-l4eHX-hSRGPd'
    ];
    selectors.forEach(function (sel) {
      var nodes = document.querySelectorAll(sel);
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].remove();
      }
    });
    // Strip inline background injected on translated <font> tags
    var fonts = document.querySelectorAll('font[style]');
    for (var j = 0; j < fonts.length; j++) {
      fonts[j].style.backgroundColor = 'transparent';
      fonts[j].style.boxShadow = 'none';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    killGoogleTooltip();
    var observer = new MutationObserver(killGoogleTooltip);
    observer.observe(document.body, { childList: true, subtree: true });
    // Also remove on any mouse move (cheap, effective fallback)
    document.addEventListener('mouseover', killGoogleTooltip, true);
  });
})();
