// Madde 6 (Admin Panel ve Kullanıcı Yetkilendirmesi): 3 seviye yetki var:
// misafir (hiç session'ı yok, DB'de satırı yok), onaylı olmayan üye (role:'member',
// approved:false - menüsü kısıtlı), onaylı üye (approved:true - "Siparişlerim" vb.
// ekstra menüler açılır) ve admin (role:'admin', her şeyi görür).
// Roller için ayrı bir tablo yapmak yerine tek bir "role" alanıyla tutuyoruz
// (ders örneklerindeki usercategory tablosuna göre daha az dosya, aynı sonucu verir).
const { DataTypes } = require('sequelize');
const db = require('../data/db');

const User = db.define('user', {
  name: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): herkese açık profil sayfası için (/kullanici/:slug)
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false }, // bcrypt hash tutulur, düz metin asla
  role: { type: DataTypes.ENUM('member', 'admin'), defaultValue: 'member' },
  // Yeni üyeler admin onaylayana kadar false kalır (dersteki "admin onayından geçmeden
  // yayınlanmaz" kuralının - duyuru/SSS'de kullanılan - üye hesabına uygulanmış hali).
  approved: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

module.exports = User;
