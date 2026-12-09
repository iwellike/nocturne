const { DataTypes } = require('sequelize');
const db = require('../data/db');

// "Ürün" = karanlık sanat & koleksiyon eşyası (poster, vinil, figür, kitap...)
const Product = db.define('product', {
  title: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): "/urun/sac-orgulu-kazak" örneğindeki gibi SEO dostu adres için
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  // Hocanın ek kuralı: resim veritabanına konmaz, sadece dosya adresi (URL) tutulur.
  image: { type: DataTypes.STRING, allowNull: false },
}, { timestamps: true });

module.exports = Product;
