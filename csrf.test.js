const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const session = require('express-session');
const { parseUpload } = require('./helpers/upload');
const { csrfProtection, exposeCsrfToken } = require('./middleware/csrf');

test('Normal ve görselli formlarda aynı CSRF denetimi çalışır', async t => {
  const app = express();
  app.use(session({secret:'test',resave:false,saveUninitialized:false}));
  app.use(express.urlencoded({extended:false}),parseUpload,csrfProtection,exposeCsrfToken);
  app.get('/',(req,res) => {
    req.session.isAuth = true;
    req.session.user = {role:'admin'};
    res.send(res.locals.csrfToken);
  });
  app.post('/admin/galeri/yeni',(req,res) => res.sendStatus(204));
  app.use((err,req,res,next) => res.sendStatus(err.code === 'EBADCSRFTOKEN' ? 403 : 500));
  const server = app.listen(0,'127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server,'listening');
  const base = 'http://127.0.0.1:'+server.address().port;
  const page = await fetch(base);
  const cookie = page.headers.get('set-cookie').split(';')[0];
  const token = await page.text();
  for (const body of [new FormData(),new URLSearchParams()]) {
    if (body instanceof FormData) body.set('image',new Blob(['test']),'test.png');
    const submit = () => fetch(base+'/admin/galeri/yeni',{method:'POST',headers:{cookie},body});
    assert.equal((await submit()).status,403);
    body.set('_csrf',token);
    assert.equal((await submit()).status,204);
  }
});
