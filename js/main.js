// Bölmələr ekrana çatanda yumşaq görünür
{
  const items = document.querySelectorAll('h2, .row, li, .ct a');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !calm) {
    const seen = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        e.target.style.transitionDelay = Math.min(i * 70, 420) + 'ms';
        e.target.classList.add('show');
        e.target.classList.remove('wait');
        seen.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(el => { el.classList.add('wait'); seen.observe(el); });
  }
}
