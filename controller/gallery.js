const { imageType } = require('../helpers/upload');
const { GalleryImage, Product } = require('../models');

// Listeye fotoğraf verilerini taşımadan yalnızca kart bilgilerini al.
const listImages = () => GalleryImage.findAll({
  attributes: ['id', 'title', 'album'], order: [['createdAt', 'DESC']],
});

exports.list = async (req, res, next) => {
  try {
    const images = await listImages();
    const albums = [...new Set(images.map((i) => i.album))];
    const activeAlbum = req.query.album || null;
    const filtered = activeAlbum ? images.filter((i) => i.album === activeAlbum) : images;
    res.render('gallery', { images: filtered, albums, activeAlbum });
  } catch (err) {
    next(err);
  }
};

exports.adminList = async (req, res, next) => {
  try {
    const images = await listImages();
    const products = await Product.findAll({ attributes: ['id','title'], order: [['title','ASC']] });
    res.render('admin/gallery', { images, products });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, album } = req.body;
    const image = req.file?.buffer;
    if (!imageType(image)) return res.status(400).send('JPEG, PNG, GIF veya WebP görseli seçin.');
    const productId = req.body.productId || null;
    if (productId && (!Number.isSafeInteger(Number(productId)) || !await Product.findByPk(productId))) return res.sendStatus(400);
    await GalleryImage.create({ title, album, image, productId });
    if (req.session) req.session.notice = 'Fotoğraf galeriye eklendi.';
    res.redirect('/admin/galeri');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await GalleryImage.destroy({ where: { id: req.params.id } });
    if (!deleted) return next();
    res.redirect('/admin/galeri');
  } catch (err) {
    next(err);
  }
};
