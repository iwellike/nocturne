// Navbar'da "giriş yap" / "kullanıcı adı" / "admin panel linki" gibi şeyleri her
// controller'da elle set etmek yerine tek bir yerde tüm view'lara otomatik veriyoruz
// (ders notlarındaki middlewares/locals.js ile aynı mantık: res.locals.isAuth, isAdmin...).
//
// req.session.user login anında bir kerelik yazılır; admin onayı (approved) sonradan
// değişebileceği için her istekte veritabanından tazeleniyoruz (Ilmek örneğindeki
// locals.js'in "ben = await Kullanici.findByPk(...)" kalıbıyla aynı fikir) - yoksa
// admin onayladıktan sonra üye çıkış/giriş yapana kadar menüsü açılmaz.
const { User, Announcement } = require('../models');

module.exports = async function locals(req, res, next) {
  try {
    let user = null;
    if (req.session.isAuth) {
      const fresh = await User.findByPk(req.session.user.id);
      if (!fresh) {
        // Hesap silinmiş ama oturum hâlâ açık: oturumu kapat.
        delete req.session.isAuth;
        delete req.session.user;
      } else {
        req.session.user = { id: fresh.id, name: fresh.name, role: fresh.role, approved: fresh.approved, slug: fresh.slug };
        user = req.session.user;
      }
    }
    res.locals.isAuth = !!user;
    res.locals.isAdmin = !!user && user.role === 'admin';
    // Onaylı üye = admin (her şeyi görür) ya da approved:true olan member.
    res.locals.approved = !!user && (user.role === 'admin' || user.approved);
    res.locals.fullname = user ? user.name : null;
    res.locals.userSlug = user ? user.slug : null;
    res.locals.cartCount = (req.session.cart || []).reduce((sum, item) => sum + item.quantity, 0);
    // Üst menüdeki kayan yazı (ticker) şeridi için gerçek duyuru başlıkları.
    res.locals.tickerItems = (await Announcement.findAll({ limit: 5, order: [['createdAt', 'DESC']], attributes: ['title'] })).map((a) => a.title);
    next();
  } catch (err) {
    next(err);
  }
};
