const express = require('express');
const router = express.Router();
const admin = require('../controller/admin');
const isAdmin = require('../middleware/isAdmin');

router.get('/admin', isAdmin, admin.dashboard);
router.get('/admin/siparisler', isAdmin, admin.orders);
router.get('/admin/uyeler', isAdmin, admin.listUsers);
router.post('/admin/uyeler/:id/onayla', isAdmin, admin.approveUser);

module.exports = router;
