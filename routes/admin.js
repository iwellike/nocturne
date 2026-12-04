const express = require('express');
const router = express.Router();
const admin = require('../controller/admin');
const isAdmin = require('../middleware/isAdmin');

router.get('/admin', isAdmin, admin.dashboard);
router.get('/admin/siparisler', isAdmin, admin.orders);

module.exports = router;
