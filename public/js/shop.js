(() => {
const find = selector => document.querySelector(selector);
let timer;
function notify(text) {
  find('#toast').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => find('#toast').textContent = '', 3500);
}

if (find('#toast')?.textContent) notify(find('#toast').textContent);
const likesOnly = !!find('#likes-only');
const account = document.body?.dataset.likes;
const guestKey = 'nocturne.guestLikes';
function storedLikes(key) {
  try {
    const likes = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(likes)) return likes.filter(slug => typeof slug === 'string');
  } catch {}
  return [];
}
const favorites = new Set(account ? JSON.parse(account) : storedLikes(guestKey));

async function saveLike(slug, liked) {
  const response = await fetch('/favorilerim', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'CSRF-Token': document.body.dataset.csrf },
    body: JSON.stringify({ slug, liked }),
  });
  if (!response.ok || response.redirected || (await response.json()).liked !== liked) throw Error();
}

const importLikes = find('#import-likes');
if (importLikes && storedLikes('nocturne.likes').length) {
  importLikes.hidden = false;
  importLikes.onclick = async () => {
    importLikes.disabled = true;
    try {
      for (const slug of storedLikes('nocturne.likes')) await saveLike(slug, true);
      localStorage.removeItem('nocturne.likes');
      location.reload();
    } catch {
      importLikes.disabled = false;
      notify('Aktarım tamamlanamadı. Eski liste korunuyor.');
    }
  };
}
function showHeart(button) {
  const liked = favorites.has(button.dataset.favorite);
  button.hidden = false;
  button.textContent = liked ? '♥' : '♡';
  button.setAttribute('aria-pressed', String(liked));
}
document.querySelectorAll('[data-favorite]').forEach(button => {
  showHeart(button);
  button.onclick = async () => {
    const slug = button.dataset.favorite;
    const liked = !favorites.has(slug);
    button.disabled = true;
    try {
      if (account) await saveLike(slug, liked);
      else localStorage.setItem(guestKey, JSON.stringify(liked ? [...favorites, slug] : [...favorites].filter(s => s !== slug)));
      if (liked) favorites.add(slug);
      else favorites.delete(slug);
    } catch {
      notify('Favoriler güncellenemedi. Sayfayı yenileyip tekrar dene.');
      return;
    } finally { button.disabled = false; }
    if (find('#toast')) notify(favorites.has(slug) ? 'Favorilerine eklendi.' : 'Favorilerinden çıkarıldı.');
    showHeart(button);
    filter();
  };
});

const finder = find('.finder');
function filter() {
  if (!finder) return;
  const term = find('#search').value.trim().toLocaleLowerCase('tr');
  let count = 0;
  document.querySelectorAll('.piece').forEach(piece => {
    const price = Number(piece.dataset.price);
    piece.hidden = !piece.querySelector('.card-title').textContent.toLocaleLowerCase('tr').includes(term)
      || price < Number(find('#low').value) || price > Number(find('#high').value || Infinity)
      || (find('#stock').checked && Number(piece.dataset.stock) <= 0)
      || ((likesOnly || find('#saved').checked) && !favorites.has(piece.querySelector('.heart').dataset.favorite));
    if (!piece.hidden) count++;
  });
  if (likesOnly) find('.grid').hidden = false;
  find('#results').textContent = count ? count + ' ürün bulundu' : 'Eşleşen ürün yok';
}
if (finder) {
  finder.hidden = false;
  finder.oninput = filter;
  find('#clear').onclick = () => {
    finder.querySelectorAll('input').forEach(input => {
      if (input.type === 'checkbox') input.checked = false;
      else input.value = '';
    });
    filter();
  };
  filter();
}

const viewer = find('#viewer');
if (viewer) {
  const buttons = [...document.querySelectorAll('.enlarge')];
  let current = 0;
  function display(index) {
    current = (index + buttons.length) % buttons.length;
    const source = buttons[current].querySelector('img');
    const photo = viewer.querySelector('img');
    photo.src = source.src;
    photo.alt = source.alt;
    viewer.querySelector('[role=status]').textContent = source.alt + ' · ' + (current+1) + ' / ' + buttons.length;
  }
  buttons.forEach((button, index) => button.onclick = () => {
    display(index);
    viewer.showModal();
  });
  find('#prev').onclick = () => display(current-1);
  find('#next').onclick = () => display(current+1);
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') display(current-1);
    if (event.key === 'ArrowRight') display(current+1);
  };
}
const zoom = find('#zoom');
if (zoom) {
  const image = find('.enlarge img');
  document.querySelectorAll('.thumbs button').forEach(btn => {
    btn.onclick = () => { image.src = btn.querySelector('img').src; };
  });
  find('.enlarge').onclick = () => {
    zoom.querySelector('img').src = image.src;
    zoom.showModal();
  };
}
const password = find('.auth-card input[type=password]');
if (password) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'toggle-pass';
  toggle.textContent = 'Şifreyi göster';
  password.after(toggle);
  toggle.onclick = () => {
    password.type = password.type === 'password' ? 'text' : 'password';
    toggle.textContent = password.type === 'password' ? 'Şifreyi göster' : 'Şifreyi gizle';
  };
  if (password.form.action.endsWith('/kayit')) {
    const strength = document.createElement('output');
    password.after(strength);
    password.oninput = () => {
      const value = password.value;
      const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter(re => re.test(value)).length;
      strength.textContent = value ? 'Tahmini güç · ' + (value.length < 8 || variety < 2 ? 'Zayıf'
        : value.length >= 14 && variety >= 3 ? 'Güçlü' : 'Orta') : '';
    };
  }
}

const bag = find('#bag');
async function openBag() {
  const box = find('#bag-items');
  box.textContent = 'Yükleniyor…';
  bag.showModal();
  try {
    const response = await fetch('/sepet?ozet=1', { cache:'no-store' });
    if (!response.ok) throw Error();
    const { items, total } = await response.json();
    box.textContent = items.length ? '' : 'Sepetiniz boş.';
    for (const item of items) {
      const row = document.createElement('p');
      const img = new Image();
      img.alt = '';
      img.src = item.photo;
      row.append(img, item.title + ' · ' + item.quantity + ' × ' + item.price + ' TL');
      box.append(row);
    }
    const sum = document.createElement('strong');
    sum.textContent = 'Toplam · ' + total.toFixed(2) + ' TL';
    box.append(sum);
  } catch { box.textContent = 'Özet yüklenemedi. Sepet sayfasından kontrol edebilirsiniz.'; }
}
const cart = find('#cart-link');
if (cart && bag.showModal) cart.onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  openBag();
};
const add = find('#add-cart');
if (add && bag.showModal) add.onsubmit = async event => {
  event.preventDefault();
  const button = add.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch(add.action + '?ozet=1', { method:'POST', body:new URLSearchParams(new FormData(add)) });
    if (response.status === 400) return notify('Sepetteki adetle birlikte stok sınırı aşılıyor.');
    if (!response.ok) throw Error();
    const { count } = await response.json();
    const badge = document.createElement('span');
    badge.className = 'nav-badge';
    badge.textContent = count;
    cart.replaceChildren('Sepet', badge);
    find('#bag-title').textContent = 'Sepete eklendi';
    await openBag();
  } catch { notify('İşlem doğrulanamadı. Lütfen sepetinizi kontrol edin.'); }
  finally { button.disabled = false; }
};
bag.onclose = () => { find('#bag-title').textContent = 'Sepetim'; };
const back = find('#top');
window.addEventListener('scroll', () => { back.hidden = scrollY < 500; }, { passive:true });
back.onclick = () => window.scrollTo({ top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
})();
