// Madde 6: üye girişi yapılmamışsa (misafir) korumalı sayfalara erişemesin.
// Ders örneklerindeki gibi, nereden girmeye çalıştığını (req.originalUrl) saklıyoruz ki
// login sonrası kullanıcıyı gittiği asıl sayfaya geri döndürebilelim.
module.exports = function isAuth(req, res, next) {
  if (req.session.user) return next();
  return res.redirect(`/giris?next=${encodeURIComponent(req.originalUrl)}`);
};
