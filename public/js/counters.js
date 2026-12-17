(() => {
  const counters = document.querySelectorAll('[data-counter]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function update(el, value) {
    const key = 'nocturne.' + el.className + '.' + el.dataset.counter;
    let previous = Number(el.textContent);
    try {
      previous = Number(sessionStorage.getItem(key) ?? previous);
      sessionStorage.setItem(key, value);
    } catch {} // Depolama kapalıyken de canlı sayılar çalışır.
    el.textContent = String(value).padStart(Number(el.dataset.size || 0), '0');
    if (previous !== value && !reduced.matches) {
      el.animate([{ color: '#ffe7a0', textShadow: '0 0 14px #e6aa37' }, {}], 950);
    }
  }
  for (const el of counters) update(el, Number(el.textContent));

  async function refresh() {
    if (document.hidden) return;
    try {
      const response = await fetch('/sayaclar');
      if (!response.ok) return;
      const data = await response.json();
      for (const el of counters) update(el, data[el.dataset.counter]);
    } catch {} // Ağ geri gelene kadar son değerleri koru.
  }
  setInterval(refresh, 5000);
  document.addEventListener('visibilitychange', refresh);
})();
