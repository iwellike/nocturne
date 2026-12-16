const multer = require('multer');

const parse = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, fields: 20, files: 1, fieldSize: 65536 },
}).single('image');

function parseUpload(req, res, next) {
  if (!req.is('multipart/form-data')) return next();
  if (req.method !== 'POST' || !req.session.isAuth || req.session.user?.role !== 'admin' ||
      !req.path.startsWith('/admin/')) return res.status(403).send('Yükleme yetkisi gerekiyor.');
  parse(req, res, err => {
    if (err) return res.status(400).send('Geçersiz form veya dosya. Görsel sınırı 5 MB.');
    next();
  });
}

function imageType(data) {
  if (!data || data.length < 12) return null;
  if (data.readUIntBE(0, 3) === 0xffd8ff) return 'image/jpeg';
  if (data.toString('hex', 0, 8) === '89504e470d0a1a0a') return 'image/png';
  if (['GIF87a', 'GIF89a'].includes(data.toString('latin1', 0, 6))) return 'image/gif';
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function validateImage(req, res, next) {
  if (req.file && !imageType(req.file.buffer)) {
    return res.status(400).send('JPEG, PNG, GIF veya WebP görseli seçin.');
  }
  next();
}

module.exports = { parseUpload, validateImage, imageType };
