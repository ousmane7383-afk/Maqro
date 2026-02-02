(function () {
  const textArea = document.getElementById('play-text');
  const playBtn = document.getElementById('play-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const stopBtn = document.getElementById('stop-btn');
  const rateInput = document.getElementById('rate');
  const statusEl = document.getElementById('player-status');
  const loadLast = document.getElementById('load-last');
  const clearBtn = document.getElementById('clear-text');

  if (!textArea) return;

  let utterance = null;

  const speechAvailable = 'speechSynthesis' in window;
  if (!speechAvailable) {
    statusEl.textContent = 'المتصفح لا يدعم Speech Synthesis. اربط مع /api/tts.';
    statusEl.style.color = 'var(--error)';
  }

  function speak() {
    if (!speechAvailable) return;
    const text = textArea.value.trim();
    if (!text) {
      statusEl.textContent = 'أدخل نصاً أولاً.';
      statusEl.style.color = 'var(--error)';
      return;
    }
    window.speechSynthesis.cancel();
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar';
    utterance.rate = parseFloat(rateInput.value || '1');
    utterance.onstart = () => { statusEl.textContent = 'جار التشغيل...'; };
    utterance.onend = () => { statusEl.textContent = 'اكتمل التشغيل.'; };
    utterance.onerror = () => { statusEl.textContent = 'تعذر تشغيل الصوت.'; };
    window.speechSynthesis.speak(utterance);
  }

  function pause() {
    if (!speechAvailable) return;
    window.speechSynthesis.pause();
    statusEl.textContent = 'إيقاف مؤقت.';
  }

  function resume() {
    if (!speechAvailable) return;
    window.speechSynthesis.resume();
    statusEl.textContent = 'استئناف.';
  }

  function stop() {
    if (!speechAvailable) return;
    window.speechSynthesis.cancel();
    statusEl.textContent = 'تم الإيقاف.';
  }

  playBtn.addEventListener('click', speak);
  pauseBtn.addEventListener('click', pause);
  resumeBtn.addEventListener('click', resume);
  stopBtn.addEventListener('click', stop);

  rateInput.addEventListener('input', () => {
    rateInput.setAttribute('aria-valuetext', rateInput.value);
    statusEl.textContent = `السرعة الحالية: ${rateInput.value}`;
  });

  loadLast?.addEventListener('click', () => {
    const stored = window.MaqrooStore.loadText();
    if (stored) {
      textArea.value = stored;
      statusEl.textContent = 'تم تحميل آخر نص محفوظ.';
    } else {
      statusEl.textContent = 'لا يوجد نص محفوظ بعد.';
    }
  });

  clearBtn?.addEventListener('click', () => {
    textArea.value = '';
    statusEl.textContent = 'تم مسح النص.';
  });

  document.addEventListener('keydown', (evt) => {
    if (evt.key === ' ' && !evt.target.matches('input, textarea, select, button')) {
      evt.preventDefault();
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        pause();
      } else {
        resume();
      }
    }
    if (evt.key === 'ArrowRight') {
      rateInput.value = Math.min(parseFloat(rateInput.value) + 0.1, 1.6).toFixed(1);
      rateInput.dispatchEvent(new Event('input'));
    }
    if (evt.key === 'ArrowLeft') {
      rateInput.value = Math.max(parseFloat(rateInput.value) - 0.1, 0.8).toFixed(1);
      rateInput.dispatchEvent(new Event('input'));
    }
  });
})();
