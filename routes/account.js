const express = require('express');
const router = express.Router();
const account = require('../controller/account');
const isApproved = require('../middleware/isApproved');

router.get('/siparislerim', isApproved, account.myOrders);
router.get('/kullanici/:slug', account.publicProfile); // herkese açık, giriş gerekmiyor

router.get('/yorumlarim', isApproved, account.myReviews);
module.exports = router;
