const express = require('express');
const router = express.Router();
const account = require('../controller/account');
const isApproved = require('../middleware/isApproved');

const isAuth = require('../middleware/isAuth');
router.get('/hesabim', isAuth, account.home);
router.get('/hesabim/ayarlar', isAuth, account.settings);
router.post('/hesabim/ayarlar', isAuth, account.updateSettings);

router.get('/siparislerim', isApproved, account.myOrders);
router.get('/kullanici/:slug', account.publicProfile); // herkese açık, giriş gerekmiyor

router.get('/yorumlarim', isApproved, account.myReviews);
module.exports = router;
