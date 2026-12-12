const test = require('node:test');
const assert = require('node:assert/strict');
const ejs = require('ejs');
const isApproved = require('./middleware/isApproved');
const isAdmin = require('./middleware/isAdmin');

test('Harita ve erişim kuralları kullanıcı rolüyle eşleşir', async () => {
  for (const role of ['visitor', 'pending', 'approved', 'admin']) {
    const isAuth = role !== 'visitor';
    const admin = role === 'admin';
    const approved = admin || role === 'approved';
    const html = await ejs.renderFile('views/sitemap.ejs', {
      sections: [{title:'Sayfalar', items:[{label:'Giriş',path:'/giris'}]}],
      isAuth, approved, isAdmin:admin, userSlug:'deneme', fullname:'Deneme',
      cartCount:0, tickerItems:[], csrfToken:'test', onlineCount:1, totalVisits:1,
    });
    assert.equal(html.includes('class="admin-tab" href="/admin"'), admin);
    assert.doesNotMatch(html.split('</header>')[0], /href="\/admin"/);
    const header = html.split('</header>')[0];
    assert.equal(header.includes('href="/hesabim"'),isAuth);
    assert.doesNotMatch(header,/siparislerim|yorumlarim/);
    const map = html.split('class="atlas"')[1].split('</main>')[0];
    for (const [path, visible] of [['/admin',admin],['/siparislerim',approved],['/yorumlarim',approved],['/hesabim',isAuth],['/hesabim/ayarlar',isAuth],['/kullanici/deneme',isAuth],['/giris',!isAuth]]) {
      assert.equal(map.includes('href="'+path+'"'), visible);
    }
    const req = {session:{isAuth,user:{role:admin?'admin':'member'}}};
    const res = {locals:{approved}, redirect(){}, status(){return this}, render(){}};
    for (const [guard, expected] of [[isAdmin,admin],[isApproved,approved]]) {
      let allowed = false;
      guard(req,res,()=>{allowed=true});
      assert.equal(allowed,expected);
    }
  }
});
