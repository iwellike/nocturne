// Madde 6: Admin panel sadece admin rolündekilere açık. isAuth'tan ayrı bir middleware
// olmasının sebebi: bazı route'lar "üye olmak" yeterli (sepet, SSS sorma), bazıları ise
// "admin olmak" şartı - ikisini tek fonksiyonda birleştirmek rol kontrolünü gizlerdi.
module.exports = function isAdmin(req, res, next) {
  if (!req.session.isAuth) {
    return res.redirect(`/giris?next=${encodeURIComponent(req.originalUrl)}`);
  }
  if (req.session.user.role === 'admin') return next();
  return res.redirect('/giris');
};
