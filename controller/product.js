const { Op, literal } = require('sequelize');
const { Product, Category, User, Review, GalleryImage, Favorite } = require('../models');
const { uniqueSlug } = require('../helpers/slug');

// --- Ziyaretçi/üye tarafı ---

// Killstar/Disturbia referansındaki "Sort by" araç çubuğu
const SORT_OPTIONS = {
  yeni: { label: 'En Yeni', order: [['createdAt', 'DESC']] },
  'fiyat-artan': { label: 'Fiyat: Düşükten Yükseğe', order: [['price', 'ASC']] },
  'fiyat-azalan': { label: 'Fiyat: Yüksekten Düşüğe', order: [['price', 'DESC']] },
};

const themes = {
  vampir: ['Vampir', 'vampir-kontes','lal-yuzuk','kadife-gerdanlik','yarasa-bros','ejderha-kadehi','gul-bahcesi-fincan-seti'],
  kuzgun: ['Kuzgun', 'kuzgun-ruyasi','kuzgun-kolye','kutuphane-kuzgunu','tuy-kitap-ayraci'],
  ay: ['Ay', 'ay-tutulmasi','hilal-kupe','altin-hilal-kupa','ay-guvesi-bez-canta','takimyildizi-atki','kehanet-gunlugu'],
  mimari: ['Gotik mimari', 'gotik-katedral','tas-muhafiz','katedral-muzik-kutusu','saray-aynasi','siyah-kum-saati'],
};

exports.list = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    const where = {};
    let activeCategory = null;
    if (req.query.kategori) {
      // Madde 8 (Slugify): kategori filtresi de id yerine slug ile geliyor (/urunler?kategori=vinil-ve-muzik)
      activeCategory = categories.find((c) => c.slug === req.query.kategori);
      if (activeCategory) where.categoryId = activeCategory.id;
    }
    const favoritesOnly = req.path === '/favorilerim';
    const theme = Object.hasOwn(themes, req.query.tema) ? req.query.tema : '';
    if (theme) where.slug = themes[theme].slice(1);
    const sort = Object.hasOwn(SORT_OPTIONS, req.query.sirala) ? req.query.sirala : 'yeni';
    const products = await Product.scope('rated').findAll({ where, order: SORT_OPTIONS[sort].order });
    res.render('products/list', { favoritesOnly, themes, theme, products, categories, activeCategory, sort, sortOptions: SORT_OPTIONS });
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    // Ürünü id değil slug ile arıyoruz (/urun/sac-orgulu-kazak gibi) - SEO dostu adres gereği.
    const product = await Product.findOne({ where: { slug: req.params.slug }, include: Category, attributes: { exclude: ['image','detail'], include: [[literal('Product.detail IS NOT NULL'), 'hasDetail']] } });
    if (!product) return next();
    const similar = await Product.scope('rated').findAll({
      where: { categoryId: product.categoryId, id: { [Op.ne]: product.id } }, limit: 4,
    });
    const reviews = await Review.findAll({
      where: { productId: product.id }, include: { model: User, attributes: ['name'] },
      order: [['updatedAt', 'DESC']],
    });
    const mine = reviews.find(r => r.userId === req.session.user?.id);
    const extra = await GalleryImage.findAll({ where: { productId: product.id }, attributes: ['id'] });
    const photos = [product.photo];
    if (product.get('hasDetail')) photos.push('/urun/' + product.id + '/detay');
    photos.push(...extra.map(row => '/galeri/' + row.id + '/foto'));
    res.render('products/detail', { photos, product, similar, reviews, mine });
  } catch (err) {
    next(err);
  }
};

// --- Admin tarafı (CRUD) ---

exports.review = async (req, res, next) => {
  try {
    const { rating, body } = req.body;
    if (typeof rating !== 'string' || !/^[1-5]$/.test(rating) ||
        typeof body !== 'string' || !body.trim() || body.length > 600) {
      return res.status(400).send('1–5 yıldız seçin ve en fazla 600 karakterlik bir yorum yazın.');
    }
    const product = await Product.findOne({ where: { slug: req.params.slug } });
    if (!product) return next();
    await Review.upsert({ productId: product.id, userId: req.session.user.id, rating: Number(rating), body: body.trim() });
    req.session.notice = 'Değerlendirmen kaydedildi.';
    res.redirect('/urun/' + product.slug + '#yorumlar');
  } catch (err) { next(err); }
};

exports.adminList = async (req, res, next) => {
  try {
    const products = await Product.findAll({ include: Category, order: [['createdAt', 'DESC']] });
    res.render('admin/products', { products });
  } catch (err) {
    next(err);
  }
};

exports.newForm = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.render('admin/product-form', { categories, product: null });
  } catch (err) {
    next(err);
  }
};

exports.editForm = async (req, res, next) => {
  try {
    const [product, categories] = await Promise.all([
      Product.findByPk(req.params.id),
      Category.findAll({ order: [['name', 'ASC']] }),
    ]);
    if (!product) return next();
    res.render('admin/product-form', { categories, product });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, description, price, stock, categoryId } = req.body;
    if (!Number.isSafeInteger(Number(stock)) || Number(stock) < 0 || !Number.isFinite(Number(price)) || Number(price) < 0)
      return res.status(400).send('Stok ve fiyat geçerli olmalı.');
    const slug = await uniqueSlug(Product, title);
    if (!req.file) return res.status(400).send('Ürün görseli seçin.');
    const image = req.file.buffer;
    await Product.create({ title, slug, description, price, stock, categoryId, image });
    res.redirect('/admin/urunler');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return next();
    const { title, description, price, stock, categoryId } = req.body;
    if (!Number.isSafeInteger(Number(stock)) || Number(stock) < 0 || !Number.isFinite(Number(price)) || Number(price) < 0)
      return res.status(400).send('Stok ve fiyat geçerli olmalı.');
    if (title !== product.title) product.slug = await uniqueSlug(Product, title, product.id);
    product.title = title;
    product.description = description;
    product.price = price;
    product.stock = stock;
    product.categoryId = categoryId;
    if (req.file) {
      product.image = req.file.buffer;
      product.detail = null;
    }
    await product.save();
    res.redirect('/admin/urunler');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    // Hocanın ek kuralı: veri silme işlemleri GET ile değil POST ile yapılmalı
    // (bu route zaten router.post olarak tanımlı, bkz. routes/product.js).
    const product = await Product.findByPk(req.params.id);
    if (!product) return next();
    await product.destroy();
    res.redirect('/admin/urunler');
  } catch (err) {
    next(err);
  }
};

exports.favorite = async (req, res, next) => {
  try {
    const { slug, liked } = req.body;
    if (typeof slug !== 'string' || typeof liked !== 'boolean') return res.sendStatus(400);
    const product = await Product.findOne({ where: { slug }, attributes: ['id'] });
    if (!product) return res.sendStatus(404);
    const where = { userId: req.session.user.id, productId: product.id };
    if (liked) await Favorite.upsert(where);
    else await Favorite.destroy({ where });
    res.json({ liked });
  } catch (err) { next(err); }
};
