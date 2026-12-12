const assert = require('node:assert/strict');
const db = require('./db');
const { Category, Product, GalleryImage, Announcement } = require('../models');

const collections = [
  ['Kartpostallar', 'kartpostallar', '10 × 15 cm, mat dokulu karton. Arka yüzü yazı ve adres için boş bırakıldı.', 65, [
    ['Kızıl Vitray', 'kizil-vitray', 'glass'],
    ['Ressamın Odası', 'ressamin-odasi', 'studio'],
    ['Gül Avlusu', 'gul-avlusu', 'roses'],
  ]],
  ['Masa Matları', 'masa-matlari', '80 × 40 cm, kaymaz kauçuk taban ve dikişli kenar. Görsel baskı desenini gösterir.', 590, [
    ['Gece Kemeri', 'gece-kemeri', 'arches'],
    ['Altın Salon', 'altin-salon', 'hall'],
    ['Bordo Kadife', 'bordo-kadife', 'velvet'],
  ]],
];

async function addCollection(transaction) {
  for (const [name, slug, description, price, items] of collections) {
    const [category] = await Category.findOrCreate({ where: { slug }, defaults: { name }, transaction });
    for (const [title, key, art] of items) {
      const [item] = await Product.findOrCreate({
        where: { slug: key }, transaction,
        defaults: { title, description, price, stock: 12, image: '/art/' + art + '.jpg', categoryId: category.id },
      });
      assert.equal(item.categoryId, category.id);
    }
  }
  for (const [file, title, art, album] of [
    ['atolye-baski-presi', 'Gravür Masası', 'engraving', 'Atölye'],
    ['atolye-murekkep-karisimi', 'Ressamın Köşesi', 'studio', 'Atölye'],
    ['etkinlik-gece-pazari-standimiz', 'Altın Salon', 'hall', 'Mekânlar'],
    ['etkinlik-koleksiyoncu-bulusmasi', 'Kızıl Kemerler', 'arches', 'Mekânlar'],
    ['urun-detay-recine-dokum-ani', 'Güllü Katedral', 'roses', 'Desenler'],
    ['urun-detay-el-yazisi-detayi', 'Kadife ve Altın', 'velvet', 'Desenler'],
  ]) {
    await GalleryImage.update({ title, album, image: '/art/' + art + '.jpg' },
      { where: { image: '/uploads/gallery/' + file + '.svg' }, transaction });
  }
  for (const [file, art] of [
    ['yeni-koleksiyon-kehanet-gunlukleri-raflarda', 'kehanet-gunlugu'],
    ['kis-indirimi-basladi', 'hall'],
    ['atolye-ziyareti-gravur-baski-sureci', 'engraving'],
  ]) {
    await Announcement.update({ image: '/art/' + art + '.jpg' },
      { where: { image: '/uploads/announcements/' + file + '.svg' }, transaction });
  }
}

module.exports = addCollection;
if (require.main === module) {
  db.transaction(addCollection).catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.close());
}
