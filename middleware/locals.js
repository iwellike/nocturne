const { User, Announcement, Favorite, Product } = require('../models');

const { loadCart } = require('../controller/cart');

module.exports = async function locals(req, res, next) {
  try {
    let user = null;
    if (req.session.isAuth) {
      const fresh = await User.findByPk(req.session.user.id);
      if (!fresh || fresh.suspended) {
        return req.session.destroy(err => err ? next(err) : res.redirect(303, '/giris'));
      }
      user = { id: fresh.id, name: fresh.name, role: fresh.role, slug: fresh.slug };
      req.session.user = user;
      req.cart = await loadCart(req);
      const likes = await Favorite.findAll({ where: { userId: user.id },
        include: [{ model: Product, attributes: ['slug'] }] });
      res.locals.favoriteSlugs = likes.map(row => row.Product.slug);
      res.set('Cache-Control', 'private, no-store');
    }
    if (req.method === 'GET' && !req.query.ozet) {
      res.locals.notice = req.session.notice;
      delete req.session.notice;
    }
    await require('../controller/promo').state(req, res);
    res.locals.prizes = require('../controller/promo').prizes;
    res.locals.isAuth = !!user;
    res.locals.isAdmin = !!user && user.role === 'admin';
    res.locals.fullname = user ? user.name : null;
    res.locals.userSlug = user ? user.slug : null;
    res.locals.cartCount = (req.cart || req.session.cart || []).reduce((sum, item) => sum + item.quantity, 0);
    // Üst menüdeki kayan yazı (ticker) şeridi için gerçek duyuru başlıkları.
    res.locals.tickerItems = (await Announcement.findAll({ limit: 5, order: [['createdAt', 'DESC']], attributes: ['title'] })).map((a) => a.title);
    next();
  } catch (err) {
    next(err);
  }
};
