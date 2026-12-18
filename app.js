// фильтр по породам, просмотр фото, запись → Telegram с готовым текстом, лёгкое появление секций
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // фильтр
  const tabs = $$('.tabs button'), items = $$('.grid li');
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    items.forEach((li) => { li.hidden = b.dataset.g !== 'all' && li.dataset.g !== b.dataset.g; });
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
  const f = $('.book-form'), day = $('#f-day');
  const t = new Date(); day.min = t.toISOString().slice(0, 10);
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => (f.elements[n].value || '').trim();
    const d = v('day') ? new Date(v('day') + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' }) : '';
    const lines = ['Здравствуйте! Пишу с сайта, хочу записаться.', `Услуга: ${f.elements.s.value}`];
    if (v('dog')) lines.push(`Собака: ${v('dog')}`);
    if (d) lines.push(`День: ${d}`);
    lines.push(`Время: ${v('time')}`);
    if (v('name')) lines.push(`Имя: ${v('name')}`);
    if (v('ph')) lines.push(`Телефон: ${v('ph')}`);
    window.open(`https://t.me/${window.TG}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  // появление
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const els = $$('.ba-list > li, .serv-list li, .wall h2, .ba h2, .serv h2, .book h2');
    els.forEach((el) => el.classList.add('rv'));
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }
})();
