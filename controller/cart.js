const { Product, Order, OrderItem } = require('../models');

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
    req.session.message = 'Ürün sepete eklendi.';
    res.redirect('/sepet');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    // Hocanın ek kuralı: silme işlemi POST ile yapılır (bkz. routes/cart.js router.post).
    const productId = Number(req.params.id);
    req.session.cart = getCart(req).filter((i) => i.productId !== productId);
    res.redirect('/sepet');
  } catch (err) {
    next(err);
  }
};

exports.checkout = async (req, res, next) => {
  try {
    const cart = getCart(req);
    if (cart.length === 0) return res.redirect('/sepet');

    const productIds = cart.map((i) => i.productId);
    const products = await Product.findAll({ where: { id: productIds } });
    const total = cart.reduce((sum, i) => {
      const product = products.find((p) => p.id === i.productId);
      return sum + (product ? product.price * i.quantity : 0);
    }, 0);

    const order = await Order.create({ userId: req.session.user.id, total });
    await OrderItem.bulkCreate(
      cart.map((i) => {
        const product = products.find((p) => p.id === i.productId);
        return { orderId: order.id, productId: i.productId, quantity: i.quantity, priceAtOrder: product.price };
      })
    );

    req.session.cart = [];
    req.session.message = 'Siparişiniz alındı.';
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};
