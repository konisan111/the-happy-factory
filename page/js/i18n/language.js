(() => {
  const { HUNGARIAN } = window.HappyFactory;

  const STORAGE_KEY = 'hf-lang';

  function readSavedLanguage() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function saveLanguage(language) {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {}
  }

  function initLanguageSwitch() {
    const root = document.documentElement;
    const button = document.getElementById('lang');
    const texts = [...document.querySelectorAll('[data-i18n]')].map((element) => ({
      element,
      key: element.dataset.i18n,
      english: element.innerHTML,
    }));

    const apply = (language) => {
      const hungarian = language === 'hu';

      for (const { element, key, english } of texts) {
        element.innerHTML = hungarian ? HUNGARIAN[key] : english;
      }

      root.lang = language;
      button.textContent = hungarian ? 'EN' : 'HU';
      button.setAttribute('aria-label', hungarian ? 'English' : 'Magyar');
      saveLanguage(language);
    };

    button.addEventListener('click', () => apply(root.lang === 'hu' ? 'en' : 'hu'));
    apply(readSavedLanguage() || (navigator.language.startsWith('hu') ? 'hu' : 'en'));
  }

  Object.assign(window.HappyFactory, { initLanguageSwitch });
})();
