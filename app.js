// фильтр по породам, просмотр фото, запись → Telegram с готовым текстом, лёгкое появление секций
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // фильтр
  const tabs = $$('.breeds button'), items = $$('.grid li'), grid = $('.grid');
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    items.forEach((li) => { li.hidden = b.dataset.g !== 'all' && li.dataset.g !== b.dataset.g; });
    grid.scrollTo({ left: 0 });
  }));
  // стрелки лент
  $$('.arr').forEach((b) => b.addEventListener('click', () => {
    const el = $('.' + b.dataset.t); el.scrollBy({ left: +b.dataset.d * el.clientWidth * 0.8, behavior: 'smooth' });
  }));

  // просмотр
  const lb = $('.lb'), img = $('img', lb), cap = $('figcaption', lb);
  let cur = 0;
  const visible = () => items.map((li, i) => (li.hidden ? -1 : i)).filter((i) => i >= 0);
  const show = (i) => { cur = i; const p = window.PICS[i]; img.src = `img/${p.id}-1080.webp`; img.alt = p.t; cap.textContent = p.t; };
  const step = (d) => { const v = visible(), k = v.indexOf(cur); show(v[(k + d + v.length) % v.length]); };
  $$('.open').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.i); lb.showModal(); }));
  $('.lb-x').addEventListener('click', () => lb.close());
  $('.lb-p').addEventListener('click', () => step(-1));
  $('.lb-n').addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); x0 = null; });

  // запись
  const f = $('.letter'), day = $('#f-day');
  const t = new Date(); day.min = t.toISOString().slice(0, 10);
  // телефон: +7 стоит отдельно и не меняется, в поле только 10 цифр
  const ph = $('#f-ph');
  ph.addEventListener('input', () => {
    let d = ph.value.replace(/\D/g, '');
    if (d.length > 10 && /^[78]/.test(d)) d = d.slice(1);
    d = d.slice(0, 10);
    ph.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).reduce((a, x, i) => a + (i === 0 ? '' : i === 1 ? ' ' : '-') + x, '');
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => (f.elements[n].value || '').trim();
    const d = v('day') ? new Date(v('day') + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' }) : '';
    const lines = ['Здравствуйте! Пишу с сайта, хочу записаться.', `Услуга: ${v('s')}`];
    if (v('dog')) lines.push(`Собака: ${v('dog')}`);
    if (d) lines.push(`День: ${d}`);
    lines.push(`Время: ${v('time')}`);
    if (v('name')) lines.push(`Имя: ${v('name')}`);
    if (v('ph')) lines.push(`Телефон: +7 ${v('ph')}`);
    // сразу в чат с ней: tg:// открывает приложение Telegram с готовым текстом (и внутри браузера Telegram);
    // если приложения нет и страница никуда не ушла, через 1,5 с — та же переписка через t.me
    const txt = encodeURIComponent(lines.join('\n'));
    const web = `https://t.me/${window.TG}?text=${txt}`;
    let gone = false;
    const away = () => { gone = true; };
    addEventListener('pagehide', away, { once: true });
    addEventListener('blur', away, { once: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) gone = true; }, { once: true });
    // Firefox на компьютере без Telegram показывает на tg:// страницу ошибки — там сразу t.me
    if (/Firefox/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent)) { location.href = web; return; }
    location.href = `tg://resolve?domain=${window.TG}&text=${txt}`;
    setTimeout(() => { if (!gone && !document.hidden) location.href = web; }, 1500);
  });

  // появление
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const els = $$('.ba-list > li, .serv-list li, .sec-head');
    els.forEach((el) => el.classList.add('rv'));
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }
})();
