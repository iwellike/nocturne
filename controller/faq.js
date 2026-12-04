const { Faq } = require('../models');

// Madde 9: S.S.S. - misafir dahil herkes soru sorabilir ama admin cevaplamadan
// (answered=false) soru herkese açık listede görünmez; moderasyonsuz bir SSS
// hem spam'e açık olurdu hem de yanıtsız sorularla kötü bir görüntü verirdi.

exports.list = async (req, res, next) => {
  try {
    const faqs = await Faq.findAll({ where: { answered: true }, order: [['createdAt', 'ASC']] });
    res.render('faq', { faqs, message: req.session.message || null });
    req.session.message = null;
  } catch (err) {
    next(err);
  }
};

exports.ask = async (req, res, next) => {
  try {
    const { question, askedBy } = req.body;
    await Faq.create({ question, askedBy, answered: false });
    req.session.message = 'Sorunuz alındı, admin onayından sonra yayınlanacaktır.';
    res.redirect('/sss');
  } catch (err) {
    next(err);
  }
};

exports.adminList = async (req, res, next) => {
  try {
    const faqs = await Faq.findAll({ order: [['answered', 'ASC'], ['createdAt', 'ASC']] });
    res.render('admin/faq', { faqs });
  } catch (err) {
    next(err);
  }
};

exports.answer = async (req, res, next) => {
  try {
    const faq = await Faq.findByPk(req.params.id);
    if (!faq) return next();
    faq.answer = req.body.answer;
    faq.answered = true;
    await faq.save();
    res.redirect('/admin/sss');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const faq = await Faq.findByPk(req.params.id);
    if (!faq) return next();
    await faq.destroy();
    res.redirect('/admin/sss');
  } catch (err) {
    next(err);
  }
};
