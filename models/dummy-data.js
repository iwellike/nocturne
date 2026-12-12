// Ders örneklerindeki dummy-data.js kalıbının karşılığı: uygulama ilk açıldığında
// (tablolar boşsa) örnek kayıtları bulkCreate ile tek seferde ekliyor.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const slugify = require('slugify');
const { User, Category, Product, Announcement, GalleryImage, Faq, SiteStat } = require('./index');
const buildMotifSvg = require('../helpers/motifSvg');
const { options: slugOptions } = require('../helpers/slug');

const UPLOAD_ROOT = path.join(__dirname, '..', 'public', 'uploads');

// Kategori adını helpers/motifSvg.js'teki palet anahtarına çeviriyoruz (slug'la aynı mantık).
const CATEGORY_PALETTE = {
  'Karanlık Sanat': 'karanlik-sanat',
  'Vinil & Müzik': 'vinil-ve-muzik',
  'Koleksiyon Figürleri': 'koleksiyon-figurleri',
  'Kitap & Grimoire': 'kitap-ve-grimoire',
};

// Gerçek ürün fotoğrafımız olmadığı için her kayda motifli bir SVG görsel üretip
// public/uploads altına dosya olarak yazıyoruz. Önemli olan nokta şu: veritabanına
// (hocanın kuralı) binary resim değil, sadece bu dosyanın adresi yazılıyor.
function writePlaceholder(folder, slug, title, motif, paletteKey) {
  const dir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${slug}.svg`;
  fs.writeFileSync(path.join(dir, filename), buildMotifSvg(title, motif, paletteKey));
  return `/uploads/${folder}/${filename}`;
}

const CATEGORY_DEFS = [
  { name: 'Karanlık Sanat' },
  { name: 'Vinil & Müzik' },
  { name: 'Koleksiyon Figürleri' },
  { name: 'Kitap & Grimoire' },
];

const PRODUCT_DEFS = [
  ['Karanlık Sanat', 'Kuzgun Rüyası', 'Elle çizilmiş, kuzgun figürlü karanlık sanat baskısı. Ahşap çerçeveye hazır.', 450, 8, 'raven'],
  ['Karanlık Sanat', 'Ay Tutulması', 'Mürekkep ve gümüş yaldızla hazırlanmış ay tutulması temalı poster.', 320, 12, 'moon'],
  ['Karanlık Sanat', 'Gotik Katedral', 'Gravür tekniğiyle basılmış katedral silueti, sınırlı sayıda baskı.', 600, 4, 'arch'],
  ['Vinil & Müzik', 'Mezarlık Senfonisi', 'Dark ambient temalı konsept albüm, 180gr ağır vinil plak.', 380, 10, 'vinyl'],
  ['Vinil & Müzik', 'Kara Ayin', 'Sınırlı baskı, numaralı bootleg vinil plak.', 500, 3, 'vinyl'],
  ['Vinil & Müzik', 'Fırtına Öncesi Sessizlik', 'Akustik gotik folk albüm, şeffaf mor vinil.', 300, 15, 'vinyl'],
  ['Koleksiyon Figürleri', 'Ölüm Meleği', 'El boyaması reçine figür, 25cm, numaralı sertifikalı.', 750, 5, 'wings'],
  ['Koleksiyon Figürleri', 'Vampir Kontes', 'Detaylı dantel işlemeli reçine biblo.', 420, 9, 'rose'],
  ['Koleksiyon Figürleri', 'Kırık Kanatlı Melek', 'Soğuk döküm reçineden büyük boy heykelcik.', 890, 2, 'wings'],
  ['Kitap & Grimoire', 'Unutulmuş Ayinler', 'El yapımı deri ciltli, el yazısı fontlu günce defteri.', 650, 6, 'book'],
  ['Kitap & Grimoire', 'Kehanet Günlüğü', 'Astrolojik desenlerle süslenmiş günlük defter.', 280, 20, 'book'],
  ['Kitap & Grimoire', 'Gölgeler Kitabı', 'Siyah kenar boyalı, mühürlü koleksiyoncu baskısı.', 540, 7, 'book'],
];

const ANNOUNCEMENT_DEFS = [
  ['Yeni Koleksiyon: Kehanet Günlükleri Raflarda', 'Yeni gelen el yapımı günceler artık Kitap & Grimoire kategorisinde satışta. Sınırlı sayıda üretildi.', 'book'],
  ['Kış İndirimi Başladı', 'Tüm vinil plaklarda bu ay sonuna kadar geçerli kış indirimi başladı.', 'moon'],
  ['Atölye Ziyareti: Gravür Baskı Süreci', 'Gotik Katedral baskısının yapım sürecini atölye ziyaretimizde görüntüledik, fotoğraflar galeride.', 'arch'],
];

const GALLERY_DEFS = [
  ['Atölye', 'Baskı Presi', 'arch'],
  ['Atölye', 'Mürekkep Karışımı', 'candle'],
  ['Etkinlik', 'Gece Pazarı Standımız', 'rose'],
  ['Etkinlik', 'Koleksiyoncu Buluşması', 'moon'],
  ['Ürün Detay', 'Reçine Döküm Anı', 'wings'],
  ['Ürün Detay', 'El Yazısı Detayı', 'book'],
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

  // Madde 6: 3 örnek üye - admin, onaylı üye (daha fazla menü görür) ve onay bekleyen üye.
  await User.bulkCreate([
    { name: 'Nocturne Admin', slug: 'nocturne-admin', email: 'admin@nocturne.local', password: await bcrypt.hash('Admin123!', 10), role: 'admin', approved: true },
    { name: 'Elif Karanlık', slug: 'elif-karanlik', email: 'uye@nocturne.local', password: await bcrypt.hash('Uye123!', 10), role: 'member', approved: true },
    { name: 'Deniz Bekleyen', slug: 'deniz-bekleyen', email: 'onaysiz@nocturne.local', password: await bcrypt.hash('Uye123!', 10), role: 'member', approved: false },
  ]);

  const categories = await Category.bulkCreate(
    // slugify "&" karakterini varsayılan olarak İngilizce "and"e çeviriyor (ör. "kitap-and-grimoire");
    // Türkçe bir sitede bu garip durduğundan slug üretmeden önce "&"yı "ve" ile değiştiriyoruz.
    CATEGORY_DEFS.map((c) => ({ name: c.name, slug: slugify(c.name.replace(/&/g, 've'), slugOptions) }))
  );
  const categoryIdByName = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  await Product.bulkCreate(
    PRODUCT_DEFS.map(([categoryName, title, description, price, stock, motif]) => {
      const slug = slugify(title, slugOptions);
      return {
        title,
        slug,
        description,
        price,
        stock,
        image: writePlaceholder('products', slug, title, motif, CATEGORY_PALETTE[categoryName]),
        categoryId: categoryIdByName[categoryName],
      };
    })
  );

  await Announcement.bulkCreate(
    ANNOUNCEMENT_DEFS.map(([title, body, motif]) => {
      const slug = slugify(title, slugOptions);
      return { title, slug, body, image: writePlaceholder('announcements', slug, title, motif) };
    })
  );

  await GalleryImage.bulkCreate(
    GALLERY_DEFS.map(([album, title, motif]) => {
      const slug = slugify(`${album}-${title}`, slugOptions);
      return { album, title, image: writePlaceholder('gallery', slug, title, motif) };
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
  await require('../data/db').transaction(require('../data/collection'));
}

module.exports = seed;
