/* ТИМ-ЭКСПО: форма заявки. Один файл на все страницы сайта.
   Проверяет обязательные поля, форматирует телефон и отправляет заявку.
   После отправки показывает всплывающее окно «Спасибо, заявка отправлена».
   На макете (GitHub) заявка никуда не уходит, но окно показываем, чтобы его было видно. */
(function () {
  var ENDPOINT = ''; // адрес обработчика заявок на рабочем сайте, например '/send.php'
  var YM_ID = null;  // номер счётчика Яндекс Метрики; при отправке заявки срабатывает цель 'lead'

  // ЕДИНАЯ ФОРМА ДЛЯ ВСЕХ СТРАНИЦ: тексты, поля и контакты меняются только здесь
  var ROOT = new URL('../', document.currentScript.src).href;
  var FORM_HTML = `
  <div style="max-width: 1328px; margin: 0 auto; padding: clamp(56px, 7vw, 104px) clamp(20px, 4vw, 56px); box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 40px 64px; align-items: flex-start">
    <div style="flex: 1 1 380px; min-width: 0">
      <h2 class="rf" style="margin: 0; font-weight: 500; font-size: clamp(34px, 4.6vw, 64px); line-height: 1.02; letter-spacing: -0.03em">Обсудим вашу поставку</h2>
      <p style="margin: 24px 0 0; font-size: 18px; line-height: 1.55; max-width: 460px">Оставьте имя и&nbsp;телефон. Менеджер перезвонит, уточнит детали и&nbsp;объяснит, из&nbsp;чего сложится цена.</p>
      <div style="margin-top: 32px"><a href="tel:+74951626600" style="display:inline-flex;align-items:center;min-height:44px;font-size: 26px; font-weight: 600">+7 495 162-66-00</a><p style="margin:20px 0 12px;font-size:15px">Удобнее письменно? Напишите нам:</p><div style="display:flex;flex-wrap:wrap;gap:10px"><a href="https://t.me/Abarina_timexpo" target="_blank" rel="noopener" aria-label="Telegram" style="display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border:1px solid #FCFAF6;border-radius:999px;font-size:15px;font-weight:500"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 4-9 16-2.5-6.5L3 11zM9.5 13.5 21 4"/></svg>Telegram</a><a href="https://wa.me/79954635177" target="_blank" rel="noopener" aria-label="WhatsApp" style="display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border:1px solid #FCFAF6;border-radius:999px;font-size:15px;font-weight:500"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8.5 8.5 0 1 1 8 18.7z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2.5-1.2-1 1c-1.200-.500-2.300-1.600-2.800-2.800l1-1-1.200-2.500z"/></svg>WhatsApp</a><a href="mailto:info@timexpo.ru" target="_blank" rel="noopener" aria-label="Почта" style="display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border:1px solid #FCFAF6;border-radius:999px;font-size:15px;font-weight:500"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>Почта</a></div></div>
    </div>
    <form data-lead-form novalidate style="flex: 1 1 420px; min-width: 0; background: #FCFAF6; color: #1D1D1B; padding: clamp(24px, 3vw, 40px); display: flex; flex-direction: column; gap: 18px; box-sizing: border-box">
      <label style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500"><span>Как вас зовут <span aria-hidden="true" style="color: #9E1622">*</span></span>
        <input type="text" name="name" required autocomplete="name" placeholder="Например, Анна" style="font: inherit; font-size: 16px; font-weight: 400; padding: 14px 16px; border: 1px solid #8A949B; background: #FFFFFF; color: #1D1D1B">
      </label>
      <label style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500"><span>Телефон <span aria-hidden="true" style="color: #9E1622">*</span></span>
        <input type="tel" name="phone" required autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" style="font: inherit; font-size: 16px; font-weight: 400; padding: 14px 16px; border: 1px solid #8A949B; background: #FFFFFF; color: #1D1D1B">
      </label>
      <label style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500">Что нужно привезти или отправить
        <textarea name="comment" rows="3" placeholder="Например: станки из Китая в Челябинск, около 5 тонн" style="font: inherit; font-size: 16px; font-weight: 400; padding: 14px 16px; border: 1px solid #8A949B; background: #FFFFFF; color: #1D1D1B; line-height: 1.5; resize: vertical"></textarea>
      </label>
      <label style="display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.5; color: #4A5A66">
        <input type="checkbox" name="consent" required style="width: 20px; height: 20px; margin: 1px 0 0; accent-color: #9E1622; flex: 0 0 auto">
        <span>Даю <a href="{ROOT}contact-information/personal-data-consent/" style="color: #3E6F8E; text-decoration: underline">согласие на&nbsp;обработку персональных данных</a></span>
      </label>
      <button type="submit" style="font: inherit; background: #9E1622; color: #FCFAF6; font-size: 16px; font-weight: 500; padding: 17px 30px; border: 0; cursor: pointer">Жду звонка</button>
    </form>
  </div>
`;
  document.querySelectorAll('section#form').forEach(function (s) {
    s.style.cssText = 'background:#3E6F8E;color:#FCFAF6';
    s.innerHTML = FORM_HTML.split('{ROOT}').join(ROOT);
    if (location.hash === '#form') s.scrollIntoView();
  });

  function digits(v) { return (v || '').replace(/\D/g, ''); }

  // +7 (XXX) XXX-XX-XX; 8 в начале превращаем в 7
  function formatPhone(v) {
    var d = digits(v);
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }

  function setError(field, text) {
    var holder = field.type === 'checkbox' ? field.closest('label') : field;
    var box = holder.parentNode.querySelector('[data-error-for="' + field.name + '"]');
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('data-error-for', field.name);
      box.setAttribute('role', 'alert');
      box.style.cssText = 'font-size:13px;line-height:1.4;font-weight:400;color:#9E1622';
      holder.insertAdjacentElement('afterend', box);
    }
    box.textContent = text || '';
    box.hidden = !text;
    if (field.type !== 'checkbox') field.style.borderColor = text ? '#9E1622' : '#8A949B';
    field.setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  function check(form) {
    var ok = true, first = null;
    var name = form.elements.name, phone = form.elements.phone, consent = form.elements.consent;
    function fail(f, t) { setError(f, t); ok = false; first = first || f; }
    if (name) { if (!name.value.trim()) fail(name, 'Напишите, как к вам обращаться'); else setError(name, ''); }
    if (phone) { if (digits(phone.value).length < 11) fail(phone, 'Укажите телефон полностью, 10 цифр после +7'); else setError(phone, ''); }
    if (consent) { if (!consent.checked) fail(consent, 'Без согласия на обработку данных мы не можем принять заявку'); else setError(consent, ''); }
    if (first) first.focus();
    return ok;
  }

  var CHECK = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8 5.4-5.5"/></svg>';
  var CROSS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function goal() {
    try { if (YM_ID && window.ym) window.ym(YM_ID, 'reachGoal', 'lead'); } catch (e) {}
  }

  function thanks(form) {
    var back = document.activeElement;
    var wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(29,29,27,.55);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
    wrap.innerHTML =
      '<div role="dialog" aria-modal="true" aria-labelledby="thx-title" style="position:relative;background:#FCFAF6;color:#1D1D1B;border-radius:12px;max-width:520px;width:100%;padding:40px 36px 36px;box-sizing:border-box;font-family:Inter,sans-serif">' +
        '<button type="button" data-close aria-label="Закрыть" style="position:absolute;top:14px;right:14px;width:40px;height:40px;border:0;background:transparent;color:#1D1D1B;cursor:pointer;display:flex;align-items:center;justify-content:center">' + CROSS + '</button>' +
        '<div style="width:80px;height:80px;border-radius:50%;background:#EFECE6;color:#9E1622;display:flex;align-items:center;justify-content:center">' + CHECK + '</div>' +
        '<h2 id="thx-title" class="rf" style="margin:24px 0 0;font-family:\'Roboto Flex\',sans-serif;font-weight:500;font-size:32px;line-height:1.1;letter-spacing:-.02em">Спасибо, заявка отправлена</h2>' +
        '<p style="margin:16px 0 0;font-size:16px;line-height:1.6">Менеджер свяжется с&nbsp;вами по&nbsp;указанному телефону: уточнит детали и&nbsp;расскажет, как посчитаем сделку.</p>' +
        '<p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#4A5A66">Если вопрос срочный, позвоните <a href="tel:+74951626600" style="color:#1D1D1B;font-weight:600;white-space:nowrap">+7 495 162-66-00</a>.</p>' +
        '<button type="button" data-close style="margin-top:28px;background:#9E1622;color:#FCFAF6;border:0;padding:16px 36px;font:inherit;font-size:16px;font-weight:600;cursor:pointer">Хорошо</button>' +
      '</div>';
    function close() {
      document.removeEventListener('keydown', onKey);
      wrap.remove();
      document.documentElement.style.overflow = '';
      if (back && back.focus) back.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // держим фокус внутри окна
        var f = wrap.querySelectorAll('button, a[href]');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(wrap);
    wrap.querySelector('button[data-close]:last-child').focus();
    form.reset();
    ['name', 'phone', 'consent'].forEach(function (n) { var f = form.elements[n]; if (f) setError(f, ''); });
    goal();
  }

  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var phone = form.elements.phone;
    if (phone) {
      phone.addEventListener('input', function () { phone.value = formatPhone(phone.value); });
    }
    ['name', 'phone', 'consent'].forEach(function (n) {
      var f = form.elements[n];
      if (f) f.addEventListener(n === 'consent' ? 'change' : 'input', function () {
        if (f.getAttribute('aria-invalid') === 'true') check(form);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check(form)) return;
      if (!ENDPOINT) { thanks(form); return; } // макет: заявка никуда не уходит, показываем окно
      var btn = form.querySelector('[type="submit"]');
      var btnText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Отправляем…'; }
      fetch(ENDPOINT, { method: 'POST', body: new FormData(form) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          if (btn) { btn.disabled = false; btn.textContent = btnText; }
          thanks(form);
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = 'Попробовать ещё раз'; }
          setError(form.elements.phone, 'Не получилось отправить. Позвоните нам или попробуйте ещё раз');
        });
    });
  });
})();
