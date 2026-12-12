const { DataTypes } = require('sequelize');
const db = require('../data/db');

// "Ürün" = karanlık sanat & koleksiyon eşyası (poster, vinil, figür, kitap...)
const stories = require('../helpers/stories.json');
const Product = db.define('Product', {
  title: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): "/urun/sac-orgulu-kazak" örneğindeki gibi SEO dostu adres için
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  // Hocanın ek kuralı: resim veritabanına konmaz, sadece dosya adresi (URL) tutulur.
  image: { type: DataTypes.STRING, allowNull: false },
}, { timestamps: true });

Object.defineProperties(Product.prototype, {
  story: { get() {
    return this.image === '/uploads/products/' + this.slug + '.svg' && Object.hasOwn(stories, this.slug)
      ? stories[this.slug] : null;
  } },
  photo: { get() { return this.story ? '/art/' + this.slug + '.jpg' : this.image; } },
});

module.exports = Product;
