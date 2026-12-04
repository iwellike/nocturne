const express = require('express');
const router = express.Router();
const announcement = require('../controller/announcement');
const isAdmin = require('../middleware/isAdmin');
const makeUploader = require('../helpers/upload');
const { csrfProtection } = require('../middleware/csrf');

const upload = makeUploader('announcements');

router.get('/duyurular', announcement.list);
router.get('/duyuru/:slug', announcement.detail); // Madde 8: slug ile erişim

router.get('/admin/duyurular', isAdmin, announcement.adminList);
router.get('/admin/duyurular/yeni', isAdmin, announcement.newForm);
router.post('/admin/duyurular/yeni', isAdmin, upload.single('image'), csrfProtection, announcement.create);
router.get('/admin/duyurular/:id/duzenle', isAdmin, announcement.editForm);
router.post('/admin/duyurular/:id/duzenle', isAdmin, upload.single('image'), csrfProtection, announcement.update);
router.post('/admin/duyurular/:id/sil', isAdmin, csrfProtection, announcement.remove);

module.exports = router;
