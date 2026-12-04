const { SiteStat, Order, User, Product, OrderItem } = require('../models');
const { getOnlineCount } = require('../middleware/counters');

// Admin panel ana sayfası: Madde 2 ve 3'ün (ziyaretçi sayacı / online kullanıcı)
// somut olarak görüldüğü yer burası - admin girişte sitenin "nabzını" tek ekranda görür.
exports.dashboard = async (req, res, next) => {
  try {
    const stat = await SiteStat.findOne();
    const [orderCount, productCount, memberCount] = await Promise.all([
      Order.count(),
      Product.count(),
      User.count({ where: { role: 'member' } }),
    ]);
    res.render('admin/dashboard', {
      totalVisits: stat ? stat.totalVisits : 0,
      onlineCount: getOnlineCount(),
      orderCount,
      productCount,
      memberCount,
    });
  } catch (err) {
    next(err);
  }
};

exports.orders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      include: [User, { model: OrderItem, include: [Product] }],
      order: [['createdAt', 'DESC']],
    });
    res.render('admin/orders', { orders });
  } catch (err) {
    next(err);
  }
};
