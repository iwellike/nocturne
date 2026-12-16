const { Product, Announcement, GalleryImage, SiteAsset } = require('../models');
const { imageType } = require('../helpers/upload');

function photo(model, column = 'image') {
  return async (req, res, next) => {
    try {
      const row = await model.unscoped().findByPk(req.params.id, { attributes: [column] });
      const bytes = row?.[column];
      if (!bytes) return res.sendStatus(404);
      let type = imageType(bytes);
      // SVG yalnızca uygulamanın kendi motifleri ve amblemi için kullanılır.
      if (!type && (model === SiteAsset || column === 'detail') && bytes.toString('utf8', 0, 4) === '<svg') {
        type = 'image/svg+xml';
        res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      }
      if (!type) return res.sendStatus(415);
      res.set('X-Content-Type-Options', 'nosniff').type(type).send(bytes);
    } catch (err) { next(err); }
  };
}

exports.gallery = photo(GalleryImage);
exports.product = photo(Product);
exports.detail = photo(Product, 'detail');
exports.announcement = photo(Announcement);
exports.theme = photo(SiteAsset);
