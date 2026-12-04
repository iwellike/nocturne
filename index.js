const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const path = require('path');

const sequelize = require('./config/database');
const seed = require('./models/dummy-data');
const { csrfUnlessMultipart, exposeCsrfToken } = require('./middleware/csrf');
const locals = require('./middleware/locals');
const { visitorCounter, onlineTracker } = require('./middleware/counters');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// express-session + connect-session-sequelize: oturumlar veritabanında tutuluyor
// (hoca kuralı), uygulama yeniden başlasa da kullanıcılar login state'ini korur.
const sessionStore = new SequelizeStore({ db: sequelize });
app.use(session({
  secret: 'nocturne-myaz470-donem-projesi', // sadece ders projesi, gerçek bir ortamda .env'den gelmeli
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 },
}));

// Madde 7 (CSRF) ve ortak view değişkenleri (isAuth/isAdmin/sepet sayacı) her route'tan
// önce tek yerden kuruluyor; Madde 2/3 (ziyaretçi+online sayaç) de aynı şekilde global.
app.use(csrfUnlessMultipart, exposeCsrfToken);
app.use(locals);
app.use(visitorCounter, onlineTracker);

app.use(require('./routes/index'));
app.use(require('./routes/auth'));
app.use(require('./routes/cart'));
app.use(require('./routes/product'));
app.use(require('./routes/announcement'));
app.use(require('./routes/gallery'));
app.use(require('./routes/faq'));
app.use(require('./routes/category'));
app.use(require('./routes/admin'));

// 404: tanımlı hiçbir route eşleşmediyse buraya düşer
app.use((req, res) => {
  res.status(404).render('404');
});

// Tüm route'lardaki try/catch bloklarının next(err) ile gönderdiği hatalar buraya düşer.
// CSRF token geçersizse (EBADCSRFTOKEN) kullanıcıya anlaşılır bir mesaj gösteriyoruz,
// diğer her şey için genel bir hata sayfası.
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('error', { message: 'Oturumunuz zaman aşımına uğradı, sayfayı yenileyip tekrar deneyin.' });
  }
  console.error(err);
  res.status(500).render('error', { message: 'Beklenmeyen bir hata oluştu.' });
});

const PORT = process.env.PORT || 3000;

async function start() {
  // sync({ alter: true }) yerine düz sync() kullanıyoruz: alter, geliştirme sırasında
  // şema her değiştiğinde veriyi bozabiliyor; bu ölçekte tabloyu silip yeniden
  // oluşturmak (sync) yeterli ve daha öngörülebilir.
  await sequelize.sync();
  await sessionStore.sync();
  await seed();
  app.listen(PORT, () => console.log(`Nocturne http://localhost:${PORT} adresinde çalışıyor`));
}

start();
