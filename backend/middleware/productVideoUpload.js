const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    const prefix = file.fieldname === 'poster' ? 'insta-poster' : 'insta-video';
    cb(null, `${prefix}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (file.fieldname === 'poster') {
    const imgExts = /\.(jpeg|jpg|png|webp)$/i;
    const imgMimes = /^image\/(jpeg|jpg|png|webp)$/i;
    if (imgExts.test(ext) && imgMimes.test(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Poster must be a JPEG, PNG, or WebP image.'));
  }

  const vidExts = /\.(mp4|webm|mov|m4v|ogg)$/i;
  const vidMimes = /^video\/(mp4|webm|quicktime|x-m4v|ogg)$/i;
  if (vidExts.test(ext) && vidMimes.test(file.mimetype)) {
    return cb(null, true);
  }
  return cb(new Error('Only MP4, WebM, MOV, M4V, or OGG video files are allowed.'));
};

const productVideoUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB max
});

module.exports = productVideoUpload;
