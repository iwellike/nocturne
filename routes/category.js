const express = require('express');
const router = express.Router();
const category = require('../controller/category');
const isAdmin = require('../middleware/isAdmin');

router.get('/admin/kategoriler', isAdmin, category.adminList);
router.post('/admin/kategoriler/yeni', isAdmin, category.create);
router.post('/admin/kategoriler/:id/sil', isAdmin, category.remove);

module.exports = router;
