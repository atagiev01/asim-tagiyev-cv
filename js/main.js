// Hərəkət scroll-a bağlıdır: aşağı endikcə yazılar görünür, yuxarı qalxdıqca itir
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const root = document.documentElement;
  const head = document.querySelector('header');
  const photos = head.querySelectorAll('img');
  const text = head.querySelector('.tx');
  const items = [...document.querySelectorAll('main h2, .row, li')];
  const foot = [...document.querySelectorAll('footer > *')];
  const native = 'ScrollTimeline' in window; // brauzerin öz, ən axıcı üsulu
  const mix = (a, b, p) => a + (b - a) * p;
  let tracks = [], running = [], end = 1, shown = 0, frame = 0;

  // Hər hərəkət: element, scroll nöqtələri, şəffaflıq və yerdəyişmə
  const measure = () => {
    running.forEach(a => a.cancel());
    running = [];
    items.forEach(el => { el.style.translate = 'none'; });
    const view = innerHeight, h = head.offsetHeight;
    end = Math.max(root.scrollHeight - view, 1);
    tracks = items.map(el => {
      const y = el.getBoundingClientRect().top + scrollY;
      const to = Math.max(Math.min(y - view * 0.7, end - 4), 1);
      return { el, steps: [[Math.min(y - view * 0.98, to - 60), 0, 44], [to, 1, 0]] };
    });
    // Əlaqə: yerindən tərpənmir, birlikdə yumşaq görünür və səhifənin sonundan əvvəl bitir
    const footTop = document.querySelector('footer').getBoundingClientRect().top + scrollY - view;
    const footEnd = Math.max(end - 100, 2);
    foot.forEach(el => tracks.push({ el, steps: [[Math.min(footTop, footEnd - 1), 0, 0], [footEnd, 1, 0]] }));
    photos.forEach(el => tracks.push({ el, steps: [[0, null, 0], [h, null, h * 0.4]] }));
    tracks.push({ el: text, steps: [[0, 1, 0], [h * 0.35, 1, h * -0.0525], [h * 0.8, 0, h * -0.12]] });
    items.forEach(el => { el.style.translate = ''; });
    if (native) play(); else { shown = scrollY; draw(shown); }
  };

  const at = (steps, y) => {
    if (y <= steps[0][0]) return steps[0];
    for (let i = 1; i < steps.length; i++) {
      const a = steps[i - 1], b = steps[i];
      if (y <= b[0]) {
        const p = (y - a[0]) / (b[0] - a[0]);
        return [y, a[1] === null ? null : mix(a[1], b[1], p), mix(a[2], b[2], p)];
      }
    }
    return steps[steps.length - 1];
  };

  const play = () => {
    const timeline = new ScrollTimeline({ source: root, axis: 'block' });
    running = tracks.map(({ el, steps }) => {
      const stops = [0, ...steps.map(s => s[0]).filter(y => y > 0 && y < end), end];
      const keys = stops.map(y => {
        const [, opacity, move] = at(steps, y);
        const key = { offset: y / end, translate: `0px ${move}px` };
        if (opacity !== null) key.opacity = opacity;
        return key;
      });
      return el.animate(keys, { timeline, fill: 'both', easing: 'linear' });
    });
  };

  // Köhnə brauzerlər üçün: hərəkət hədəfə yumşaq çatır
  const draw = y => tracks.forEach(({ el, steps }) => {
    const [, opacity, move] = at(steps, y);
    if (opacity !== null) el.style.opacity = opacity;
    el.style.translate = `0px ${move}px`;
  });
  const glide = () => {
    const gap = scrollY - shown;
    shown = Math.abs(gap) < 0.5 ? scrollY : shown + gap * 0.18;
    draw(shown);
    frame = shown === scrollY ? 0 : requestAnimationFrame(glide);
  };
  if (!native) addEventListener('scroll', () => { frame ||= requestAnimationFrame(glide); }, { passive: true });

  // Telefonda ünvan sətri gizlənəndə yalnız hündürlük dəyişir, onda yenidən hesablamırıq
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width && matchMedia('(pointer: coarse)').matches) return;
    width = innerWidth;
    measure();
  });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  addEventListener('beforeprint', () => {
    running.forEach(a => a.cancel());
    [...items, ...foot].forEach(el => { el.style.opacity = 1; el.style.translate = 'none'; });
  });
  addEventListener('afterprint', () => {
    [...items, ...foot].forEach(el => { el.style.opacity = ''; });
    measure();
  });
  measure();
}
