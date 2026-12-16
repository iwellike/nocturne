const test = require('node:test');
const assert = require('node:assert/strict');
const { Sequelize } = require('sequelize');

test('Galeri yükleme, BLOB okuma ve silme', async t => {
  const db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
  require.cache[require.resolve('./data/db')] = { exports: db, loaded: true };
  t.after(() => db.close());
  const { GalleryImage } = require('./models');
  const gallery = require('./controller/gallery');
  await db.sync();
  await require('./models/dummy-data')();
  const { Product, SiteAsset, Announcement } = require('./models');
  const product = await Product.unscoped().findOne({ where: { slug: 'kuzgun-kolye' } });
  const image = product.image;
  assert.equal(await GalleryImage.count(), 40);
  assert.equal(await SiteAsset.count(), 15);
  assert.ok(Buffer.isBuffer(product.detail));
  assert.ok(Buffer.isBuffer((await Announcement.findOne()).image));
  const fail = error => { throw error; };
  const upload = { file: { buffer: image }, body: { title: 'Deneme', description: 'Ürün',
    body: 'Duyuru', stock: 2, price: 42, categoryId: product.categoryId } };
  await require('./controller/product').create(upload, { redirect() {} }, fail);
  await require('./controller/announcement').create(upload, { redirect() {} }, fail);
  for (const model of [Product, Announcement]) {
    const saved = await model.unscoped().findOne({ where: { slug: 'deneme' } });
    assert.deepEqual(saved.image, image);
  }
  const req = { body: { title: 'Kolye', album: 'Takı' }, file: { buffer: image } };
  await gallery.create(req, { redirect() {} }, assert.fail);
  const row = await GalleryImage.findOne({ where: { title: 'Kolye' } });
  assert.deepEqual(row.image, image);
  const app = require('express')();
  const images = require('./controller/images');
  app.get('/galeri/:id/foto', images.gallery);
  app.get('/urun/:id/foto', images.product);
  app.get('/urun/:id/detay', images.detail);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/galeri/' + row.id + '/foto';
  for (const [key, bytes] of [['foto', image], ['detay', product.detail]]) {
    const photo = await fetch(new URL('/urun/' + product.id + '/' + key, url));
    assert.deepEqual(Buffer.from(await photo.arrayBuffer()), bytes);
  }
  const response = await fetch(url);
  assert.equal(response.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), image);
  await gallery.remove({ params: { id: row.id } }, { redirect() {} }, assert.fail);
  assert.equal((await fetch(url)).status, 404);
  req.file.buffer = Buffer.from('invalid image');
  await gallery.create(req, { status(code) { assert.equal(code, 400); return this; }, send() {} }, assert.fail);
  assert.equal(await GalleryImage.count(), 40);
});
