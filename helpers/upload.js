// Hocanın ek kuralı: "Resimler veritabanına konmaz, dosya bir klasörde durur, veritabanında
// sadece adresi tutulur." Multer, yüklenen dosyayı doğrudan public/uploads/<tür> altına
// diske yazıyor; controller tarafında sadece disk üzerindeki yolu (ör. /uploads/products/x.jpg)
// veritabanına kaydediyoruz.
const multer = require('multer');
const path = require('path');

function makeUploader(folder) {
  const storage = multer.diskStorage({
    destination: path.join(__dirname, '..', 'public', 'uploads', folder),
    filename: (req, file, cb) => {
      // Dosya adı çakışmasın diye zaman damgası ekliyoruz; orijinal uzantıyı koruyoruz.
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB - form üzerinden kazara çok büyük dosya yüklenmesin
    fileFilter: (req, file, cb) => {
      const ok = /jpeg|jpg|png|gif|svg|webp/.test(path.extname(file.originalname).toLowerCase());
      cb(ok ? null : new Error('Sadece resim dosyası yüklenebilir'), ok);
    },
  });
}

module.exports = makeUploader;
