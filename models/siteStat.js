const { DataTypes } = require('sequelize');
const db = require('../data/db');

// Madde 2: Ziyaretçi Sayacı - tek satırlık bir sayaç tutuyoruz, her yeni oturumda 1 artırılır.
// (Online kullanıcı sayısı için ayrı bir tablo AÇMIYORUZ: o anlık bir bilgi olduğundan
// helpers/online.js içinde hafızada (in-memory) tutuluyor, veritabanına yazmaya gerek yok.)
const SiteStat = db.define('siteStat', {
  totalVisits: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { timestamps: true });

module.exports = SiteStat;
