// Ders notlarındaki index2.js'in eşdeğeri: tüm modelleri topluyor, ilişkileri (associations)
// burada kuruyor ve db.sync() çağrısını tek yerden yapıyor. Her model dosyasının kendi
// başına "require edip ilişki kur" demesi yerine ilişkiler merkezi burada tanımlanınca
// hangi tablonun hangisine bağlı olduğu bir bakışta görülüyor.
const sequelize = require('../data/db');
const User = require('./user');
const Category = require('./category');
const Product = require('./product');
const Order = require('./order');
const OrderItem = require('./orderItem');
const Announcement = require('./announcement');
const GalleryImage = require('./gallery');
const Faq = require('./faq');
const SiteStat = require('./siteStat');

// Kategori 1 - N Ürün: primaryKey/foreignKey elle yazılmıyor, Sequelize
// "categoryId" alanını kendisi otomatik ekliyor (ders örneklerindeki gibi).
const { DataTypes } = require('sequelize');
const SiteAsset = sequelize.define('SiteAsset', {
  slug: { type: DataTypes.STRING, primaryKey: true },
  image: { type: DataTypes.BLOB, allowNull: false },
}, { timestamps: false });
const Review = sequelize.define('Review', {
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  body: { type: DataTypes.STRING(600), allowNull: false },
}, { indexes: [{ unique: true, fields: ['userId', 'productId'] }] });
GalleryImage.belongsTo(Product, { foreignKey: 'productId', onDelete: 'SET NULL' });
Review.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });
Product.hasMany(Review, { foreignKey: 'productId', onDelete: 'CASCADE' });
Product.addScope('rated', { attributes: { exclude: ['image', 'detail'] }, include: [{ model: Review, attributes: ['rating'], separate: true }] });
Review.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' });

Category.hasMany(Product, { foreignKey: 'categoryId' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });

// Kullanıcı 1 - N Sipariş
User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

// Sipariş 1 - N SiparişKalemi, Ürün 1 - N SiparişKalemi (çoka-çok ara tablo gibi davranır)
Order.hasMany(OrderItem, { foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });
Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  Order,
  OrderItem,
  Announcement,
  GalleryImage,
  Faq,
  SiteStat,
  SiteAsset,
  Review,
};
