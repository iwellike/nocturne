const { Category, Product } = require('../models');
const { uniqueSlug } = require('../helpers/slug');

// Kategori yönetimi minimal tutuldu: isim düzenleme ihtiyacı olmadı, sadece
// ekleme/silme yeterli (ürün formundaki kategori seçim listesini doldurmak için).

exports.adminList = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.render('admin/categories', { categories, message: req.session.message || null });
    req.session.message = null;
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name } = req.body;
    const slug = await uniqueSlug(Category, name);
    await Category.create({ name, slug });
    res.redirect('/admin/kategoriler');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    // Kategoriye bağlı ürün varsa silmeyi reddediyoruz; aksi halde o ürünler
    // kategorisiz (categoryId null) kalır ve ürün listesindeki filtre linkleri kırılır.
    const productCount = await Product.count({ where: { categoryId: req.params.id } });
    if (productCount > 0) {
      req.session.message = 'Bu kategoriye ait ürünler var, önce onları silin veya başka kategoriye taşıyın.';
      return res.redirect('/admin/kategoriler');
    }
    await Category.destroy({ where: { id: req.params.id } });
    res.redirect('/admin/kategoriler');
  } catch (err) {
    next(err);
  }
};
