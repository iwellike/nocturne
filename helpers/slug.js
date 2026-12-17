// Madde 8 (Slugify): aynı başlık iki kez girilirse slug de aynı çıkar ve unique constraint
// hata verir. Bunu kullanıcıya "hata" olarak göstermek yerine burada sonuna sayı ekleyip
// otomatik benzersiz hale getiriyoruz (ör. ikinci "kara-ayin" -> "kara-ayin-2").
const slugify = require('slugify');

// dersteki helpers/slugfield.js ile aynı options: locale 'tr' olmadan slugify
// Türkçe karakterleri (ş, ğ, ı...) çevirmeden siler, bu yüzden strict'ten önce gerekli.
const options = {
  replacement: '-',
  lower: true,
  strict: true,
  locale: 'tr',
  trim: true,
};

async function uniqueSlug(Model, text, excludeId = null) {
  const base = slugify(text, options) || 'kayit';
  let slug = base;
  let counter = 2;
  // Döngü: taban slug doluysa -2, -3... diye artan bir sonek dener, boşu bulunca döner.
  while (true) {
    const where = { slug };
    const existing = await Model.findOne({ where });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${counter}`;
    counter += 1;
  }
}

module.exports = { uniqueSlug, options };
