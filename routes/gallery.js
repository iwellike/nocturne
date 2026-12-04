const express = require('express');
const router = express.Router();
const gallery = require('../controller/gallery');
const isAdmin = require('../middleware/isAdmin');
const makeUploader = require('../helpers/upload');
const { csrfProtection } = require('../middleware/csrf');

const upload = makeUploader('gallery');

router.get('/galeri', gallery.list);

router.get('/admin/galeri', isAdmin, gallery.adminList);
router.post('/admin/galeri/yeni', isAdmin, upload.single('image'), csrfProtection, gallery.create);
router.post('/admin/galeri/:id/sil', isAdmin, csrfProtection, gallery.remove);

module.exports = router;
