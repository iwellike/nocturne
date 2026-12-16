const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ejs = require('ejs');
const { Sequelize } = require('sequelize');

test('Mağaza, yorumlar ve mini sepet', async t => {
  const db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false, define: { freezeTableName: true } });
  require.cache[require.resolve('./data/db')] = { exports: db, loaded: true };
  t.after(() => db.close());
  const { Category, Product, User, Review } = require('./models');
  const products = require('./controller/product');
  const cart = require('./controller/cart');
  await db.sync();
  for (const path of fs.readdirSync('views', { recursive:true }).filter(p => p.endsWith('.ejs'))) {
    ejs.compile(fs.readFileSync('views/' + path, 'utf8'));
  }
  const user = await User.create({ name:'Test', email:'test@example.org', password:'test', slug:'test' });
  const category = await Category.create({ name:'Sanat', slug:'sanat' });
  const slug = 'ay-tutulmasi';
  const product = await Product.create({ title:'Ay', slug, stock:2, price:320, categoryId:category.id,
    image:Buffer.from('test'), description:'Baskı' });
  assert.equal(product.photo, '/urun/'+product.id+'/foto');
  const req = { session:{user}, params:{ slug, id:product.id }, query:{ozet:'1'}, body:{rating:'5', body:'ilk'} };
  const fail = err => { throw err || Error('Ürün bulunamadı'); };
  let result, html;
  const res = {
    redirect(url) { result = url; },
    json(value) { result = value; },
    status(code) { result = code; return {send(){}}; },
    render(view, values) {
      const filename = 'views/'+view+'.ejs';
      html = ejs.render(fs.readFileSync(filename,'utf8'), { ...values, isAuth:true,
        fullname:'Test', userSlug:'test', isAdmin:false, cartCount:0, tickerItems:[], csrfToken:'token',
        onlineCount:1, totalVisits:1 }, {filename});
    }
  };
  await products.review(req,res,fail);
  req.body = { rating:'4',body:'<deneme>' };
  await products.review(req,res,fail);
  assert.equal(await Review.count(),1);
  const account = require('./controller/account');
  await account.home(req,res,fail);
  assert.match(html,/test@example.org/);
  assert.match(html,/href="\/hesabim\/ayarlar"/);
  const bcrypt = require('bcrypt');
  await user.update({password:await bcrypt.hash('initial123',4)});
  const settings = {session:req.session, body:{name:'Yeni Ad',current:'wrong',replacement:'new-pass123'}};
  let rejected;
  await account.updateSettings(settings,{status(code){rejected=code;return res;}},fail);
  assert.equal(rejected,400);
  assert.equal((await user.reload()).name,'Test');
  settings.body.current = 'initial123';
  await account.updateSettings(settings,res,fail);
  assert.equal(result,'/hesabim/ayarlar');
  await user.reload();
  assert.equal(user.name,'Yeni Ad');
  assert.equal(user.slug,'test');
  assert.ok(await bcrypt.compare('new-pass123',user.password));
  await account.myReviews(req,res,fail);
  assert.match(html,/&lt;deneme&gt;/);
  await account.myReviews({session:{user:{id:user.id+1}}},res,fail);
  assert.doesNotMatch(html,/&lt;deneme&gt;/);
  await products.detail(req,res,fail);
  assert.match(html,/&lt;deneme&gt;/);
  assert.match(html,/★★★★/);
  req.body.rating = '6';
  await products.review(req,res,fail);
  assert.equal(result,400);
  await products.list(req,res,fail);
  assert.match(html,/data-favorite="ay-tutulmasi"/);
  await require('./controller/home').home(req,res,fail);
  assert.ok(html.includes('/tema/glass'));
  assert.ok(html.includes('/js/flight.js'));
  req.body = {quantity:'2'};
  await cart.add(req,res,fail);
  assert.equal(result.count,2);
  await cart.add(req,res,fail);
  assert.equal(result,400);
  await cart.view(req,res,fail);
  assert.equal(result.total,640);
  const { Order } = require('./models');
  const admin = require('./controller/admin');
  req.query = {};
  req.body = { delta: '-1' };
  await cart.change(req,res,fail);
  assert.equal(req.session.cart[0].quantity,1);
  req.body = { address:'Deneme Mahallesi No 10', phone:'0555 123 45 67' };
  req.session.cart.push({ productId: 9999, quantity: 1 });
  await cart.checkout(req,res,fail);
  assert.equal((await product.reload()).stock,2);
  assert.equal(await Order.count(),0);
  req.session.cart.pop();
  await cart.checkout(req,res,fail);
  assert.equal((await product.reload()).stock,1);
  const order = await Order.findOne();
  assert.equal(order.phone,'05551234567');
  assert.equal(order.total,320);
  assert.equal(req.session.cart.length,0);
  await admin.setStatus({ session:req.session, params:{id:order.id}, body:{status:'kargoda'} },res,fail);
  await account.myOrders(req,res,fail);
  assert.ok(html.includes(order.number) && html.includes('Kargoda'));
  await admin.orders(req,res,fail);
  assert.match(html,/Deneme Mahallesi/);
  await admin.dashboard(req,res,fail);
  assert.match(html,/320 TL/);
  await admin.listUsers({query:{q:'test@example.org',durum:'aktif'}},res,fail);
  assert.match(html,/test@example.org/);
  await product.destroy();
  assert.equal(await Review.count(),0);
});
test('Canlı arama, fiyat, stok ve favori süzgeçleri', () => {
  const controls = {};
  for (const id of ['.finder','#search','#stock','#low','#high','#saved','#results','#clear','#bag','#top']) {
    controls[id] = { value:'', checked:false };
  }
  const heart = {dataset:{favorite:'ay'}, setAttribute(){}};
  const piece = {dataset:{price:'320',stock:'2'},querySelector:key=>key==='.heart'?heart:{textContent:'Ay Tutulması'}};
  const document = {
    querySelector:key=>controls[key],
    querySelectorAll:key=>key==='.piece'?[piece]:[heart]
  };
  require('node:vm').runInNewContext(fs.readFileSync('public/js/shop.js','utf8'), {
    document, window:{addEventListener(){}}, localStorage:{getItem(){},setItem(){}}
  });
  const filter = controls['.finder'].oninput;
  for (const [id, value, hidden] of [['search','AY TUTULMASI',false],['low','321',true],['low','',false],['high','300',true],['high','',false]]) {
    controls['#'+id].value = value;
    filter();
    assert.equal(piece.hidden,hidden);
  }
  controls['#saved'].checked = true;
  filter();
  assert.equal(piece.hidden,true);
  heart.onclick();
  assert.equal(piece.hidden,false);
  controls['#stock'].checked = true;
  piece.dataset.stock = '0';
  filter();
  assert.equal(piece.hidden,true);
});
