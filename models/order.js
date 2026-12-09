const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Sepet/checkout adımını somut göstermek için basit bir sipariş kaydı.
// Gerçek ödeme entegrasyonu (iyzico vb.) dönem projesi kapsamının dışında, sadece
// "siparişi tamamla" akışının ve admin sipariş listesinin çalıştığını göstermek yeterli.
const Order = db.define('order', {
  total: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('alindi', 'hazirlaniyor', 'kargoda', 'teslim-edildi'), defaultValue: 'alindi' },
}, { timestamps: true });

module.exports = Order;
