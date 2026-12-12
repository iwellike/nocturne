const bcrypt = require('bcrypt');
const { Order, OrderItem, Product, User, Review } = require('../models');

// Madde 6: onaylı üyeye açılan ekstra menü - kendi sipariş geçmişi.
exports.myOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.session.user.id },
      include: [{ model: OrderItem, include: [Product] }],
      order: [['createdAt', 'DESC']],
    });
    res.render('account/orders', { orders });
  } catch (err) {
    next(err);
  }
};

// Madde 8 (Slugify): herkese açık, sade üye profili (/kullanici/:slug).
exports.publicProfile = async (req, res, next) => {
  try {
    const profileUser = await User.findOne({ where: { slug: req.params.slug } });
    if (!profileUser) return res.status(404).render('404');
    res.render('account/profile', { profileUser });
  } catch (err) {
    next(err);
  }
};

exports.myReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { userId: req.session.user.id },
      include: [{ model: Product, attributes: ['slug', 'title'], required: true }],
      order: [['updatedAt', 'DESC']],
    });
    res.render('account/reviews', { reviews });
  } catch (err) {
    next(err);
  }
};

exports.home = async (req, res, next) => {
  try {
    const member = await User.findByPk(req.session.user.id, { attributes: ['email', 'createdAt'] });
    res.render('account/home', { member });
  } catch (err) { next(err); }
};

exports.settings = (req, res) => {
  const saved = !!req.session.settingsSaved;
  delete req.session.settingsSaved;
  res.render('account/settings', { error: null, saved });
};

exports.updateSettings = async (req, res, next) => {
  try {
    const { name, current, replacement = '' } = req.body;
    const reject = error => res.status(400).render('account/settings', { error, saved:false });
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80)
      return reject('Görünen ad 1–80 karakter olmalı.');
    const member = await User.findByPk(req.session.user.id);
    if (typeof current !== 'string' || !await bcrypt.compare(current, member.password))
      return reject('Mevcut şifre doğru değil.');
    if (typeof replacement !== 'string' || (replacement && (replacement.length < 8 || Buffer.byteLength(replacement) > 72)))
      return reject('Yeni şifre en az 8 karakter ve en fazla 72 bayt olmalı.');
    if (replacement) member.password = await bcrypt.hash(replacement, 10);
    member.name = name.trim();
    await member.save();
    req.session.settingsSaved = true;
    res.redirect('/hesabim/ayarlar');
  } catch (err) { next(err); }
};
