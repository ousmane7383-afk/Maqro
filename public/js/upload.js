(function () {
  const form = document.getElementById('upload-form');
  const statusEl = document.getElementById('upload-status');

  if (!form) return;

  form.addEventListener('submit', async (evt) => {
    evt.preventDefault();
    const file = form.file.files[0];
    if (!file) {
      statusEl.textContent = 'الرجاء اختيار ملف.';
      statusEl.style.color = 'var(--error)';
      return;
    }

    const data = new FormData(form);
    statusEl.textContent = 'جار الرفع والمعالجة التجريبية...';
    statusEl.style.color = 'var(--muted)';

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: data });
      if (!res.ok) throw new Error('فشل الرفع');
      const json = await res.json();
      statusEl.textContent = json.message || 'تم الرفع.';
      statusEl.style.color = 'var(--success)';
      if (json.textSnippet) {
        window.MaqrooStore.saveText(json.textSnippet);
        statusEl.textContent += ' تم حفظ النص التجريبي لاستخدامه في المشغل.';
      }
    } catch (err) {
      statusEl.textContent = 'حدث خطأ أثناء الرفع. تأكد من نوع الملف.';
      statusEl.style.color = 'var(--error)';
    }
  });
})();
