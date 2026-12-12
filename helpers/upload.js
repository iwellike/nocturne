const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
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

function saveUpload(folder, required = false) {
  const dir = path.join(__dirname, '..', 'public', 'uploads', folder);
  fs.mkdirSync(dir, { recursive: true });
  return (req, res, next) => {
    if (!req.file) return required ? res.status(400).send('Görsel seçin.') : next();
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!/^\.(jpe?g|png|gif|webp|svg)$/.test(ext)) return res.status(400).send('Geçersiz görsel türü.');
    req.file.filename = randomUUID() + ext;
    fs.writeFile(path.join(dir, req.file.filename), req.file.buffer, { flag: 'wx' }, next);
  };
}

function removeUpload(url) {
  if (!/^\/uploads\/(products|announcements|gallery)\/[\w.-]+$/.test(url)) return;
  fs.unlink(path.join(__dirname, '..', 'public', url), err => {
    if (err && err.code !== 'ENOENT') console.error(err);
  });
}

module.exports = { parseUpload, saveUpload, removeUpload };
