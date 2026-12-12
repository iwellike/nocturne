const express = require('express');
const router = express.Router();
const product = require('../controller/product');
const isAdmin = require('../middleware/isAdmin');
const { saveUpload } = require('../helpers/upload');



// --- Ziyaretçi/üye tarafı ---
router.post('/urun/:slug/yorum', require('../middleware/isAuth'), product.review);
router.get('/urunler', product.list);
router.get('/urun/:slug', product.detail); // Madde 8: slug ile erişim

// --- Admin tarafı (CRUD), hepsi isAdmin ile korunuyor ---
router.get('/admin/urunler', isAdmin, product.adminList);
router.get('/admin/urunler/yeni', isAdmin, product.newForm);
router.post('/admin/urunler/yeni', isAdmin, saveUpload('products', true), product.create);
router.get('/admin/urunler/:id/duzenle', isAdmin, product.editForm);
router.post('/admin/urunler/:id/duzenle', isAdmin, saveUpload('products'), product.update);
router.post('/admin/urunler/:id/sil', isAdmin, product.remove); // Hocanın kuralı: silme POST ile

module.exports = router;
