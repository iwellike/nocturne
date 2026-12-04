const express = require('express');
const router = express.Router();
const auth = require('../controller/auth');

router.get('/giris', auth.getLogin);
router.post('/giris', auth.postLogin);
router.get('/kayit', auth.getRegister);
router.post('/kayit', auth.postRegister);
router.post('/cikis', auth.logout); // GET değil POST: oturumu sonlandırmak da bir durum değişikliği

module.exports = router;
