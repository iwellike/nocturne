const fs = require('fs');
const path = require('path');
const { GalleryImage } = require('../models');

// Madde 5: Resim Galerisi

exports.list = async (req, res, next) => {
  try {
    const images = await GalleryImage.findAll({ order: [['createdAt', 'DESC']] });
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
    const images = await GalleryImage.findAll({ order: [['createdAt', 'DESC']] });
    res.render('admin/gallery', { images });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, album } = req.body;
    const image = `/uploads/gallery/${req.file.filename}`;
    await GalleryImage.create({ title, album, image });
    res.redirect('/admin/galeri');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const image = await GalleryImage.findByPk(req.params.id);
    if (!image) return next();
    fs.unlink(path.join(__dirname, '..', 'public', image.image), () => {});
    await image.destroy();
    res.redirect('/admin/galeri');
  } catch (err) {
    next(err);
  }
};
