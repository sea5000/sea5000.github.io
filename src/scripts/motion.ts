// Scroll reveals and count-ups. Content is visible by default: only elements
// that start below the fold are hidden, and only when motion is allowed.
const ok = matchMedia('(prefers-reduced-motion: no-preference)').matches;

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const pre = el.dataset.prefix ?? '', suf = el.dataset.suffix ?? '';
  // Keep the written precision: "3.27%" ends on 3.27, not 3.
  const places = (el.dataset.count!.split('.')[1] ?? '').length;
  const fmt = (n: number) => pre + n.toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places }) + suf;
  const t0 = performance.now(), dur = 900;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = fmt(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (ok && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    }
  }, { threshold: 0.15 });

  // Read every position first, then write, so the page lays out once.
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal], [data-count]')];
  const below = els.map((el) => el.getBoundingClientRect().top > innerHeight);
  els.forEach((el, i) => {
    if (!below[i]) return;
    if (el.dataset.count) el.textContent = (el.dataset.prefix ?? '') + '0' + (el.dataset.suffix ?? '');
    else el.classList.add('pre');
    io.observe(el);
  });
}
