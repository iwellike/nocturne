const { Op, Transaction } = require('sequelize');
const { sequelize, Product, Order, OrderItem } = require('../models');

// Sepeti veritabanında değil session'da tutuyoruz: sepet geçici bir veri, henüz
// satın alınmamış bir şey için tablo satırı açmak gereksiz yazma/okuma yaratır.
// Siparişi "tamamla" dediği an kalıcı Order/OrderItem kayıtlarına dönüşür.

function getCart(req) {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
}

exports.view = async (req, res, next) => {
  try {
    const cart = getCart(req);
    const productIds = cart.map((i) => i.productId);
    const products = await Product.findAll({ where: { id: productIds } });
    req.session.cart = cart.filter(i => products.some(p => p.id === i.productId));
    const items = cart.map((i) => {
      const product = products.find((p) => p.id === i.productId);
      return { product, quantity: i.quantity, lineTotal: product ? product.price * i.quantity : 0 };
    }).filter((i) => i.product);
    const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
    if (req.query.ozet === '1') {
      return res.json({ total, items: items.map(({ product, quantity }) => ({
        title: product.title, photo: product.photo, quantity, price: product.price,
      })) });
    }
    res.render('cart', { items, total });
  } catch (err) {
    next(err);
  }
};

exports.add = async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const quantity = Number(req.body.quantity ?? 1);
    const cart = getCart(req);
    const existing = cart.find((i) => i.productId === productId);
    const product = await Product.findByPk(productId);
    if (!product || quantity < 1 || !Number.isSafeInteger(quantity) || quantity + (existing?.quantity || 0) > product.stock) {
      return res.status(400).send('Sepetinizdeki miktarla birlikte stok sınırı aşılıyor.');
    }
    if (existing) existing.quantity += quantity;
    else cart.push({ productId, quantity });
    if (req.query.ozet === '1') return res.json({ count: cart.reduce((n, i) => n + i.quantity, 0) });
    req.session.notice = 'Ürün sepete eklendi.';
    res.redirect('/sepet');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    // Hocanın ek kuralı: silme işlemi POST ile yapılır (bkz. routes/cart.js router.post).
    const productId = Number(req.params.id);
    req.session.notice = 'Ürün sepetten çıkarıldı.';
    req.session.cart = getCart(req).filter((i) => i.productId !== productId);
    res.redirect('/sepet');
  } catch (err) {
    next(err);
  }
};

exports.change = async (req, res, next) => {
  try {
    const item = getCart(req).find(i => i.productId === Number(req.params.id));
    const delta = Number(req.body.delta);
    if (!item || ![1,-1].includes(delta) || item.quantity + delta < 1) return res.sendStatus(400);
    const product = await Product.findByPk(item.productId);
    if (!product || (delta > 0 && item.quantity >= product.stock)) {
      req.session.notice = 'Bu adet için yeterli stok yok.';
    } else {
      item.quantity += delta;
      req.session.notice = 'Sepet güncellendi.';
    }
    res.redirect('/sepet');
  } catch (err) { next(err); }
};

exports.surprise = async (req, res, next) => {
  try {
    const cart = getCart(req);
    const picks = await Product.findAll({
      attributes: ['id'], limit: 3, order: sequelize.random(),
      where: { stock: { [Op.gt]: 0 }, id: { [Op.notIn]: cart.map(i => i.productId) } },
    });
    if (picks.length === 3) {
      cart.push(...picks.map(p => ({ productId: p.id, quantity: 1 })));
      req.session.notice = 'Gizli Sandık açıldı. Sepetine üç farklı ürün eklendi.';
    } else req.session.notice = 'Sandık için sepette olmayan üç farklı ürün gerekiyor.';
    res.redirect('/sepet');
  } catch (err) { next(err); }
};

exports.checkout = async (req, res, next) => {
  const cart = getCart(req);
  if (!cart.length) return res.redirect('/sepet');
  const address = typeof req.body.address === 'string' ? req.body.address.trim() : '';
  const phone = typeof req.body.phone === 'string' ? req.body.phone.replace(/[\s()-]/g, '') : '';
  if (address.length < 10 || address.length > 500 || !/^\+?\d{10,15}$/.test(phone)) {
    req.session.notice = 'Açık adres ve 10–15 haneli telefon numarası girin.';
    return res.redirect('/sepet');
  }
  const unavailable = new Error('Sepetteki bir ürün artık satışta değil veya stoğu yetersiz. Sepetini kontrol et.');
  try {
    const order = await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
      const lines = [];
      let cents = 0;
      for (const { productId, quantity } of cart) {
        const product = await Product.findByPk(productId, { transaction });
        if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || product.stock < quantity) throw unavailable;
        await product.decrement('stock', { by: quantity, transaction });
        cents += Math.round(product.price * 100) * quantity;
        lines.push({ productId, quantity, priceAtOrder: product.price });
      }
      const order = await Order.create({ userId: req.session.user.id, total: cents / 100, address, phone }, { transaction });
      await OrderItem.bulkCreate(lines.map(line => ({ ...line, orderId: order.id })), { transaction });
      return order;
    });
    req.session.cart = [];
    req.session.notice = order.number + ' numaralı siparişin alındı.';
    res.redirect('/siparislerim');
  } catch (err) {
    if (err !== unavailable) return next(err);
    req.session.notice = err.message;
    res.redirect('/sepet');
  }
};
