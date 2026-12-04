const { Product, Announcement } = require('../models');

// Ana sayfa: vitrin niteliğinde - en yeni 6 ürün ve en yeni 3 duyuru gösterilir,
// tüm listeyi görmek isteyen /urunler veya /duyurular sayfasına gider.
exports.home = async (req, res, next) => {
  try {
    const featuredProducts = await Product.findAll({ limit: 6, order: [['createdAt', 'DESC']] });
    const latestAnnouncements = await Announcement.findAll({ limit: 3, order: [['createdAt', 'DESC']] });
    res.render('home', { featuredProducts, latestAnnouncements });
  } catch (err) {
    next(err);
  }
};
