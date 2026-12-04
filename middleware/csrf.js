// Madde 7 (CSRF koruması): csurf, her oturuma özel bir token üretir. Formlar bu token'ı
// hidden input (_csrf) olarak gönderir; sunucu POST'ta bu token'ı doğrular. Doğrulanamazsa
// isteği reddeder - böylece başka bir sitedeki kötü niyetli bir form bu siteye sahte
// POST gönderemez (saldırgan token'ı önceden bilemez).
//
// Her controller'da "res.locals.csrfToken = req.csrfToken()" tekrarlamak yerine
// tek bir middleware'de yapıp tüm view'lara otomatik aktarıyoruz.
const csurf = require('csurf');

const csrfProtection = csurf();

// Multer resim yükleme formlarında (enctype multipart/form-data) gövde ancak multer
// çalıştıktan SONRA ayrıştırılır. csrf kontrolü bu yüzden o route'larda multer'dan
// SONRA, route dosyasının kendi içinde ayrıca uygulanıyor (bkz. routes/product.js vb.).
// Burada global olarak sadece multipart OLMAYAN istekleri kontrol ediyoruz, aksi halde
// multer henüz çalışmadan gövdeyi okumaya çalışıp her resim yükleme formunu reddederdi.
function csrfUnlessMultipart(req, res, next) {
  if (req.is('multipart/form-data')) return next();
  return csrfProtection(req, res, next);
}

function exposeCsrfToken(req, res, next) {
  // Multipart (resim yükleme) isteklerinde req.csrfToken yok; yine de view'lar
  // (ör. hata sayfasındaki çıkış formu) bu değişkeni "tanımsız" diye patlamadan
  // okuyabilsin diye her zaman bir değer (en azından null) atıyoruz.
  res.locals.csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : null;
  next();
}

module.exports = { csrfProtection, csrfUnlessMultipart, exposeCsrfToken };
