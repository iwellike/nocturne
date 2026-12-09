const { DataTypes } = require('sequelize');
const db = require('../data/db');

const Category = db.define('category', {
  name: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): kategori linkleri de id değil slug ile çalışsın (/kategori/vinil-plak)
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
}, { timestamps: true });

module.exports = Category;
