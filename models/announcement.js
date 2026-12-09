const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Madde 4: Duyuru-Haber Modülü - admin ekler/düzenler/siler, ziyaretçi sadece okur.
const Announcement = db.define('announcement', {
  title: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, allowNull: false, unique: true }, // Madde 8: /duyuru/:slug
  body: { type: DataTypes.TEXT, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: true }, // her duyurunun görseli olmak zorunda değil
}, { timestamps: true });

module.exports = Announcement;
