const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Sipariş anındaki fiyatı burada da saklıyoruz (priceAtOrder): ürünün fiyatı ileride
// değişirse geçmiş siparişlerin toplamı bozulmasın.
const OrderItem = sequelize.define('OrderItem', {
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  priceAtOrder: { type: DataTypes.FLOAT, allowNull: false },
});

module.exports = OrderItem;
