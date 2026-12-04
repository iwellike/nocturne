// Ders örneklerindeki dummy-data.js kalıbının karşılığı: uygulama ilk açıldığında
// (tablolar boşsa) örnek kayıtları bulkCreate ile tek seferde ekliyor.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const slugify = require('slugify');
const { User, Category, Product, Announcement, GalleryImage, Faq, SiteStat } = require('./index');

const UPLOAD_ROOT = path.join(__dirname, '..', 'public', 'uploads');

// Gerçek ürün fotoğrafımız olmadığı için gotik temaya uygun basit SVG "yer tutucu" görseller
// üretiyoruz ve public/uploads altına dosya olarak yazıyoruz. Önemli olan nokta şu:
// veritabanına (hocanın kuralı) binary resim değil, sadece bu dosyanın adresi yazılıyor.
function placeholderSvg(title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">
    <rect width="100%" height="100%" fill="#140a14"/>
    <rect x="12" y="12" width="616" height="456" fill="none" stroke="#7a1f3d" stroke-width="3"/>
    <text x="50%" y="50%" fill="#c9a86a" font-family="Georgia, serif" font-size="30"
      text-anchor="middle" dominant-baseline="middle">${title}</text>
  </svg>`;
}

function writePlaceholder(folder, slug, title) {
  const dir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${slug}.svg`;
  fs.writeFileSync(path.join(dir, filename), placeholderSvg(title));
  return `/uploads/${folder}/${filename}`;
}

const CATEGORY_DEFS = [
  { name: 'Karanlık Sanat' },
  { name: 'Vinil & Müzik' },
  { name: 'Koleksiyon Figürleri' },
  { name: 'Kitap & Grimoire' },
];

const PRODUCT_DEFS = [
  ['Karanlık Sanat', 'Kuzgun Rüyası', 'Elle çizilmiş, kuzgun figürlü karanlık sanat baskısı. Ahşap çerçeveye hazır.', 450, 8],
  ['Karanlık Sanat', 'Ay Tutulması', 'Mürekkep ve gümüş yaldızla hazırlanmış ay tutulması temalı poster.', 320, 12],
  ['Karanlık Sanat', 'Gotik Katedral', 'Gravür tekniğiyle basılmış katedral silueti, sınırlı sayıda baskı.', 600, 4],
  ['Vinil & Müzik', 'Mezarlık Senfonisi', 'Dark ambient temalı konsept albüm, 180gr ağır vinil plak.', 380, 10],
  ['Vinil & Müzik', 'Kara Ayin', 'Sınırlı baskı, numaralı bootleg vinil plak.', 500, 3],
  ['Vinil & Müzik', 'Fırtına Öncesi Sessizlik', 'Akustik gotik folk albüm, şeffaf mor vinil.', 300, 15],
  ['Koleksiyon Figürleri', 'Ölüm Meleği', 'El boyaması reçine figür, 25cm, numaralı sertifikalı.', 750, 5],
  ['Koleksiyon Figürleri', 'Vampir Kontes', 'Detaylı dantel işlemeli reçine biblo.', 420, 9],
  ['Koleksiyon Figürleri', 'Kırık Kanatlı Melek', 'Soğuk döküm reçineden büyük boy heykelcik.', 890, 2],
  ['Kitap & Grimoire', 'Unutulmuş Ayinler', 'El yapımı deri ciltli, el yazısı fontlu günce defteri.', 650, 6],
  ['Kitap & Grimoire', 'Kehanet Günlüğü', 'Astrolojik desenlerle süslenmiş günlük defter.', 280, 20],
  ['Kitap & Grimoire', 'Gölgeler Kitabı', 'Siyah kenar boyalı, mühürlü koleksiyoncu baskısı.', 540, 7],
];

const ANNOUNCEMENT_DEFS = [
  ['Yeni Koleksiyon: Kehanet Günlükleri Raflarda', 'Yeni gelen el yapımı günceler artık Kitap & Grimoire kategorisinde satışta. Sınırlı sayıda üretildi.'],
  ['Kış İndirimi Başladı', 'Tüm vinil plaklarda bu ay sonuna kadar geçerli kış indirimi başladı.'],
  ['Atölye Ziyareti: Gravür Baskı Süreci', 'Gotik Katedral baskısının yapım sürecini atölye ziyaretimizde görüntüledik, fotoğraflar galeride.'],
];

const GALLERY_DEFS = [
  ['Atölye', 'Baskı Presi'],
  ['Atölye', 'Mürekkep Karışımı'],
  ['Etkinlik', 'Gece Pazarı Standımız'],
  ['Etkinlik', 'Koleksiyoncu Buluşması'],
  ['Ürün Detay', 'Reçine Döküm Anı'],
  ['Ürün Detay', 'El Yazısı Detayı'],
];

const FAQ_DEFS = [
  ['Kargo süresi ne kadar?', 'Siparişler ortalama 2-4 iş günü içinde kargoya teslim edilir.', 'Melis'],
  ['İade politikanız nedir?', 'Hasarsız ürünler, teslimden itibaren 14 gün içinde iade edilebilir.', 'Burak'],
  ['Figürler el yapımı mı?', 'Evet, tüm koleksiyon figürleri atölyemizde el boyamasıyla üretiliyor.', 'Ayşe'],
  ['Yurt dışına gönderim yapıyor musunuz?', null, 'Deniz'], // admin henüz cevaplamadı -> SSS'de görünmez
];

async function seed() {
  // Tablolar zaten doluysa tekrar örnek veri eklemeye gerek yok (uygulama her
  // yeniden başlatıldığında aynı kayıtların kopyalanmaması için).
  const existing = await User.count();
  if (existing > 0) return;

  await SiteStat.create({ totalVisits: 0 });

  await User.bulkCreate([
    { name: 'Nocturne Admin', email: 'admin@nocturne.local', password: await bcrypt.hash('Admin123!', 10), role: 'admin' },
    { name: 'Elif Karanlık', email: 'uye@nocturne.local', password: await bcrypt.hash('Uye123!', 10), role: 'member' },
  ]);

  const categories = await Category.bulkCreate(
    CATEGORY_DEFS.map((c) => ({ name: c.name, slug: slugify(c.name, { lower: true, strict: true }) }))
  );
  const categoryIdByName = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  await Product.bulkCreate(
    PRODUCT_DEFS.map(([categoryName, title, description, price, stock]) => {
      const slug = slugify(title, { lower: true, strict: true });
      return {
        title,
        slug,
        description,
        price,
        stock,
        image: writePlaceholder('products', slug, title),
        categoryId: categoryIdByName[categoryName],
      };
    })
  );

  await Announcement.bulkCreate(
    ANNOUNCEMENT_DEFS.map(([title, body]) => {
      const slug = slugify(title, { lower: true, strict: true });
      return { title, slug, body, image: writePlaceholder('announcements', slug, title) };
    })
  );

  await GalleryImage.bulkCreate(
    GALLERY_DEFS.map(([album, title]) => {
      const slug = slugify(`${album}-${title}`, { lower: true, strict: true });
      return { album, title, image: writePlaceholder('gallery', slug, title) };
    })
  );

  await Faq.bulkCreate(
    FAQ_DEFS.map(([question, answer, askedBy]) => ({
      question,
      answer,
      askedBy,
      answered: !!answer,
    }))
  );
}

module.exports = seed;
