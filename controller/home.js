const { Op } = require('sequelize');
const { Product, Category, Announcement } = require('../models');

// Ana sayfa: vitrin niteliğinde - en yeni 6 ürün ve en yeni 3 duyuru gösterilir,
// tüm listeyi görmek isteyen /urunler veya /duyurular sayfasına gider.
exports.home = async (req, res, next) => {
  try {
    const available = await Product.scope('rated').findAll({
      where: { stock: { [Op.gt]: 0 } }, order: [['id', 'ASC']],
    });
    // Türkiye saatiyle gece yarısında seçkiyi döndür.
    const day = Math.floor((Date.now() + 3 * 3600000) / 86400000);
    const featuredProducts = available.slice(0, 6).map((_, i) => available[(day + i) % available.length]);
    const latestAnnouncements = await Announcement.findAll({ limit: 3, order: [['createdAt', 'DESC']] });

    // Killstar/Disturbia referansındaki "Shop by Category" görsel kutucukları:
    // her kategorinin kendi görseli yok, o yüzden içindeki ilk ürünün görseli temsilen kullanılıyor.
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    const categoryTiles = await Promise.all(
      categories.map(async (c) => {
        const sample = await Product.findOne({ where: { categoryId: c.id } });
        return { name: c.name, slug: c.slug, image: sample ? sample.photo : null };
      })
    );

    // Killstar/Disturbia referansındaki tam genişlik banner/slider: gerçek verilerle
    // (uydurma kampanya değil) 3 kayan panel - marka tanıtımı, son duyuru, öne çıkan kategori.
    const heroSlides = [
      {
        brand: true,
        overline: 'Karanlık Koleksiyon · Sınırlı Üretim',
        title: 'NOCTURNE',
        sub: 'Karanlığın İçindeki Sanat',
        cta: 'Koleksiyonu Gör',
        href: '/urunler',
        image: '/tema/cathedral',
      },
    ];
    if (latestAnnouncements[0]) {
      heroSlides.push({
        overline: 'Son Duyuru',
        title: latestAnnouncements[0].title,
        sub: 'Detaylar için duyuruyu okuyun',
        cta: 'Duyuruyu Oku',
        href: `/duyuru/${latestAnnouncements[0].slug}`,

      });
    }
    if (categoryTiles[0]) {
      heroSlides.push({
        overline: 'Kategori',
        title: categoryTiles[0].name,
        sub: 'Bu kategorideki ürünlere göz atın',
        cta: 'Kategoriye Git',
        href: `/urunler?kategori=${categoryTiles[0].slug}`,
        image: categoryTiles[0].image,
      });
    }

    // TemplateMo Parallax Starter referansındaki "stats-row" bölümü - gerçek site
    // sayılarıyla (ürün/kategori sayısı), uydurma "150+ proje" gibi bir şey değil.
    const [productCount, categoryCount] = await Promise.all([Product.count(), Category.count()]);

    const aboutImages = [
      { image: '/tema/engraving', title: 'Gravür masası' },
      { image: '/tema/studio', title: 'Ressamın köşesi' },
    ];

    res.render('home', { featuredProducts, latestAnnouncements, categoryTiles, heroSlides, productCount, categoryCount, aboutImages });
  } catch (err) {
    next(err);
  }
};
