const express = require('express');
const router = express.Router();
const cart = require('../controller/cart');
const isAuth = require('../middleware/isAuth');

const promo = require('../controller/promo');
router.post('/cark/gosterim', promo.visit);
router.post('/cark', promo.spin);
router.post('/sepet/kupon', promo.apply);
router.get('/sepet', cart.view);
router.post('/sepet/ekle/:id', cart.add);
router.post('/sepet/sil/:id', cart.remove); // Hocanın kuralı: silme POST ile
router.post('/sepet/adet/:id', cart.change);
router.post('/sepet/sandik', cart.surprise);
router.post('/sepet/tamamla', isAuth, cart.checkout); // sipariş kullanıcıya bağlandığı için üyelik şart

module.exports = router;
