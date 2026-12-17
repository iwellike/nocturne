const { SiteStat, DailyStat, sequelize } = require('../models');

const ONLINE_TIMEOUT_MS = 5 * 60 * 1000;
const lastSeenBySession = new Map();

async function totals() {
  const stat = await SiteStat.findOne();
  return {
    totalVisits: stat.totalVisits,
    pageViews: await DailyStat.sum('views') || 0,
    onlineCount: getOnlineCount(),
  };
}

async function liveCounters(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store').json(await totals());
  } catch (err) { next(err); }
}

async function visitorCounter(req, res, next) {
  try {
    if (req.method === 'GET' && req.path !== '/sitemap.xml' && !req.query?.ozet &&
        (!req.headers['sec-fetch-dest'] || req.headers['sec-fetch-dest'] === 'document')) {
      const first = !req.session.counted;
      const day = new Date().toLocaleDateString('sv-SE');
      await sequelize.query(`
        INSERT INTO DailyStat (day, visitors, views) VALUES ($day, $first, 1)
        ON CONFLICT(day) DO UPDATE SET visitors = visitors + excluded.visitors, views = views + 1
      `, { bind: { day, first: Number(first) } });
      if (first) {
        await SiteStat.increment('totalVisits', { where: {} });
        req.session.counted = true;
      }
      lastSeenBySession.set(req.sessionID, Date.now());
    }
    Object.assign(res.locals, await totals());
  } catch (err) { return next(err); }
  next();
}

function getOnlineCount() {
  const now = Date.now();
  for (const [sessionId, lastSeen] of lastSeenBySession) {
    if (now - lastSeen > ONLINE_TIMEOUT_MS) lastSeenBySession.delete(sessionId);
  }
  return lastSeenBySession.size;
}

module.exports = { visitorCounter, liveCounters };
