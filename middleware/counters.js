// Madde 2 (Ziyaretçi Sayacı) ve Madde 3 (Online Kullanıcı Sayısı).
// İkisi kavram olarak farklı: ziyaretçi sayacı KALICI bir toplam (veritabanında),
// online sayısı ise o ANKİ bir anlık görüntü - her istekte veritabanına yazmak
// gereksiz I/O olurdu, bu yüzden hafızada (in-memory) bir Map ile tutuyoruz.
const { SiteStat } = require('../models');

const ONLINE_TIMEOUT_MS = 5 * 60 * 1000; // 5 dakika hareketsizse "online" sayılmaz
const lastSeenBySession = new Map();

async function visitorCounter(req, res, next) {
  try {
    const stat = await SiteStat.findOne();
    if (!req.session.counted) {
      // Aynı ziyaretçi sayfa yenilediğinde sayaç tekrar artmasın diye session'a işaretliyoruz.
      req.session.counted = true;
      if (stat) stat.totalVisits += 1;
      if (stat) await stat.save();
    }
    // Footer'daki retro sayaç rozeti her sayfada görünsün diye toplamı burada global olarak veriyoruz.
    res.locals.totalVisits = stat ? stat.totalVisits : 0;
  } catch (err) {
    return next(err);
  }
  next();
}

function onlineTracker(req, res, next) {
  lastSeenBySession.set(req.sessionID, Date.now());
  res.locals.onlineCount = getOnlineCount();
  next();
}

function getOnlineCount() {
  const now = Date.now();
  for (const [sessionId, lastSeen] of lastSeenBySession) {
    if (now - lastSeen > ONLINE_TIMEOUT_MS) lastSeenBySession.delete(sessionId);
  }
  return lastSeenBySession.size;
}

module.exports = { visitorCounter, onlineTracker, getOnlineCount };
