// Shared helpers for Maqroo UI (accessibility + storage)
(function () {
  const LAST_TEXT_KEY = 'maqroo:lastText';
  const LAST_DOC_TYPE_KEY = 'maqroo:lastDocType';

  // Lightweight session store to share extracted text and detected document type across pages.
  window.MaqrooStore = {
    saveText(text) {
      if (typeof sessionStorage === 'undefined') return;
      sessionStorage.setItem(LAST_TEXT_KEY, text || '');
    },
    saveDocType(type) {
      if (typeof sessionStorage === 'undefined') return;
      sessionStorage.setItem(LAST_DOC_TYPE_KEY, type || 'auto');
    },
    loadText() {
      if (typeof sessionStorage === 'undefined') return '';
      return sessionStorage.getItem(LAST_TEXT_KEY) || '';
    },
    loadDocType() {
      if (typeof sessionStorage === 'undefined') return 'auto';
      return sessionStorage.getItem(LAST_DOC_TYPE_KEY) || 'auto';
    }
  };

  // Provide a clear focus style hint for keyboard users.
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Tab') {
      document.body.classList.add('using-tab');
    }
  });

  // Allow Enter/Space activation on mega buttons (role="link").
  document.addEventListener('keydown', (evt) => {
    if (!evt.target.classList?.contains('mega-btn')) return;
    if (evt.key === 'Enter' || evt.key === ' ') {
      evt.preventDefault();
      evt.target.click();
    }
  });
})();
