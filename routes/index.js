const express = require('express');
const router = express.Router();
const home = require('../controller/home');
const site = require('../controller/site');

router.get('/', home.home);
router.get('/site-haritasi', site.siteMapPage); // Madde 1: insan için HTML site haritası
router.get('/sitemap.xml', site.siteMapXml); // Madde 1: arama motorları için XML format

module.exports = router;
