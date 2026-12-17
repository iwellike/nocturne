const path = require('node:path');
const { Sequelize, QueryTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const slugify = require('slugify');
const { sequelize, User, Category, Product, Announcement, GalleryImage, SiteAsset, Faq, SiteStat } = require('./index');
const { options } = require('../helpers/slug');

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
  ['Takı', 'Kuzgun Kolye', 'Siyah oval taşın üzerine konmuş gümüş tonlu kuzgun ve ince zincir.', 460, 12],
  ['Takı', 'Lal Yüzük', 'Bordo taşın çevresini kıvrımlı yaprak motifleri sarıyor.', 390, 12],
  ['Takı', 'Hilal Küpe', 'İç yüzü işlemeli bir çift gümüş renkli sallantılı hilal.', 280, 12],
  ['Takı', 'Kalp Madalyon', 'Antik bronz tonunda, kabartma çiçekli kalp kolye.', 420, 12],
  ['Takı', 'Kadife Gerdanlık', 'Siyah kadife bant üzerinde kırmızı taşlı bir rozet.', 255, 12],
  ['Takı', 'Yarasa Broş', 'Kanat detayları kabartmalı, eskitme metal görünümlü yaka broşu.', 310, 12],
  ['Sofra', 'Altın Hilal Kupa', 'Parlak siyah kupa üzerinde altın renkli hilal ve ince ağız şeridi.', 340, 12],
  ['Sofra', 'Gül Bahçesi Fincan Seti', 'Kırmızı gül desenli fincan ve uyumlu siyah tabak.', 560, 12],
  ['Sofra', 'Ejderha Kadehi', 'Ejderha biçimli ayak ve kabartma desenlerle süslü dekoratif kadeh.', 690, 12],
  ['Dekorasyon', 'Gece Güvesi Mum', 'Mat siyah cam kapta, altın güve motifli mum.', 320, 12],
  ['Dekorasyon', 'Fildişi Rengi Kuru Kafa Mum', 'Kemik tonlarında, heykel biçimli tek fitilli mum.', 240, 12],
  ['Dekorasyon', 'Bordo Mumlu Şamdan', 'İşlemeli geniş tabanlı pirinç rengi şamdan ve uzun bordo mum.', 610, 12],
  ['Koleksiyon Figürleri', 'Kütüphane Kuzgunu', 'İki kitabın üzerinde duran bronz tonlu kuzgun figürü.', 720, 12],
  ['Koleksiyon Figürleri', 'Taş Muhafız', 'Sivri kemerli kaidede taş görünümlü kanatlı gargoyl figürü.', 850, 12],
  ['Koleksiyon Figürleri', 'Gece Kedisi', 'Kehribar gözlü siyah kedi figürü ve altın renkli tasma detayı.', 510, 12],
  ['Dekorasyon', 'Saray Aynası', 'Oymalı oval çerçeveli, ayaklı masa aynası.', 940, 12],
  ['Dekorasyon', 'Zambak Takı Kutusu', 'Altın renkli zambak kabartmaları taşıyan kapaklı oval kutu.', 670, 12],
  ['Dekorasyon', 'Siyah Kum Saati', 'Pirinç tonlu sütunlar arasında siyah kumlu dekoratif saat.', 780, 12],
  ['Kırtasiye', 'Gümüş Gül Günlüğü', 'Bordo kapak üzerinde kabartma gül ve çıtçıtlı kapama.', 495, 12],
  ['Kırtasiye', 'Ejderha Defteri', 'Siyah dokulu kapağı metal ejderha tokasıyla kapanan defter.', 520, 12],
  ['Kırtasiye', 'Tüy Kitap Ayracı', 'Damla taşlı zinciri olan tüy biçimli ayraç. Kitap dahil değildir.', 175, 12],
  ['Kırtasiye', 'Gece Mürekkebi Dolma Kalem Seti', 'Bordo ve altın desenli dolma kalem ile kapaklı mürekkep şişesi.', 840, 12],
  ['Kırtasiye', 'Zambak Mühür Seti', 'Ahşap saplı zambak mührü ve bordo mühür mumu.', 430, 12],
  ['Dekorasyon', 'Katedral Müzik Kutusu', 'Bordo astarlı, el kranklı minyatür müzik kutusu.', 960, 12],
  ['Aksesuar', 'Ay Güvesi Bez Çanta', 'Uzun saplı siyah kumaş çantada açık renk güve baskısı.', 370, 12],
  ['Aksesuar', 'Takımyıldızı Atkı', 'Siyah zemin üzerine altın yıldız haritası ve püsküllü uçlar.', 480, 12],
  ['Aksesuar', 'Yıldızlı Kadife Kese', 'Altın nakışlı, çift büzgülü bordo takı kesesi.', 215, 12],
  ['Aksesuar', 'Örümcek Ağı Kalemlik', 'Krem rengi ağ işlemeli, fermuarlı siyah kalemlik.', 260, 12],
];

