// middleware/config_Session.js - Oturum ayarları (dersteki middleware/config_Session.js ile aynı mantık)
// Sadece import etmek yeterli değil, index.js'de app.use() ile uygulanmalı.
// Oturumlar veritabanında saklanır (connect-session-sequelize), böylece sunucu
// yeniden başlasa da kullanıcıların girişi düşmez.
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const db = require('../data/db');

const sessionStore = new SequelizeStore({ db });

const configSession = session({
  secret: 'nocturne-myaz470-donem-projesi', // oturum verilerinin şifrelenmesinde kullanılır; sadece ders projesi, gerçek ortamda .env'den gelmeli
  store: sessionStore,
  resave: false, // sadece session değiştiğinde güncelle
  saveUninitialized: false, // her ziyaretçi için session oluşturma
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // istemciden 24 saat sonra silinsin
  },
});

module.exports = { configSession, sessionStore };
