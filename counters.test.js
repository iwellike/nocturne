const test = require('node:test');
const assert = require('node:assert/strict');
const { Sequelize } = require('sequelize');

test('20 eş zamanlı oturum sayılır, yenileme toplamı değiştirmez', async t => {
  const db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
  require.cache[require.resolve('./data/db')] = { exports: db, loaded: true };
  t.after(() => db.close());
  const { SiteStat, DailyStat } = require('./models');
  const { visitorCounter } = require('./middleware/counters');
  await db.sync();
  const stat = await SiteStat.create();
  const sessions = Array.from({ length: 20 }, () => ({}));
  const visit = session => visitorCounter({ session, method: 'GET', headers: {} }, { locals: {} }, assert.ifError);
  await Promise.all(sessions.map(visit));
  await visit(sessions[0]);
  for (const request of [
    { method: 'POST' }, { method: 'GET', query: { ozet: '1' } }, { method: 'GET', path: '/sitemap.xml' },
    { method: 'GET', headers: { 'sec-fetch-dest': 'image' } },
  ]) {
    await visitorCounter({ session: {}, ...request }, { locals: {} }, assert.ifError);
  }
  assert.equal(await DailyStat.sum('visitors'), 20);
  assert.equal(await DailyStat.sum('views'), 21);
  assert.equal((await stat.reload()).totalVisits, 20);
});
