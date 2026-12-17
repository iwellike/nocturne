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
const WheelVisit = sequelize.define('WheelVisit', {
  spin: { type: DataTypes.STRING, primaryKey: true },
}, { timestamps: false });
const WheelCode = sequelize.define('WheelCode', {
  percent: { type: DataTypes.INTEGER, primaryKey: true },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
}, { timestamps: false });
const Coupon = sequelize.define('Coupon', {
  // Eski kurulumlarda code sütunu her kazanımın benzersiz kimliğidir.
  id: { field: 'code', type: DataTypes.STRING, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  spin: { type: DataTypes.STRING, allowNull: false, unique: true },
  percent: { type: DataTypes.INTEGER, allowNull: false },
});
Coupon.belongsTo(WheelCode, { foreignKey: 'percent' });
Coupon.belongsTo(Order, { foreignKey: 'orderId' });
const CartItem = sequelize.define('CartItem', {
  quantity: { type: DataTypes.INTEGER, allowNull: false },
}, { indexes: [{ unique: true, fields: ['userId', 'productId'] }] });
const Favorite = sequelize.define('Favorite', {}, {
  indexes: [{ unique: true, fields: ['userId', 'productId'] }],
});
for (const model of [CartItem, Favorite]) {
  model.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
  model.belongsTo(Product, { foreignKey: { name: 'productId', allowNull: false }, onDelete: 'CASCADE' });
}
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
  WheelVisit,
  WheelCode,
  Coupon,
  CartItem,
  Favorite,
  User,
  Category,
  Product,
  Order,
  OrderItem,
  Announcement,
  GalleryImage,
  Faq,
  SiteStat,
  DailyStat: require("./dailyStat"),
  SiteAsset,
  Review,
};
