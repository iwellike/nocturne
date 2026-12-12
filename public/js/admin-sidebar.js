const toggle = document.querySelector('#sidebarToggle');
toggle.addEventListener('click', () => {
  const hidden = document.body.classList.toggle('sb-sidenav-toggled');
  toggle.setAttribute('aria-expanded', String(!hidden));
});
for (const link of document.querySelectorAll('.sidebar-nav a')) {
  if (location.pathname === link.pathname || (link.pathname !== '/admin' && location.pathname.startsWith(link.pathname + '/'))) {
    link.setAttribute('aria-current', 'page');
  }
}
