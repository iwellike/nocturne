const { Op } = require('sequelize');
const { DailyStat, Order, User, Product, OrderItem } = require('../models');


// Admin panel ana sayfası: Madde 2 ve 3'ün (ziyaretçi sayacı / online kullanıcı)
// somut olarak görüldüğü yer burası - admin girişte sitenin "nabzını" tek ekranda görür.
exports.dashboard = async (req, res, next) => {
  try {
    const [orderCount, productCount, memberCount, suspendedCount, pendingCount] = await Promise.all([
      Order.count(),
      Product.count(),
      User.count({ where: { role: 'member' } }),
      User.count({ where: { role: 'member', suspended: true } }),
      User.count({ where: { role: 'member', approved: false } }),
    ]);
    const start = new Date();
    start.setHours(0,0,0,0);
    start.setDate(start.getDate() - 6);
    const sales = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      return { key: day.toLocaleDateString('sv-SE'), date: day.toLocaleDateString('tr-TR'), total: 0, orders: 0 };
    });
    const traffic = await DailyStat.findAll({ order: [['day', 'DESC']], limit: 7 });
    const firstDay = await DailyStat.min('day');
    for (const day of sales) {
      day.visitors = traffic.find(row => row.day === day.key)?.visitors ?? (firstDay && day.key >= firstDay ? 0 : null);
    }
    const recent = await Order.findAll({ attributes: ['createdAt','total'], where: { createdAt: { [Op.gte]: start } } });
    for (const order of recent) {
      const day = sales.find(d => d.date === order.createdAt.toLocaleDateString('tr-TR'));
      if (day) { day.total += order.total; day.orders++; }
    }
    const low = await Product.findAll({ where: { stock: { [Op.lte]: 3 } }, order: [['stock','ASC']] });
    res.render('admin/dashboard', { sales, low,
      orderCount,
      productCount,
      memberCount,
      suspendedCount,
      pendingCount,
    });
  } catch (err) {
    next(err);
  }
};

exports.orders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      include: [User, { model: OrderItem, include: [Product] }],
      order: [['createdAt', 'DESC']],
    });
    res.render('admin/orders', { orders, stages: Order.stages });
  } catch (err) {
    next(err);
  }
};

exports.setStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (typeof status !== 'string' || !Object.hasOwn(Order.stages, status)) return res.sendStatus(400);
    const [count] = await Order.update({ status }, { where: { id: req.params.id } });
    if (!count) return res.sendStatus(404);
    req.session.notice = 'Sipariş durumu güncellendi.';
    res.redirect('/admin/siparisler');
  } catch (err) { next(err); }
};

exports.listUsers = async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0,100) : '';
    const state = ['aktif','bekliyor','askida'].includes(req.query.durum) ? req.query.durum : '';
    const where = { role: 'member' };
    if (q) where[Op.or] = ['name','email'].map(key => ({ [key]: { [Op.substring]: q } }));
    if (state === 'askida') where.suspended = true;
    else if (state === 'bekliyor') { where.suspended = false; where.approved = false; }
    else if (state === 'aktif') { where.suspended = false; where.approved = true; }
    const limit = 20;
    const count = await User.count({ where });
    const pages = Math.max(1, Math.ceil(count / limit));
    const page = Math.min(pages, Math.max(1, parseInt(req.query.sayfa,10) || 1));
    const users = await User.findAll({ where, attributes: ['id','name','email','slug','suspended','approved'],
      order: [['id','DESC']], limit, offset: (page - 1) * limit });
    res.render('admin/users', { users, q, state, page, pages, count });
  } catch (err) {
    next(err);
  }
};

exports.setSuspension = async (req, res, next) => {
  try {
    const { action } = req.body;
    if (!['suspend', 'restore'].includes(action)) return res.sendStatus(400);
    const [count] = await User.update({ suspended: action === 'suspend' }, {
      where: { id: req.params.id, role: 'member' },
    });
    if (!count) return res.sendStatus(404);
    if (req.session) req.session.notice = action === 'suspend' ? 'Hesap askıya alındı.' : 'Hesap etkinleştirildi.';
    res.redirect('/admin/uyeler');
  } catch (err) {
    next(err);
  }
};

// Madde 6: onay bekleyen üyeyi onaylama/onayını geri alma (askıya almadan ayrı).
exports.setApproval = async (req, res, next) => {
  try {
    const { action } = req.body;
    if (!['approve', 'unapprove'].includes(action)) return res.sendStatus(400);
    const [count] = await User.update({ approved: action === 'approve' }, {
      where: { id: req.params.id, role: 'member' },
    });
    if (!count) return res.sendStatus(404);
    req.session.notice = action === 'approve' ? 'Hesap onaylandı.' : 'Hesap onayı kaldırıldı.';
    res.redirect('/admin/uyeler');
  } catch (err) {
    next(err);
  }
};
