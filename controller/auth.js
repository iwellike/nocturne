const bcrypt = require('bcrypt');
const { User } = require('../models');
const { uniqueSlug } = require('../helpers/slug');

exports.getLogin = (req, res) => {
  res.render('auth/login', { next: req.query.next || '/', error: null });
};

exports.postLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    // Kullanıcı bulunamadı ile şifre yanlış durumlarını AYNI mesajla döndürüyoruz:
    // "bu e-posta kayıtlı değil" denirse saldırgan hangi e-postaların sistemde olduğunu
    // tek tek deneyerek öğrenebilir (kullanıcı adı/email numaralandırma riski).
    const genericError = 'E-posta veya şifre hatalı.';
    if (!user) return res.render('auth/login', { next: req.body.next || '/', error: genericError });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.render('auth/login', { next: req.body.next || '/', error: genericError });

    if (user.suspended) {
      return res.status(403).render('auth/login', { next: '/', error: 'Hesabınız askıya alındı. Lütfen yöneticiyle iletişime geçin.' });
    }
    await require('./promo').onLogin(req, user.id);
    req.session.isAuth = true; // ders kalıbı: isAuth bayrağı + user nesnesi ayrı tutulur
    req.session.user = { id: user.id, name: user.name, role: user.role };
    const target = req.body.next;
    res.redirect(typeof target === 'string' && /^\/(?![\/\\])[^\s\\\x00-\x1f]*$/.test(target) ? target : '/');
  } catch (err) {
    next(err);
  }
};

exports.getRegister = (req, res) => {
  res.render('auth/register', { error: null, values: {} });
};

exports.postRegister = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 6) {
      return res.status(400).render('auth/register', {
        error: 'Adınızı, geçerli bir e-posta adresi ve en az 6 karakterli bir şifre girin.', values: {}
      });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.render('auth/register', { error: 'Bu e-posta zaten kayıtlı.', values: { name, email } });
    }
    const hashed = await bcrypt.hash(password, 10); // Madde: şifreler asla düz metin saklanmaz
    const slug = await uniqueSlug(User, name);
    const user = await User.create({ name, email, password: hashed, role: 'member', slug });
    await require('./promo').onLogin(req, user.id);
    req.session.isAuth = true;
    req.session.user = { id: user.id, name: user.name, role: user.role };
    req.session.notice = 'Hesabın oluşturuldu. Siparişlerim ve Yorumlarım, admin onayından sonra açılacak.';
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
};
