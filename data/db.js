// data/db.js - Veritabanı bağlantısı (dersteki data/db.js ile aynı kalıp)
// Derste: new Sequelize("veritabani", "root", "sifre", { host: "localhost", dialect: "mysql" })
// Burada MySQL yerine SQLite kullanıyoruz: kurulum derdi (MySQL servisi vs.) olmadan
// direkt çalışır, veritabanı tek bir dosyadır (database.sqlite). Geri kalan Sequelize
// kodu derstekiyle aynı.
const { Sequelize } = require('sequelize');
const path = require('path');

const demo = require('../demo');
const db = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', demo ? 'database.sqlite' : 'app.sqlite'),
  logging: false, // konsolu her SQL sorgusuyla kirletmesin
  define: { freezeTableName: true }, // tablo adı model adıyla aynı olsun (çoğul yapma)
});

async function connect() {
  try {
    await db.authenticate();
    console.log('Veri tabanına bağlandı');
  } catch (error) {
    console.error('Veri tabanına bağlanılamadı:', error);
  }
}
connect();

module.exports = db;
