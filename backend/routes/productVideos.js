const express = require('express');
const {
  getPublicProductVideos,
  getAdminProductVideos,
  createProductVideo,
  updateProductVideo,
  reorderProductVideos,
  deleteProductVideo,
  seedDefaultProductVideos
} = require('../controllers/productVideoController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');
const productVideoUpload = require('../middleware/productVideoUpload');

const router = express.Router();

const uploadFields = productVideoUpload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'poster', maxCount: 1 }
]);

// Public route (returns up to 4 active videos)
router.get('/', getPublicProductVideos);

// Admin routes
router.get('/admin', protect, adminOnly, getAdminProductVideos);
router.put('/reorder', protect, adminOnly, reorderProductVideos);
router.post('/seed-defaults', protect, adminOnly, seedDefaultProductVideos);
router.post('/', protect, adminOnly, uploadFields, createProductVideo);
router.put('/:id', protect, adminOnly, uploadFields, updateProductVideo);
router.delete('/:id', protect, adminOnly, deleteProductVideo);

module.exports = router;
