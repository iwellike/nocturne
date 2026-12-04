const express = require('express');
const router = express.Router();
const faq = require('../controller/faq');
const isAdmin = require('../middleware/isAdmin');

router.get('/sss', faq.list);
router.post('/sss', faq.ask); // misafir de soru sorabilir, isAuth gerekmiyor

router.get('/admin/sss', isAdmin, faq.adminList);
router.post('/admin/sss/:id/cevapla', isAdmin, faq.answer);
router.post('/admin/sss/:id/sil', isAdmin, faq.remove);

module.exports = router;
