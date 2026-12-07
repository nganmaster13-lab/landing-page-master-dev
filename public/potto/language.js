(() => {
  const root = document.documentElement;
  const url = new URL(window.location.href);
  const requestedLanguage = url.searchParams.get('lang');
  const isSupported = (language) => language === 'en' || language === 'vi';

  function readPreference() {
    try {
      return localStorage.getItem('potto-lang');
    } catch {
      return null;
    }
  }

  function rememberLanguage(language) {
    try {
      localStorage.setItem('potto-lang', language);
    } catch {
      // The current page still works when storage is disabled.
    }
  }

  let language = isSupported(requestedLanguage) ? requestedLanguage : readPreference();
  if (!isSupported(language)) {
    language = navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
  }

  function showLanguage(selected) {
    root.dataset.lang = selected;
    root.lang = selected;
    document.title = root.getAttribute(`data-title-${selected}`);
  }

  if (isSupported(requestedLanguage)) rememberLanguage(language);
  showLanguage(language);

  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('[data-set]');

    function markSelection() {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.set === language));
      }
    }

    for (const button of buttons) {
      button.addEventListener('click', () => {
        language = button.dataset.set;
        showLanguage(language);
        rememberLanguage(language);
        markSelection();
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', language);
          history.replaceState(history.state, '', url);
        }
      });
    }
    markSelection();
  });
})();
