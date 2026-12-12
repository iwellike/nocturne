const { Order, OrderItem, Product, User, Review } = require('../models');

// Madde 6: onaylı üyeye açılan ekstra menü - kendi sipariş geçmişi.
exports.myOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.session.user.id },
      include: [{ model: OrderItem, include: [Product] }],
      order: [['createdAt', 'DESC']],
    });
    res.render('account/orders', { orders });
  } catch (err) {
    next(err);
  }
};

// Madde 8 (Slugify): herkese açık, sade üye profili (/kullanici/:slug).
exports.publicProfile = async (req, res, next) => {
  try {
    const profileUser = await User.findOne({ where: { slug: req.params.slug } });
    if (!profileUser) return res.status(404).render('404');
    res.render('account/profile', { profileUser });
  } catch (err) {
    next(err);
  }
};

exports.myReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { userId: req.session.user.id },
      include: [{ model: Product, attributes: ['slug', 'title'], required: true }],
      order: [['updatedAt', 'DESC']],
    });
    res.render('account/reviews', { reviews });
  } catch (err) {
    next(err);
  }
};
