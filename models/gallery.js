const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Madde 5: Resim Galerisi - albüm alanıyla basit bir filtreleme yapılabiliyor,
// ayrı bir Album tablosu açmaya gerek yok (sabit birkaç albüm adı yeterli).
const GalleryImage = db.define('galleryImage', {
  title: { type: DataTypes.STRING, allowNull: false },
  album: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Genel' },
  image: { type: DataTypes.STRING, allowNull: false }, // sadece dosya adresi
}, { timestamps: true });

module.exports = GalleryImage;
