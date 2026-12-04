const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Madde 4: Duyuru-Haber Modülü - admin ekler/düzenler/siler, ziyaretçi sadece okur.
const Announcement = sequelize.define('Announcement', {
  title: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, allowNull: false, unique: true }, // Madde 8: /duyuru/:slug
  body: { type: DataTypes.TEXT, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: true }, // her duyurunun görseli olmak zorunda değil
});

module.exports = Announcement;
