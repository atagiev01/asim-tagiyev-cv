// Hərəkət scroll-a bağlıdır: aşağı endikcə yazılar görünür, yuxarı qalxdıqca itir
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const head = document.querySelector('header');
  const photos = head.querySelectorAll('img');
  const text = head.querySelector('.tx');
  const items = [...document.querySelectorAll('h2, .row, li, .ct a')];
  let points = [];
  let waiting = false;
  const clamp = n => Math.min(Math.max(n, 0), 1);

  // Hər yazının hansı scroll nöqtəsində görünməyə başladığını və tam göründüyünü hesablayır
  const measure = () => {
    items.forEach(el => { el.style.translate = 'none'; });
    const view = innerHeight;
    const end = Math.max(document.documentElement.scrollHeight - view, 1);
    points = items.map(el => {
      const y = el.getBoundingClientRect().top + scrollY;
      const to = Math.min(y - view * 0.7, end - 4);
      return { el, from: Math.min(y - view * 0.98, to - 60), to };
    });
    draw();
  };

  const draw = () => {
    waiting = false;
    const y = Math.max(scrollY, 0);
    points.forEach(({ el, from, to }) => {
      const p = clamp((y - from) / (to - from));
      el.style.opacity = p;
      el.style.translate = p === 1 ? 'none' : `0 ${(1 - p) * 44}px`;
    });
    // Paralaks: şəkil yavaş gedir, baş yazı bir az tez gedir və itir
    const h = Math.min(y, head.offsetHeight);
    photos.forEach(img => { img.style.translate = `0 ${h * 0.4}px`; });
    text.style.translate = `0 ${h * -0.15}px`;
    text.style.opacity = 1 - clamp((h / head.offsetHeight - 0.35) / 0.45);
  };

  addEventListener('scroll', () => {
    if (!waiting) { waiting = true; requestAnimationFrame(draw); }
  }, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  addEventListener('beforeprint', () => items.forEach(el => { el.style.opacity = 1; el.style.translate = 'none'; }));
  addEventListener('afterprint', draw);
  measure();
}
