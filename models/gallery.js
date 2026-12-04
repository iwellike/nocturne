const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Madde 5: Resim Galerisi - albüm alanıyla basit bir filtreleme yapılabiliyor,
// ayrı bir Album tablosu açmaya gerek yok (sabit birkaç albüm adı yeterli).
const GalleryImage = sequelize.define('GalleryImage', {
  title: { type: DataTypes.STRING, allowNull: false },
  album: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Genel' },
  image: { type: DataTypes.STRING, allowNull: false }, // sadece dosya adresi
});

module.exports = GalleryImage;
