(function () {
  const textArea = document.getElementById('play-text');
  const playToggle = document.getElementById('play-toggle');
  const stopBtn = document.getElementById('stop-btn');
  const rateInput = document.getElementById('rate');
  const statusEl = document.getElementById('player-status');
  const loadLast = document.getElementById('load-last');
  const clearBtn = document.getElementById('clear-text');
  const repeatLast = document.getElementById('repeat-last');
  const summarizeBtn = document.getElementById('summarize');
  const docTypeSelect = document.getElementById('doc-type');
  const modeInfo = document.getElementById('mode-info');

  if (!textArea) return;

  // Map reading modes to speech settings and descriptive hints.
  const readingModes = {
    educational: { rate: 0.95, intro: 'مستند تعليمي: سأبدأ بالعناوين وأبطئ عند التعاريف.', hint: 'العناوين أولاً والتنبيه للأمثلة.' },
    official: { rate: 0.9, intro: 'مستند رسمي: سأقرأ فقرة فقرة وأبطئ عند الأرقام.', hint: 'قراءة فقرة فقرة ونطق الأرقام ببطء.' },
    book: { rate: 1.05, intro: 'كتاب أو مقال: قراءة مستمرة بفواصل طبيعية.', hint: 'قراءة متصلة مع فواصل قصيرة.' },
    image: { rate: 1.0, intro: 'صورة: نص مستخرج OCR، سأقرأه بوضوح.', hint: 'قراءة النص المستخرج من الصورة.' },
    auto: { rate: 1.0, intro: 'كشف تلقائي: سأختار النمط الأنسب.', hint: 'اختيار آلي حسب التصنيف.' }
  };

  let utterance = null;
  let lastSentence = '';

  const speechAvailable = 'speechSynthesis' in window;
  if (!speechAvailable) {
    statusEl.textContent = 'المتصفح لا يدعم Speech Synthesis. اربط مع /api/tts.';
    statusEl.style.color = 'var(--error)';
  }

  function updateModeHint(modeKey) {
    const mode = readingModes[modeKey] || readingModes.auto;
    modeInfo.textContent = `${mode.hint} (سرعة افتراضية ${mode.rate.toFixed(2)})`;
  }

  function pickMode(selected) {
    if (selected && selected !== 'auto') return selected;
    // Fall back to stored type from upload if available.
    const stored = window.MaqrooStore.loadDocType();
    return stored || 'auto';
  }

  function extractLastSentence(text) {
    const parts = text.split(/(?<=[.!؟\n])/).map(p => p.trim()).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : '';
  }

  function speakText(text, modeKey, opts = {}) {
    if (!speechAvailable) return;
    if (!text) {
      statusEl.textContent = 'أدخل نصاً أولاً.';
      statusEl.style.color = 'var(--error)';
      return;
    }
    const mode = readingModes[modeKey] || readingModes.auto;
    const rate = opts.overrideRate || parseFloat(rateInput.value || mode.rate || 1) || 1;

    window.speechSynthesis.cancel();
    utterance = new SpeechSynthesisUtterance(`${mode.intro} ${text}`);
    utterance.lang = 'ar';
    utterance.rate = rate;
    utterance.onstart = () => { statusEl.textContent = `تشغيل (${modeKey}) بسرعة ${rate.toFixed(2)}`; };
    utterance.onend = () => { statusEl.textContent = 'اكتمل التشغيل.'; lastSentence = extractLastSentence(text); };
    utterance.onerror = () => { statusEl.textContent = 'تعذر تشغيل الصوت.'; };
    window.speechSynthesis.speak(utterance);
  }

  function togglePlay() {
    if (!speechAvailable) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      statusEl.textContent = 'إيقاف مؤقت.';
      return;
    }
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      statusEl.textContent = 'استئناف.';
      return;
    }
    const text = textArea.value.trim();
    const modeKey = pickMode(docTypeSelect.value);
    rateInput.value = readingModes[modeKey]?.rate || rateInput.value;
    rateInput.dispatchEvent(new Event('input'));
    speakText(text, modeKey);
  }

  function stop() {
    if (!speechAvailable) return;
    window.speechSynthesis.cancel();
    statusEl.textContent = 'تم الإيقاف.';
  }

  function repeatSentence() {
    if (!speechAvailable) return;
    if (!lastSentence) {
      lastSentence = extractLastSentence(textArea.value.trim());
    }
    if (!lastSentence) {
      statusEl.textContent = 'لا توجد جملة لإعادتها.';
      return;
    }
    speakText(lastSentence, pickMode(docTypeSelect.value), { overrideRate: 0.95 });
  }

  function summarize() {
    const text = textArea.value.trim();
    if (!text) {
      statusEl.textContent = 'أدخل نصاً أولاً للتلخيص.';
      statusEl.style.color = 'var(--error)';
      return;
    }
    // Simple heuristic summary: أخذ أول جملتين أو 220 حرفاً.
    const sentences = text.split(/(?<=[.!؟\n])/).map(s => s.trim()).filter(Boolean);
    const summary = sentences.slice(0, 2).join(' ') || text.slice(0, 220);
    speakText(`ملخص سريع: ${summary}`, pickMode(docTypeSelect.value), { overrideRate: 1 });
  }

  playToggle.addEventListener('click', togglePlay);
  stopBtn.addEventListener('click', stop);
  repeatLast.addEventListener('click', repeatSentence);
  summarizeBtn.addEventListener('click', summarize);

  rateInput.addEventListener('input', () => {
    rateInput.setAttribute('aria-valuetext', rateInput.value);
    statusEl.textContent = `السرعة الحالية: ${rateInput.value}`;
  });

  loadLast?.addEventListener('click', () => {
    const stored = window.MaqrooStore.loadText();
    const docType = window.MaqrooStore.loadDocType();
    if (stored) {
      textArea.value = stored;
      docTypeSelect.value = docType || 'auto';
      updateModeHint(docTypeSelect.value);
      statusEl.textContent = 'تم تحميل آخر نص محفوظ مع نوعه.';
    } else {
      statusEl.textContent = 'لا يوجد نص محفوظ بعد.';
    }
  });

  clearBtn?.addEventListener('click', () => {
    textArea.value = '';
    statusEl.textContent = 'تم مسح النص.';
  });

  docTypeSelect?.addEventListener('change', () => updateModeHint(docTypeSelect.value));
  updateModeHint(docTypeSelect?.value || 'auto');

  document.addEventListener('keydown', (evt) => {
    if (evt.key === ' ' && !evt.target.matches('input, textarea, select, button')) {
      evt.preventDefault();
      togglePlay();
    }
    if (evt.key === 'ArrowRight') {
      rateInput.value = Math.min(parseFloat(rateInput.value) + 0.1, 1.6).toFixed(1);
      rateInput.dispatchEvent(new Event('input'));
    }
    if (evt.key === 'ArrowLeft') {
      rateInput.value = Math.max(parseFloat(rateInput.value) - 0.1, 0.7).toFixed(1);
      rateInput.dispatchEvent(new Event('input'));
    }
    if (evt.key?.toLowerCase() === 'r') {
      evt.preventDefault();
      repeatSentence();
    }
  });
})();
