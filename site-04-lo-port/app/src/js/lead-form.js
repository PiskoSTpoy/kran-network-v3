// lead-form.js — отправка формы заявки (#order-form на главной) в общий
// lead-relay Worker (lead-relay/worker.js в корне репозитория, один Worker на все 9 сайтов).
// Контракт payload/ответа — см. комментарий в шапке worker.js.
//
// Поля формы для этого сайта: имя/компания (name), телефон (phone, обязателен),
// район/адрес объекта (district) — у site-04-lo-port нет поля "комментарий",
// поэтому третье поле формы уходит в payload как district (worker.js поддерживает
// его отдельным именованным полем), а не насильно переименовывается в comment.

const LEAD_ENDPOINT = 'https://kran-network-leads.kran-network-leads.workers.dev/submit'; // TODO: заменить после wrangler deploy, см. lead-relay/README.md

(function leadForm() {
  const form = document.getElementById('order-form');
  if (!form) return;

  const nameField = document.getElementById('order-name');
  const phone = document.getElementById('order-phone');
  const district = document.getElementById('order-district');
  const honeypot = document.getElementById('order-website');
  const error = document.getElementById('order-phone-error');
  const status = document.getElementById('order-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabelDefault = submitBtn ? submitBtn.textContent : '';

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
    phone.setAttribute('aria-invalid', 'true');
    status.textContent = '';
    phone.focus();
  }

  function clearError() {
    error.textContent = '';
    error.hidden = true;
    phone.removeAttribute('aria-invalid');
  }

  phone.addEventListener('input', function () {
    if (phone.getAttribute('aria-invalid') === 'true') clearError();
  });

  function setSending(isSending) {
    if (!submitBtn) return;
    submitBtn.disabled = isSending;
    submitBtn.textContent = isSending ? 'Отправляем…' : submitLabelDefault;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var digits = (phone.value.match(/\d/g) || []).length;
    if (!phone.value.trim()) {
      showError('Укажите телефон — без него мы не сможем перезвонить.');
      return;
    }
    if (digits < 10) {
      showError('В номере не хватает цифр: нужно минимум 10, например +7 (900) 000-00-00.');
      return;
    }
    if (digits > 15) {
      showError('В номере слишком много цифр — максимум 15. Проверьте номер, например +7 (900) 000-00-00.');
      return;
    }
    clearError();

    var payload = {
      site: 'site-04',
      name: nameField ? nameField.value.trim() : '',
      phone: phone.value.trim(),
      district: district ? district.value.trim() : '',
      page: location.pathname,
      website: honeypot ? honeypot.value : '', // honeypot: пусто у человека, заполнено у бота
    };

    setSending(true);
    status.textContent = '';

    fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (resp) {
        if (!resp.ok) throw new Error('bad_status');
        return resp.json();
      })
      .then(function (data) {
        if (!data || data.ok !== true) throw new Error('bad_response');
        setSending(false);
        status.textContent = 'Заявка отправлена, мы перезвоним.';
        form.reset();
      })
      .catch(function () {
        // Честно: сеть/сервер могли не сработать — не притворяемся, что заявка ушла.
        setSending(false);
        status.textContent = 'Заявка не отправлена — позвоните: +7 (964) 724-31-76.';
      });
  });
})();
