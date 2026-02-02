// Shared helpers for Maqroo UI (accessibility + storage)
(function () {
  const LAST_TEXT_KEY = 'maqroo:lastText';

  window.MaqrooStore = {
    saveText(text) {
      if (typeof sessionStorage === 'undefined') return;
      sessionStorage.setItem(LAST_TEXT_KEY, text || '');
    },
    loadText() {
      if (typeof sessionStorage === 'undefined') return '';
      return sessionStorage.getItem(LAST_TEXT_KEY) || '';
    }
  };

  // Provide a clear focus style hint for keyboard users.
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Tab') {
      document.body.classList.add('using-tab');
    }
  });
})();
