// Anasayfa banner/slider: Killstar/Disturbia referansındaki kayan banner yapısı,
// harici kütüphane kullanmadan düz CSS transform + vanilla JS ile.
window.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById('heroSlider');
  const track = document.getElementById('sliderTrack');
  if (!slider || !track) return;

  const slides = track.children;
  const dots = slider.querySelectorAll('.dot');
  let index = 0;

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('active', di === index));
  }

  const prev = slider.querySelector('.slider-arrow.prev');
  const next = slider.querySelector('.slider-arrow.next');
  if (prev) prev.addEventListener('click', () => go(index - 1));
  if (next) next.addEventListener('click', () => go(index + 1));
  dots.forEach((d, di) => d.addEventListener('click', () => go(di)));

  if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => go(index + 1), 6000);
  }
});
