// TemplateMo Parallax Starter referansındaki iki efekt - scroll-reveal ve yumuşak
// parallax kaydırma - kendi (IntersectionObserver kullanan, daha kısa) uygulamamızla.
window.addEventListener('DOMContentLoaded', () => {
  // --- Scroll reveal: kartlar/kutucuklar/istatistikler görünür olunca yumuşak belirsin ---
  const revealTargets = document.querySelectorAll('.card, .category-tile, .stat-item');
  if (revealTargets.length && 'IntersectionObserver' in window) {
    revealTargets.forEach((el) => el.classList.add('reveal'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // --- Hero parallax: slide arka planı sayfa kaydırıldıkça hafif gecikmeli kayar
  // (Parallax Starter'daki translate3d algoritmasının aynısı, .slide-bg'ye uygulanıyor) ---
  const bgs = document.querySelectorAll('.slide[data-speed] .slide-bg');
  const isMobile = window.innerWidth <= 768;
  if (bgs.length && !isMobile) {
    let ticking = false;
    function update() {
      const windowHeight = window.innerHeight;
      bgs.forEach((bg) => {
        const slide = bg.closest('.slide');
        const speed = parseFloat(slide.dataset.speed) || 0.4;
        const rect = slide.getBoundingClientRect();
        const offset = rect.top + rect.height / 2 - windowHeight / 2;
        const normalized = Math.max(-1, Math.min(1, offset / ((windowHeight + rect.height) / 2)));
        bg.style.transform = `translate3d(0, ${(normalized * windowHeight * speed).toFixed(1)}px, 0)`;
      });
      ticking = false;
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  // --- Nav scroll efekti: anasayfada saydam nav, aşağı kaydırılınca katılaşır
  // (diğer sayfalarda .scrolled class'ı eklenir ama görünür etkisi yok). ---
  const header = document.getElementById('siteHeader');
  if (header) {
    function handleNavScroll() {
      header.classList.toggle('scrolled', window.scrollY > 80);
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }

  // --- Mobil hamburger menü ---
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', String(navLinks.classList.toggle('open')));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
});
