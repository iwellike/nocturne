const express = require('express');
const path = require('path');

const sequelize = require('./data/db');
const seed = require('./models/dummy-data');
const { configSession, sessionStore } = require('./middleware/config_Session');
const { csrfProtection, exposeCsrfToken } = require('./middleware/csrf');
const locals = require('./middleware/locals');
const { visitorCounter, onlineTracker } = require('./middleware/counters');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const images = require('./controller/images');
app.get('/galeri/:id/foto', images.gallery);
app.get('/urun/:id/foto', images.product);
app.get('/urun/:id/detay', images.detail);
app.get('/duyuru/:id/foto', images.announcement);
app.get('/tema/:id', images.theme);

// express-session + connect-session-sequelize: oturumlar veritabanında tutuluyor
// (hoca kuralı), uygulama yeniden başlasa da kullanıcılar login state'ini korur.
app.use(configSession);

// Madde 7 (CSRF) ve ortak view değişkenleri (isAuth/isAdmin/sepet sayacı) her route'tan
// önce tek yerden kuruluyor; Madde 2/3 (ziyaretçi+online sayaç) de aynı şekilde global.
app.use(require('./helpers/upload').parseUpload, csrfProtection, exposeCsrfToken);
app.use(locals);
app.use(visitorCounter, onlineTracker);

app.use(require('./routes/index'));
app.use(require('./routes/auth'));
app.use(require('./routes/account'));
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
    return res.status(403).send('Form doğrulanamadı. Sayfayı yenileyip tekrar deneyin.');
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
  // Eski hesaplar onay durumundan bağımsız olarak aktif başlar.
  const schema = sequelize.getQueryInterface();
  const { User } = require('./models');
  if (!(await schema.describeTable(User.tableName)).suspended) {
    await schema.addColumn(User.tableName, 'suspended', User.rawAttributes.suspended);
  }
  const { Order, GalleryImage } = require('./models');
  for (const [model, fields] of [[Order, ['address','phone']], [GalleryImage, ['productId']]]) {
    const columns = await schema.describeTable(model.tableName);
    for (const field of fields) {
      if (!columns[field]) await schema.addColumn(model.tableName, field, model.rawAttributes[field]);
    }
  }
  await sessionStore.sync();
  await seed();
  app.listen(PORT, () => console.log(`Nocturne http://localhost:${PORT} adresinde çalışıyor`));
}

start();
