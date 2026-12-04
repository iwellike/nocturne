// SQLite kullanıyoruz: hoca MySQL/SQLite'ı eşdeğer kabul ediyor ("Sequelize kodu aynı"),
// SQLite dosya tabanlı olduğu için sunumda kurulum derdi (MySQL servisi vs.) olmadan direkt çalışır.
const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false, // konsolu her SQL sorgusuyla kirletmesin, sunumda okunabilirlik için kapalı
});

module.exports = sequelize;
