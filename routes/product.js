const express = require('express');
const router = express.Router();
const product = require('../controller/product');
const isAdmin = require('../middleware/isAdmin');
const makeUploader = require('../helpers/upload');
const { csrfProtection } = require('../middleware/csrf');

const upload = makeUploader('products');

// --- Ziyaretçi/üye tarafı ---
router.post('/urun/:slug/yorum', require('../middleware/isAuth'), product.review);
router.get('/urunler', product.list);
router.get('/urun/:slug', product.detail); // Madde 8: slug ile erişim

// --- Admin tarafı (CRUD), hepsi isAdmin ile korunuyor ---
router.get('/admin/urunler', isAdmin, product.adminList);
router.get('/admin/urunler/yeni', isAdmin, product.newForm);
// Sıra önemli: multer önce çalışıp multipart gövdeyi ayrıştırmalı, csrfProtection
// ancak ondan sonra req.body._csrf'i okuyabilir (bkz. middleware/csrf.js açıklaması).
router.post('/admin/urunler/yeni', isAdmin, upload.single('image'), csrfProtection, product.create);
router.get('/admin/urunler/:id/duzenle', isAdmin, product.editForm);
router.post('/admin/urunler/:id/duzenle', isAdmin, upload.single('image'), csrfProtection, product.update);
router.post('/admin/urunler/:id/sil', isAdmin, csrfProtection, product.remove); // Hocanın kuralı: silme POST ile

module.exports = router;
