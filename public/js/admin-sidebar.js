// Sidebar aç/kapa (dersteki startbootstrap-simple-sidebar scripts.js ile aynı mantık,
// jQuery/Bootstrap JS olmadan vanilla sürümü): #sidebarToggle'a tıklanınca body'de
// "sb-sidenav-toggled" class'ı değişir, CSS bu class'a göre sidebar'ı gizler/gösterir.
window.addEventListener('DOMContentLoaded', () => {
  const sidebarToggle = document.querySelector('#sidebarToggle');
  if (!sidebarToggle) return;
  sidebarToggle.addEventListener('click', (event) => {
    event.preventDefault();
    document.body.classList.toggle('sb-sidenav-toggled');
  });
});
