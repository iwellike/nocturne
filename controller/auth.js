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
    req.session.isAuth = true; // ders kalıbı: isAuth bayrağı + user nesnesi ayrı tutulur
    req.session.user = { id: user.id, name: user.name, role: user.role };
    res.redirect(req.body.next || '/');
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
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.render('auth/register', { error: 'Bu e-posta zaten kayıtlı.', values: { name, email } });
    }
    const hashed = await bcrypt.hash(password, 10); // Madde: şifreler asla düz metin saklanmaz
    const slug = await uniqueSlug(User, name);
    const user = await User.create({ name, email, password: hashed, role: 'member', slug });
    req.session.isAuth = true;
    req.session.user = { id: user.id, name: user.name, role: user.role };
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
