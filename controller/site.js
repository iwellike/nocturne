// Madde 1: Site Map. İki ayrı amaç için iki format sunuyoruz:
// - /site-haritasi: insan okuyacağı için bölümlere ayrılmış, isimli bir link listesi
// - /sitemap.xml: arama motorları (Google vb.) bu standart formatı tarar, SEO'ya yardımcı olur
const { Product, Category, Announcement } = require('../models');

async function collectSections(req) {
  const [products, categories, announcements] = await Promise.all([
    Product.findAll({ attributes: ['title', 'slug'] }),
    Category.findAll({ attributes: ['name', 'slug'] }),
    Announcement.findAll({ attributes: ['title', 'slug'] }),
  ]);

  return [
    {
      title: 'Sayfalar',
      items: [
        { label: 'Anasayfa', path: '/' },
        { label: 'Ürünler', path: '/urunler' },
        { label: 'Duyurular', path: '/duyurular' },
        { label: 'Galeri', path: '/galeri' },
        { label: 'S.S.S.', path: '/sss' },
        { label: 'Giriş', path: '/giris' },
        { label: 'Üye Ol', path: '/kayit' },
      ],
    },
    { title: 'Ürünler', items: products.map((p) => ({ label: p.title, path: `/urun/${p.slug}` })) },
    // Kategori sayfası ayrı bir route değil, ürün listesinde slug'lı bir filtre (Madde 8)
    { title: 'Kategoriler', items: categories.map((c) => ({ label: c.name, path: `/urunler?kategori=${c.slug}` })) },
    { title: 'Duyurular', items: announcements.map((a) => ({ label: a.title, path: `/duyuru/${a.slug}` })) },
  ];
}

exports.siteMapPage = async (req, res, next) => {
  try {
    const sections = await collectSections(req);
    res.render('sitemap', { sections });
  } catch (err) {
    next(err);
  }
};

exports.siteMapXml = async (req, res, next) => {
  try {
    const base = `${req.protocol}://${req.get('host')}`;
    const sections = await collectSections(req);
    const urls = sections.flatMap((s) => s.items.map((i) => `${base}${i.path}`));
    res.type('application/xml');
    res.render('sitemap-xml', { urls }, (err, xml) => {
      if (err) return next(err);
      res.send(xml);
    });
  } catch (err) {
    next(err);
  }
};
