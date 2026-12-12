const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { Product, Category, User, Review } = require('../models');
const { uniqueSlug } = require('../helpers/slug');

// --- Ziyaretçi/üye tarafı ---

// Killstar/Disturbia referansındaki "Sort by" araç çubuğu
const SORT_OPTIONS = {
  yeni: { label: 'En Yeni', order: [['createdAt', 'DESC']] },
  'fiyat-artan': { label: 'Fiyat: Düşükten Yükseğe', order: [['price', 'ASC']] },
  'fiyat-azalan': { label: 'Fiyat: Yüksekten Düşüğe', order: [['price', 'DESC']] },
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
    const sort = SORT_OPTIONS[req.query.sirala] ? req.query.sirala : 'yeni';
    const products = await Product.findAll({ where, order: SORT_OPTIONS[sort].order });
    res.render('products/list', { products, categories, activeCategory, sort, sortOptions: SORT_OPTIONS });
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    // Ürünü id değil slug ile arıyoruz (/urun/sac-orgulu-kazak gibi) - SEO dostu adres gereği.
    const product = await Product.findOne({ where: { slug: req.params.slug }, include: Category });
    if (!product) return next();
    const similar = await Product.findAll({
      where: { categoryId: product.categoryId, id: { [Op.ne]: product.id } }, limit: 4,
    });
    const reviews = await Review.findAll({
      where: { productId: product.id }, include: { model: User, attributes: ['name'] },
      order: [['updatedAt', 'DESC']],
    });
    const mine = reviews.find(r => r.userId === req.session.user?.id);
    res.render('products/detail', { product, similar, reviews, mine });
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
    const slug = await uniqueSlug(Product, title);
    // multer dosyayı diske yazdı (helpers/upload.js), burada sadece yolunu alıyoruz -
    // veritabanına resmin kendisi değil, bu string adres gidiyor.
    const image = `/uploads/products/${req.file.filename}`;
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
    product.title = title;
    product.description = description;
    product.price = price;
    product.stock = stock;
    product.categoryId = categoryId;
    if (title !== product.title) product.slug = await uniqueSlug(Product, title, product.id);
    if (req.file) {
      product.image = `/uploads/products/${req.file.filename}`;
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
    const filePath = path.join(__dirname, '..', 'public', product.image);
    fs.unlink(filePath, () => {}); // dosya zaten yoksa hata görmezden gelinir, kritik değil
    await product.destroy();
    res.redirect('/admin/urunler');
  } catch (err) {
    next(err);
  }
};
