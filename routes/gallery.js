const express = require('express');
const router = express.Router();
const gallery = require('../controller/gallery');
const isAdmin = require('../middleware/isAdmin');

router.get('/galeri', gallery.list);

router.get('/admin/galeri', isAdmin, gallery.adminList);
router.post('/admin/galeri/yeni', isAdmin, gallery.create);
router.post('/admin/galeri/:id/sil', isAdmin, gallery.remove);

module.exports = router;
