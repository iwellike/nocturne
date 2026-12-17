// Madde 6: 3. yetki seviyesi - "onaylı üye" (admin onayladıktan sonra açılan sayfalar,
// örn. Siparişlerim/Yorumlarım). isAuth'tan ayrı bir middleware olmasının sebebi
// isAdmin ile aynı: bazı sayfalar sadece "üye olmak" yeterli, bazıları "onaylı
// üye olmak" şartı.
module.exports = function isApproved(req, res, next) {
  if (!req.session.isAuth) {
    return res.redirect(`/giris?next=${encodeURIComponent(req.originalUrl)}`);
  }
  if (res.locals.approved) return next();
  return res.status(403).render('error', { message: 'Bu sayfa için hesabınızın admin tarafından onaylanması gerekiyor.' });
};
