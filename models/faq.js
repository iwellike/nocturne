const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Madde 9: S.S.S. - ziyaretçi/üye soru sorar, admin cevaplayınca siteye yayınlanır.
// "answered" alanı olmadan soranlar direkt sitede görünürse moderasyonsuz bir SSS
// olur; admin onayından geçmesi gerekiyor.
const Faq = sequelize.define('Faq', {
  question: { type: DataTypes.TEXT, allowNull: false },
  answer: { type: DataTypes.TEXT, allowNull: true },
  askedBy: { type: DataTypes.STRING, allowNull: false }, // misafir de sorabildiği için isim serbest metin
  answered: { type: DataTypes.BOOLEAN, defaultValue: false },
});

module.exports = Faq;
