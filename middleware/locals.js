// Navbar'da "giriş yap" / "kullanıcı adı" / "admin panel linki" gibi şeyleri her
// controller'da elle set etmek yerine tek bir yerde tüm view'lara otomatik veriyoruz
// (ders notlarındaki middlewares/locals.js ile aynı mantık: res.locals.isAuth, isAdmin...).
module.exports = function locals(req, res, next) {
  const user = req.session.isAuth ? req.session.user : null;
  res.locals.isAuth = !!req.session.isAuth;
  res.locals.isAdmin = !!user && user.role === 'admin';
  res.locals.fullname = user ? user.name : null;
  res.locals.cartCount = (req.session.cart || []).reduce((sum, item) => sum + item.quantity, 0);
  next();
};
