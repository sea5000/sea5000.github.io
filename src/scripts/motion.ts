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
  // Threshold 0, not a ratio: flagship panels start fully clipped for their wipe-in,
  // so their visible ratio stays 0 until they are revealed.
  }, { rootMargin: '0px 0px -10% 0px' });

  // Read every position first, then write, so the page lays out once.
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal], [data-count]')];
  const below = els.map((el) => el.getBoundingClientRect().top > innerHeight);
  els.forEach((el, i) => {
    if (!below[i]) return;
    if (el.dataset.count) el.textContent = (el.dataset.prefix ?? '') + '0' + (el.dataset.suffix ?? '');
    else el.classList.add('pre');
    io.observe(el);
  });

  // Anything still hidden when the footer arrives (the last strip of the page never
  // crosses the -10% margin) is shown then.
  const footer = document.querySelector('footer');
  if (footer) new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    document.querySelectorAll<HTMLElement>('.pre:not(.in)').forEach((el) => { el.classList.add('in'); io.unobserve(el); });
    obs.disconnect();
  }).observe(footer);
}
