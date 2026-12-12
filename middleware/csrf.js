const csrfProtection = require('csurf')();

function exposeCsrfToken(req, res, next) {
  res.locals.csrfToken = req.csrfToken();
  next();
}

module.exports = { csrfProtection, exposeCsrfToken };
