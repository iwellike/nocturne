// Madde 6 (Admin Panel ve Kullanıcı Yetkilendirmesi): rolleri ayrı bir tablo yapmak yerine
// User üzerinde tek bir "role" alanıyla tutuyoruz (misafir için zaten hiç satır yok,
// sadece 'member' ve 'admin' ayrımı yeterli) - ders örneklerindeki usercategory tablosuna
// göre daha az dosya, aynı sonucu veriyor.
const { DataTypes } = require('sequelize');
const db = require('../data/db');

const User = db.define('user', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false }, // bcrypt hash tutulur, düz metin asla
  role: { type: DataTypes.ENUM('member', 'admin'), defaultValue: 'member' },
}, { timestamps: true });

module.exports = User;
