const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Sepet/checkout adımını somut göstermek için basit bir sipariş kaydı.
// Gerçek ödeme entegrasyonu (iyzico vb.) dönem projesi kapsamının dışında, sadece
// "siparişi tamamla" akışının ve admin sipariş listesinin çalıştığını göstermek yeterli.
const Order = db.define('Order', {
  address: DataTypes.TEXT,
  phone: DataTypes.STRING,
  total: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('alindi', 'hazirlaniyor', 'kargoda', 'teslim-edildi'), defaultValue: 'alindi' },
}, { timestamps: true });

Order.stages = { alindi:'Alındı', hazirlaniyor:'Hazırlanıyor', kargoda:'Kargoda', 'teslim-edildi':'Teslim edildi' };
Object.defineProperty(Order.prototype, 'number', { get() {
  return 'NOC-' + this.createdAt.getFullYear() + '-' + String(this.id).padStart(4,'0');
} });

module.exports = Order;
