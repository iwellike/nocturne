(() => {
  const dialog = document.querySelector('#fortune');
  const spin = document.querySelector('#spin');
  const status = document.querySelector('#spin-status');
  const reward = document.querySelector('#reward');
  const wheel = document.querySelector('#wheel');
  const copy = document.querySelector('#copy-code');
  const sectors = [...wheel.querySelectorAll('span')];
  const angle = percent => -360 * sectors.findIndex(s => s.dataset.percent === String(percent)) / sectors.length;
  function position(turn, animate) {
    const frames = [
      [wheel, turn],
      ...sectors.map((s, i) => [s.firstElementChild, -turn - i * 360 / sectors.length]),
    ];
    for (const [element, degrees] of frames) {
      const end = 'rotate(' + degrees + 'deg)';
      const start = element === wheel ? 0 : degrees + turn;
      if (animate) element.animate([{ transform: 'rotate(' + start + 'deg)' }, { transform: end }],
        { duration: 3700, easing: 'cubic-bezier(.12,.66,.12,1)' });
      element.style.transform = end;
    }
    return Promise.all(wheel.getAnimations().map(a => a.finished));
  }
  if (reward.dataset.won) position(angle(reward.dataset.won), false);

  const key = 'nocturne.wheel.' + dialog.dataset.day;
  const guestDay = dialog.dataset.guestDay;
  if (guestDay) {
    try {
      if (localStorage.getItem('nocturne.wheelGuest') === guestDay) dialog.dataset.shown = 'true';
    } catch {}
  }
  let timer;
  let cancelled = false;
  async function openWheel(manual) {
    clearTimeout(timer);
    if (manual) {
      cancelled = true;
      dialog.showModal();
    }
    if (dialog.dataset.shown === 'true') return;
    try {
      const response = await fetch('/cark/gosterim', {
        method: 'POST',
        body: new URLSearchParams({ _csrf: spin.elements._csrf.value, day: dialog.dataset.day }),
      });
      if (!response.ok) return;
      const { show } = await response.json();
      dialog.dataset.shown = 'true';
      if (guestDay) {
        try { localStorage.setItem('nocturne.wheelGuest', guestDay); } catch {}
      }
      if (show && !cancelled && !document.querySelector('dialog[open]')) dialog.showModal();
    } catch {} // Ağ kesilse de elle açma çalışır.
  }
  document.querySelector('#wheel-tab').onclick = () => openWheel(true);
  document.querySelector('#chest').onclick = () => {
    cancelled = true;
    clearTimeout(timer);
    document.querySelector('#treasure').showModal();
  };

  function showWhenReady() {
    if (document.hidden || document.querySelector('dialog[open]') ||
        document.activeElement.matches('input, textarea, select, [contenteditable="true"]')) {
      timer = setTimeout(showWhenReady, 500);
      return;
    }
    openWheel(false);
  }
  if (dialog.dataset.shown !== 'true') {
    let start = performance.timeOrigin;
    try {
      start = Number(sessionStorage.getItem(key)) || start;
      sessionStorage.setItem(key, String(start));
    } catch {}
    timer = setTimeout(showWhenReady, Math.max(0, start + 5000 - Date.now()));
  }

  spin.onsubmit = async event => {
    event.preventDefault();
    const button = spin.querySelector('button');
    button.disabled = true;
    status.textContent = '';
    try {
      const response = await fetch(spin.action, { method:'POST', body:new URLSearchParams(new FormData(spin)) });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error;
        return;
      }
      button.textContent = 'Çark dönüyor…';
      await position(1800 + angle(result.percent), !matchMedia('(prefers-reduced-motion: reduce)').matches);
      spin.hidden = true;
      document.querySelector('#win-title').textContent = '%' + result.percent + ' indirim kazandın!';
      copy.textContent = result.code;
      reward.hidden = false;
      if (location.pathname === '/sepet') {
        if (dialog.open) dialog.addEventListener('close', () => location.reload(), { once:true });
        else location.reload();
      }
    } catch {
      status.textContent = 'Çark sonucu alınamadı. Lütfen tekrar dene.';
    } finally { button.disabled = false; button.textContent = 'Çarkı Çevir'; }
  };

  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(copy.textContent);
      status.textContent = 'Kupon kopyalandı.';
    } catch { status.textContent = 'Kodu seçerek kopyalayabilirsin.'; }
  };
})();
