const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Sipariş anındaki fiyatı burada da saklıyoruz (priceAtOrder): ürünün fiyatı ileride
// değişirse geçmiş siparişlerin toplamı bozulmasın.
const OrderItem = db.define('OrderItem', {
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  priceAtOrder: { type: DataTypes.FLOAT, allowNull: false },
}, { timestamps: true });

module.exports = OrderItem;
