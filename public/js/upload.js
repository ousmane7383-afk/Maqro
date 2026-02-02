(function () {
  const form = document.getElementById('upload-form');
  const statusEl = document.getElementById('upload-status');
  const smartResult = document.getElementById('smart-result');

  if (!form) return;

  // Rough heuristics to classify document type to guide reading mode.
  function classifyDocument(file) {
    const name = (file?.name || '').toLowerCase();
    const mime = file?.type || '';
    if (mime.startsWith('image/')) return { type: 'image', note: 'صورة: سنستخدم OCR لقراءة النص المستخرج.' };
    if (name.includes('درس') || name.includes('course') || name.includes('lecture')) return { type: 'educational', note: 'مستند تعليمي: سنبرز العناوين والتعاريف.' };
    if (name.includes('قرار') || name.includes('خطاب') || name.includes('رسمي') || name.includes('letter')) return { type: 'official', note: 'مستند رسمي: قراءة فقرة فقرة وبطء عند الأرقام.' };
    if (name.includes('كتاب') || name.includes('novel') || name.includes('article')) return { type: 'book', note: 'كتاب/مقال: قراءة متصلة مع فواصل طبيعية.' };
    // Default to educational if DOCX, otherwise book.
    if (mime.includes('word')) return { type: 'educational', note: 'مستند نصي: نمط تعليمي افتراضي.' };
    return { type: 'book', note: 'تصنيف تلقائي عام: قراءة متصلة.' };
  }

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
    const { type, note } = classifyDocument(file);
    smartResult.textContent = `تصنيف مبدئي: ${type} — ${note}`;

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: data });
      if (!res.ok) throw new Error('فشل الرفع');
      const json = await res.json();
      statusEl.textContent = json.message || 'تم الرفع.';
      statusEl.style.color = 'var(--success)';
      if (json.textSnippet) {
        window.MaqrooStore.saveText(json.textSnippet);
        window.MaqrooStore.saveDocType(type);
        statusEl.textContent += ' تم حفظ النص التجريبي لاستخدامه في المشغل.';
      }
    } catch (err) {
      statusEl.textContent = 'حدث خطأ أثناء الرفع. تأكد من نوع الملف.';
      statusEl.style.color = 'var(--error)';
    }
  });
})();
