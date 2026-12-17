const { DataTypes } = require('sequelize');
const db = require('../data/db');

module.exports = db.define('DailyStat', {
  day: { type: DataTypes.DATEONLY, primaryKey: true },
  visitors: { type: DataTypes.INTEGER, allowNull: false },
  views: { type: DataTypes.INTEGER, allowNull: false },
}, { timestamps: false, freezeTableName: true });
