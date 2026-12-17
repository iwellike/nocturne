const express = require('express');
const router = express.Router();
const admin = require('../controller/admin');
const isAdmin = require('../middleware/isAdmin');

router.get('/admin', isAdmin, admin.dashboard);
router.get('/admin/siparisler', isAdmin, admin.orders);
router.post('/admin/siparisler/:id/durum', isAdmin, admin.setStatus);
router.get('/admin/uyeler', isAdmin, admin.listUsers);
router.post('/admin/uyeler/:id/durum', isAdmin, admin.setSuspension);
router.post('/admin/uyeler/:id/onay', isAdmin, admin.setApproval);

module.exports = router;
