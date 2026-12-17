const test = require('node:test');
const assert = require('node:assert/strict');
const { uniqueSlug } = require('./helpers/slug');

test('Sembol başlıkları boş bağlantı üretmez, aynı kayıt kendi adresini korur', async () => {
  const model = { findOne: async ({ where }) => where.slug === 'kayit' ? { id: 1 } : null };
  assert.equal(await uniqueSlug(model, '!!!'), 'kayit-2');
  assert.equal(await uniqueSlug(model, '!!!', 1), 'kayit');
  assert.equal(await uniqueSlug(model, 'Çığ Işığı'), 'cig-isigi');
});
