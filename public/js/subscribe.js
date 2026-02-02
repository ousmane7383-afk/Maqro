(function () {
  const form = document.getElementById('subscribe-form');
  const statusEl = document.getElementById('subscribe-status');
  if (!form) return;

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const data = new FormData(form);
    const summary = `تم استلام الاشتراك التجريبي لـ ${data.get('fullName') || 'مستخدم'} بخطة ${data.get('plan')}. (وهمي)`;
    statusEl.textContent = summary;
    statusEl.style.color = 'var(--success)';
  });
})();
