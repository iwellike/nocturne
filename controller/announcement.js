const fs = require('fs');
const path = require('path');
const { Announcement } = require('../models');
const { uniqueSlug } = require('../helpers/slug');

// Madde 4: Duyuru-Haber Modülü

exports.list = async (req, res, next) => {
  try {
    const announcements = await Announcement.findAll({ order: [['createdAt', 'DESC']] });
    res.render('announcements/list', { announcements });
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    const announcement = await Announcement.findOne({ where: { slug: req.params.slug } });
    if (!announcement) return next();
    res.render('announcements/detail', { announcement });
  } catch (err) {
    next(err);
  }
};

exports.adminList = async (req, res, next) => {
  try {
    const announcements = await Announcement.findAll({ order: [['createdAt', 'DESC']] });
    res.render('admin/announcements', { announcements });
  } catch (err) {
    next(err);
  }
};

exports.newForm = (req, res) => res.render('admin/announcement-form', { announcement: null });

exports.editForm = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);
    if (!announcement) return next();
    res.render('admin/announcement-form', { announcement });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, body } = req.body;
    const slug = await uniqueSlug(Announcement, title);
    const image = req.file ? `/uploads/announcements/${req.file.filename}` : null;
    await Announcement.create({ title, slug, body, image });
    res.redirect('/admin/duyurular');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);
    if (!announcement) return next();
    const { title, body } = req.body;
    if (title !== announcement.title) announcement.slug = await uniqueSlug(Announcement, title, announcement.id);
    announcement.title = title;
    announcement.body = body;
    if (req.file) announcement.image = `/uploads/announcements/${req.file.filename}`;
    await announcement.save();
    res.redirect('/admin/duyurular');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);
    if (!announcement) return next();
    if (announcement.image) {
      fs.unlink(path.join(__dirname, '..', 'public', announcement.image), () => {});
    }
    await announcement.destroy();
    res.redirect('/admin/duyurular');
  } catch (err) {
    next(err);
  }
};
