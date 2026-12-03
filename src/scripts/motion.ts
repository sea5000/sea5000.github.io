// Scroll reveals and count-ups. Content is visible by default: only elements
// that start below the fold are hidden, and only when motion is allowed.
const ok = matchMedia('(prefers-reduced-motion: no-preference)').matches;

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const pre = el.dataset.prefix ?? '', suf = el.dataset.suffix ?? '';
  const fmt = (n: number) => pre + Math.round(n).toLocaleString('en-US') + suf;
  const t0 = performance.now(), dur = 900;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = fmt(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (ok && 'IntersectionObserver' in window) {
  const below = (el: Element) => el.getBoundingClientRect().top > innerHeight;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    }
  }, { rootMargin: '0px 0px -10% 0px' });

  document.querySelectorAll<HTMLElement>('[data-reveal], [data-count]').forEach((el) => {
    if (!below(el)) return;
    if (el.dataset.count) el.textContent = (el.dataset.prefix ?? '') + '0' + (el.dataset.suffix ?? '');
    else el.classList.add('pre');
    io.observe(el);
  });
}
