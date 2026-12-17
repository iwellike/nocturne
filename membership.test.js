const test = require('node:test');
const assert = require('node:assert/strict');
const { Sequelize } = require('sequelize');

test('Üye hemen aktif olur, askıda oturum ve giriş engellenir, askı kaldırılabilir', async t => {
  const db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
  require.cache[require.resolve('./data/db')] = { exports: db, loaded: true };
  t.after(() => db.close());
  const { User } = require('./models');
  const auth = require('./controller/auth');
  const admin = require('./controller/admin');
  const locals = require('./middleware/locals');
  await db.sync();
  const req = { session: {}, body: { name: 'Test', email: 'test@example.org', password: 'test' } };
  const res = { redirect() {}, sendStatus(code) { this.code = code; }, status(code) { this.code = code; return this; }, render() {} };
  await auth.postRegister(req, res, assert.fail);
  assert.equal(res.code, 400);
  assert.ok(!req.session.isAuth);
  req.body.password = 'Test123!';
  await auth.postRegister(req, res, assert.fail);
  const id = req.session.user.id;
  assert.equal((await User.findByPk(id)).suspended, false);
  const change = action => admin.setSuspension({ params: { id }, body: { action } }, res, assert.fail);
  await change('suspend');
  req.session.destroy = done => { req.session = {}; done(); };
  await locals(req, res, assert.fail);
  assert.ok(!req.session.isAuth);
  await auth.postLogin(req, res, assert.fail);
  assert.equal(res.code, 403);
  assert.ok(!req.session.isAuth);
  await change('restore');
  req.body.next = '//example.org';
  res.redirect = url => { res.location = url; };
  await auth.postLogin(req, res, assert.fail);
  assert.equal(res.location, '/');
  assert.equal(req.session.isAuth, true);
  await User.update({ role: 'admin' }, { where: { id } });
  await change('suspend');
  assert.equal(res.code, 404);
  assert.equal((await User.findByPk(id)).suspended, false);
});

test('Yeni üye onay bekler; onaylanana kadar Siparişlerim/Yorumlarım kapalı, admin onaylayınca açılır', async t => {
  const db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
  // Önceki test bloğu models/controller/middleware'i eski (artık kapalı) db'ye
  // bağlı olarak önbelleğe aldı; aynı dosyada ikinci test çalıştığı için bunları
  // temizleyip yeniden require etmek gerekiyor, aksi halde eski bağlantı kullanılır.
  for (const key of Object.keys(require.cache)) {
    if (/[\\/](models|controller|middleware)[\\/]|[\\/]data[\\/]db\.js$/.test(key)) delete require.cache[key];
  }
  require.cache[require.resolve('./data/db')] = { exports: db, loaded: true };
  t.after(() => db.close());
  const { User } = require('./models');
  const auth = require('./controller/auth');
  const admin = require('./controller/admin');
  const locals = require('./middleware/locals');
  const isApproved = require('./middleware/isApproved');
  await db.sync();
  const req = { session: {}, originalUrl: '/siparislerim',
    body: { name: 'Bekleyen', email: 'bekleyen@example.org', password: 'Test123!' } };
  const res = {
    redirect() {}, sendStatus(code) { this.code = code; },
    status(code) { this.code = code; return this; },
    render(view, data) { this.view = view; this.data = data; },
    set() {}, locals: {},
  };
  await auth.postRegister(req, res, assert.fail);
  const id = req.session.user.id;
  assert.equal((await User.findByPk(id)).approved, false);

  // locals() bir middleware: başarı yolunda da next()'i çağırır (sıradakine
  // geçiş sinyali), assert.fail gibi değil - o yüzden burada hataları ayırt
  // eden gerçek bir callback lazım.
  const passOrThrow = err => { if (err) throw err; };
  await locals(req, res, passOrThrow);
  assert.equal(res.locals.approved, false);
  let reached = false;
  isApproved(req, res, () => { reached = true; });
  assert.equal(reached, false);
  assert.equal(res.code, 403);

  await admin.setApproval({ params: { id }, body: { action: 'approve' }, session: req.session }, res, assert.fail);
  assert.equal((await User.findByPk(id)).approved, true);

  await locals(req, res, passOrThrow);
  assert.equal(res.locals.approved, true);
  isApproved(req, res, () => { reached = true; });
  assert.equal(reached, true);
});