const ANNOUNCEMENT_DEFS = [
  ['Yeni Koleksiyon: Kehanet Günlükleri Raflarda', 'Yeni gelen el yapımı günceler artık Kitap & Grimoire kategorisinde satışta. Sınırlı sayıda üretildi.'],
  ['Kış İndirimi Başladı', 'Tüm vinil plaklarda bu ay sonuna kadar geçerli kış indirimi başladı.'],
  ['Atölye Ziyareti: Gravür Baskı Süreci', 'Gotik Katedral baskısının yapım sürecini atölye ziyaretimizde görüntüledik. Baskıyı galeride inceleyebilirsiniz.'],
];

const FAQ_DEFS = [
  ['Kargo süresi ne kadar?', 'Siparişler ortalama 2-4 iş günü içinde kargoya teslim edilir.', 'Melis'],
  ['İade politikanız nedir?', 'Hasarsız ürünler, teslimden itibaren 14 gün içinde iade edilebilir.', 'Burak'],
  ['Figürler el yapımı mı?', 'Evet, tüm koleksiyon figürleri atölyemizde el boyamasıyla üretiliyor.', 'Ayşe'],
  ['Yurt dışına gönderim yapıyor musunuz?', null, 'Deniz'], // admin henüz cevaplamadı -> SSS'de görünmez
];

module.exports = async function seed(demo) {
  const existing = await SiteStat.count();
  if (existing && await SiteAsset.count()) return;

  // Örnek veritabanında yalnızca görseller var. Kişisel kayıtlar buraya yazılmaz.
  const source = new Sequelize({
    dialect: 'sqlite', storage: path.join(__dirname, '../data/media.sqlite'),
    dialectOptions: { mode: require('sqlite3').OPEN_READONLY }, logging: false,
  });
  try {
    await sequelize.transaction(async transaction => {
      const opt = { transaction };
      const themes = await source.query('SELECT * FROM Theme', { type: QueryTypes.SELECT });
      await SiteAsset.bulkCreate(themes, { ...opt, ignoreDuplicates: true });
      if (existing) return;
      const rows = await source.query('SELECT * FROM Media', { type: QueryTypes.SELECT });
      const media = new Map(rows.map(row => [row.slug, row]));
      await SiteStat.create({ totalVisits: 0 }, opt);
      if (demo) await User.bulkCreate([
        { name: 'Nocturne Admin', slug: 'nocturne-admin', email: 'admin@nocturne.local', password: await bcrypt.hash('Admin123!', 10), role: 'admin', approved: true },
        { name: 'Elif Karanlık', slug: 'elif-karanlik', email: 'uye@nocturne.local', password: await bcrypt.hash('Uye123!', 10), role: 'member', approved: true },
        // Onay bekleyen üyeyi canlı göstermek için admin onaylamadan bırakılıyor.
        { name: 'Deniz Ay', slug: 'deniz-ay', email: 'deniz@nocturne.local', password: await bcrypt.hash('Uye123!', 10), role: 'member', approved: false },
      ], opt);
      const categories = new Map();
      for (const [name, title, description, price, stock] of PRODUCT_DEFS) {
        if (!categories.has(name)) {
          const slug = slugify(name.replace(/&/g, 've'), options);
          categories.set(name, await Category.create({ name, slug }, opt));
        }
        const slug = slugify(title, options);
        const { image, detail } = media.get(slug);
        await Product.create({ title, slug, description, price, stock, image, detail,
          categoryId: categories.get(name).id }, opt);
        await GalleryImage.create({ title, album: name, image }, opt);
      }
      for (const [title, body] of ANNOUNCEMENT_DEFS) {
        const slug = slugify(title, options);
        await Announcement.create({ title, slug, body, image: media.get(slug).image }, opt);
      }
      await Faq.bulkCreate(FAQ_DEFS.map(([question, answer, askedBy]) => ({
        question, answer, askedBy, answered: !!answer,
      })), opt);
    });
  } finally {
    await source.close();
  }
};
