// Madde 1: Site Map. İki ayrı amaç için iki format sunuyoruz:
// - /site-haritasi: insan okuyacağı için sade bir HTML link listesi
// - /sitemap.xml: arama motorları (Google vb.) bu standart formatı tarar, SEO'ya yardımcı olur
const { Product, Category, Announcement } = require('../models');

async function collectUrls(req) {
  const base = `${req.protocol}://${req.get('host')}`;
  const [products, categories, announcements] = await Promise.all([
    Product.findAll({ attributes: ['slug'] }),
    Category.findAll({ attributes: ['slug'] }),
    Announcement.findAll({ attributes: ['slug'] }),
  ]);

  const staticPages = ['/', '/urunler', '/duyurular', '/galeri', '/sss', '/giris', '/kayit'];
  const dynamicPages = [
    ...products.map((p) => `/urun/${p.slug}`),
    ...categories.map((c) => `/kategori/${c.slug}`),
    ...announcements.map((a) => `/duyuru/${a.slug}`),
  ];

  return [...staticPages, ...dynamicPages].map((path) => `${base}${path}`);
}

exports.siteMapPage = async (req, res, next) => {
  try {
    const urls = await collectUrls(req);
    res.render('sitemap', { urls });
  } catch (err) {
    next(err);
  }
};

exports.siteMapXml = async (req, res, next) => {
  try {
    const urls = await collectUrls(req);
    res.type('application/xml');
    res.render('sitemap-xml', { urls }, (err, xml) => {
      if (err) return next(err);
      res.send(xml);
    });
  } catch (err) {
    next(err);
  }
};
