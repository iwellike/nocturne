// Madde 6: üye girişi yapılmamışsa (misafir) korumalı sayfalara erişemesin
// (dersteki isAuth ile aynı: req.session.isAuth bayrağına bakılır).
// Nereden girmeye çalıştığını (req.originalUrl) saklıyoruz ki login sonrası
// kullanıcıyı gittiği asıl sayfaya geri döndürebilelim.
module.exports = function isAuth(req, res, next) {
  if (!req.session.isAuth) {
    return res.redirect(`/giris?next=${encodeURIComponent(req.originalUrl)}`);
  }
  return next();
};
