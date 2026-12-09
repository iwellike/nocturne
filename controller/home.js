const { Product, Category, Announcement } = require('../models');

// Ana sayfa: vitrin niteliğinde - en yeni 6 ürün ve en yeni 3 duyuru gösterilir,
// tüm listeyi görmek isteyen /urunler veya /duyurular sayfasına gider.
exports.home = async (req, res, next) => {
  try {
    const featuredProducts = await Product.findAll({ limit: 6, order: [['createdAt', 'DESC']] });
    const latestAnnouncements = await Announcement.findAll({ limit: 3, order: [['createdAt', 'DESC']] });

    // Killstar/Disturbia referansındaki "Shop by Category" görsel kutucukları:
    // her kategorinin kendi görseli yok, o yüzden içindeki ilk ürünün görseli temsilen kullanılıyor.
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    const categoryTiles = await Promise.all(
      categories.map(async (c) => {
        const sample = await Product.findOne({ where: { categoryId: c.id } });
        return { name: c.name, slug: c.slug, image: sample ? sample.image : null };
      })
    );

    res.render('home', { featuredProducts, latestAnnouncements, categoryTiles });
  } catch (err) {
    next(err);
  }
};
