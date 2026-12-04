const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING, allowNull: false },
  // Madde 8 (Slugify): kategori linkleri de id değil slug ile çalışsın (/kategori/vinil-plak)
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
});

module.exports = Category;
