const { UniqueConstraintError } = require('sequelize');
const { randomInt, createHash } = require('node:crypto');
const { Coupon, WheelCode, WheelVisit } = require('../models');

exports.prizes = [5, 10, 15, 20, 25, 30];
exports.seedCodes = () => WheelCode.bulkCreate(
  exports.prizes.map(percent => ({ percent, code: 'MELİKE' + percent })),
  { ignoreDuplicates: true }
);

const istanbul = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' });

function spinId(req, userId = req.session?.user?.id) {
  const owner = userId ? 'user:' + userId : 'guest:' + req.sessionID;
  return createHash('sha256').update(owner + ':' + istanbul.format()).digest('hex');
}

exports.state = async (req, res) => {
  const spin = spinId(req);
  let win = await Coupon.findOne({ where: { spin }, include: [WheelCode] });
  // Önceki sürümün bugünkü kuponunu aynı oturumda koru.
  if (!win && !req.session.wheelMigrated && req.sessionID) {
    const legacy = createHash('sha256').update(req.sessionID).digest('hex');
    const old = await Coupon.findOne({ where: { spin: legacy }, include: [WheelCode] });
    if (old && istanbul.format(old.createdAt) === istanbul.format()) {
      win = await old.update({ spin });
    }
    req.session.wheelMigrated = true;
  }
  res.locals.guestDay = req.session.user ? '' : istanbul.format();
  res.locals.wheelDay = spin;
  res.locals.wheelShown = !!win || !!await WheelVisit.findByPk(spin);
  res.locals.wheelUsed = !!win?.orderId;
  if (win && !win.orderId) {
    req.session.prize = { code: win.WheelCode.code, percent: win.percent };
    req.session.coupon = win.WheelCode.code;
  } else {
    delete req.session.prize;
    delete req.session.coupon;
  }
  res.locals.prize = req.session.prize;
};

// İki sekme aynı anda açılırsa yalnızca ilk kayıt otomatik gösterim alır.
exports.visit = async (req, res, next) => {
  try {
    const spin = spinId(req);
    if (req.body.day !== spin) return res.json({ show: false });
    await WheelVisit.create({ spin });
    res.json({ show: true });
  } catch (err) {
    if (err instanceof UniqueConstraintError) return res.json({ show: false });
    next(err);
  }
};

exports.onLogin = async (req, userId) => {
  if (req.session.user || !req.sessionID) return;
  const guest = spinId(req);
  const spin = spinId(req, userId);
  if (await WheelVisit.findByPk(guest)) await WheelVisit.findOrCreate({ where: { spin } });
  if (req.session.prize && !await Coupon.findOne({ where: { spin } })) {
    await Coupon.update({ spin }, { where: { spin: guest, orderId: null } });
  }
};

// Aynı kodu kazanan iki oturumun kullanım hakları birbirinden bağımsızdır.
exports.available = async (req, code, transaction) => {
  if (!code) return null;
  const win = await Coupon.findOne({
    where: { spin: spinId(req), orderId: null }, include: [WheelCode], transaction,
  });
  if (!win) return null;
  if (win.WheelCode.code === code || (code.startsWith('NOX-') && win.id === code)) return win;
  return null;
};

exports.spin = async (req, res, next) => {
  try {
    const [win] = await Coupon.findOrCreate({ where: { spin: spinId(req) }, defaults: {
      percent: exports.prizes[randomInt(exports.prizes.length)],
    } });
    if (win.orderId) return res.status(409).json({ error: 'Bugünkü kuponunu kullandın. Yarın tekrar çevirebilirsin.' });
    const { code, percent } = await win.getWheelCode();
    req.session.prize = { code, percent };
    req.session.coupon = code;
    res.json(req.session.prize);
  } catch (err) { next(err); }
};

exports.apply = async (req, res, next) => {
  try {
    const code = typeof req.body.code === 'string' ? req.body.code.trim().toUpperCase().replace('MELIKE','MELİKE') : '';
    const coupon = await exports.available(req, code);
    if (coupon) {
      req.session.coupon = code;
      req.session.notice = '%' + coupon.percent + ' indirim uygulandı.';
    } else req.session.notice = 'Bugün kazandığın kullanılmamış kuponu gir.';
    res.redirect('/sepet');
  } catch (err) { next(err); }
};

exports.discounted = (cents, coupon) => cents - Math.round(cents * (coupon?.percent || 0) / 100);
