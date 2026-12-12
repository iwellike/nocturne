function flyRavens() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const flight = document.createElement('div');
  flight.className = 'flight';
  flight.setAttribute('aria-hidden', 'true');
  document.body.append(flight);
  setTimeout(() => flight.remove(), 1300);
}
flyRavens();
window.addEventListener('pageshow', event => {
  if (event.persisted) flyRavens();
});
