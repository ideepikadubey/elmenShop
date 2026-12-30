const express = require('express');
const {
  getPublicHeroSlides,
  getAdminHeroSlides,
  createHeroSlides,
  updateHeroSlide,
  reorderHeroSlides,
  deleteHeroSlide,
  seedDefaultHeroSlides
} = require('../controllers/heroController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');
const heroUpload = require('../middleware/heroUpload');

const router = express.Router();

// Public route
router.get('/', getPublicHeroSlides);

// Admin routes
router.get('/admin', protect, adminOnly, getAdminHeroSlides);
router.put('/reorder', protect, adminOnly, reorderHeroSlides);
router.post('/seed-defaults', protect, adminOnly, seedDefaultHeroSlides);
router.post('/', protect, adminOnly, heroUpload.array('media', 10), createHeroSlides);
router.put('/:id', protect, adminOnly, heroUpload.single('media'), updateHeroSlide);
router.delete('/:id', protect, adminOnly, deleteHeroSlide);

module.exports = router;
