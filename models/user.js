const { DataTypes } = require('sequelize');
const db = require('../data/db');

const User = db.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): herkese açık profil sayfası için (/kullanici/:slug)
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false }, // bcrypt hash tutulur, düz metin asla
  role: { type: DataTypes.ENUM('member', 'admin'), defaultValue: 'member' },
  suspended: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { timestamps: true });

module.exports = User;
