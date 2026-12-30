const path = require('path');
const fs = require('fs');
const HeroSlide = require('../models/HeroSlide');

const DEFAULT_HERO_SLIDES = [
  { mediaUrl: '/a.png', mediaType: 'image', title: 'EL MEN Nutrition Performance Whey', displayOrder: 1, isActive: true },
  { mediaUrl: '/b.png', mediaType: 'image', title: 'Science-Backed Nutrition For Every Goal', displayOrder: 2, isActive: true },
  { mediaUrl: '/c.png', mediaType: 'image', title: 'Premium Protein Recovery & Muscle Growth', displayOrder: 3, isActive: true },
  { mediaUrl: '/d.png', mediaType: 'image', title: 'Testo One & Everyday Wellness Tablets', displayOrder: 4, isActive: true },
  { mediaUrl: '/test.png', mediaType: 'image', title: 'EL MEN Testo Booster Formula', displayOrder: 5, isActive: true },
  { mediaUrl: '/strenght.png', mediaType: 'image', title: 'EL MEN Maximum Strength & Stamina', displayOrder: 6, isActive: true }
];

const removeUploadedFileIfLocal = (mediaUrl) => {
  if (!mediaUrl || !mediaUrl.startsWith('/uploads/hero-')) return;
  const filename = path.basename(mediaUrl);
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.warn('Could not delete old hero media file:', err.message);
    }
  }
};

// @route  GET /api/hero
// @access Public
const getPublicHeroSlides = async (req, res) => {
  try {
    const slides = await HeroSlide.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 });

    res.json({
      success: true,
      count: slides.length,
      slides
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load hero slides.' });
  }
};

// @route  GET /api/hero/admin
// @access Admin
const getAdminHeroSlides = async (req, res) => {
  try {
    const slides = await HeroSlide.find()
      .sort({ displayOrder: 1, createdAt: 1 });

    res.json({
      success: true,
      count: slides.length,
      slides
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load hero slides.' });
  }
};

// @route  POST /api/hero
// @access Admin
const createHeroSlides = async (req, res) => {
  try {
    const { title = '', mediaUrl, mediaType, isActive } = req.body;

    const lastSlide = await HeroSlide.findOne().sort({ displayOrder: -1 });
    let nextOrder = lastSlide ? (lastSlide.displayOrder || 0) + 1 : 1;

    const createdSlides = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const detectedType = file.mimetype && file.mimetype.startsWith('video/') ? 'video' : 'image';
        const slide = await HeroSlide.create({
          title: title || file.originalname.replace(/\.[^/.]+$/, ''),
          mediaType: detectedType,
          mediaUrl: `/uploads/${file.filename}`,
          displayOrder: nextOrder++,
          isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
          createdBy: req.user._id
        });
        createdSlides.push(slide);
      }
    } else if (mediaUrl && mediaUrl.trim()) {
      const normalizedUrl = mediaUrl.trim();
      const guessedType = mediaType === 'video' || /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(normalizedUrl)
        ? 'video'
        : 'image';

      const slide = await HeroSlide.create({
        title: title.trim(),
        mediaType: guessedType,
        mediaUrl: normalizedUrl,
        displayOrder: nextOrder++,
        isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
        createdBy: req.user._id
      });
      createdSlides.push(slide);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one image/video file or provide a media URL.'
      });
    }

    res.status(201).json({
      success: true,
      message: `${createdSlides.length} hero slide(s) added successfully.`,
      slides: createdSlides
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to upload hero media.' });
  }
};

// @route  PUT /api/hero/:id
// @access Admin
const updateHeroSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ success: false, message: 'Hero slide not found.' });
    }

    const { title, isActive, displayOrder, mediaUrl, mediaType } = req.body;

    if (title !== undefined) slide.title = title;
    if (isActive !== undefined) {
      slide.isActive = isActive === true || isActive === 'true';
    }
    if (displayOrder !== undefined && !Number.isNaN(Number(displayOrder))) {
      slide.displayOrder = Number(displayOrder);
    }

    if (req.file) {
      removeUploadedFileIfLocal(slide.mediaUrl);
      slide.mediaUrl = `/uploads/${req.file.filename}`;
      slide.mediaType = req.file.mimetype && req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    } else if (mediaUrl !== undefined && mediaUrl.trim() && mediaUrl.trim() !== slide.mediaUrl) {
      removeUploadedFileIfLocal(slide.mediaUrl);
      slide.mediaUrl = mediaUrl.trim();
      slide.mediaType = mediaType === 'video' || /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(slide.mediaUrl)
        ? 'video'
        : 'image';
    }

    await slide.save();

    res.json({
      success: true,
      message: 'Hero slide updated successfully.',
      slide
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update hero slide.' });
  }
};

// @route  PUT /api/hero/reorder
// @access Admin
const reorderHeroSlides = async (req, res) => {
  try {
    const { slideOrders } = req.body;
    if (!Array.isArray(slideOrders)) {
      return res.status(400).json({ success: false, message: 'slideOrders array is required.' });
    }

    const bulkOps = slideOrders.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: Number(item.displayOrder) } }
      }
    }));

    if (bulkOps.length > 0) {
      await HeroSlide.bulkWrite(bulkOps);
    }

    res.json({
      success: true,
      message: 'Hero slide display order saved.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reorder hero slides.' });
  }
};

// @route  DELETE /api/hero/:id
// @access Admin
const deleteHeroSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ success: false, message: 'Hero slide not found.' });
    }

    removeUploadedFileIfLocal(slide.mediaUrl);
    await slide.deleteOne();

    res.json({
      success: true,
      message: 'Hero slide deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete hero slide.' });
  }
};

// @route  POST /api/hero/seed-defaults
// @access Admin
const seedDefaultHeroSlides = async (req, res) => {
  try {
    const existingUrls = new Set(
      (await HeroSlide.find({}, 'mediaUrl')).map((s) => s.mediaUrl)
    );

    const lastSlide = await HeroSlide.findOne().sort({ displayOrder: -1 });
    let nextOrder = lastSlide ? (lastSlide.displayOrder || 0) + 1 : 1;

    const toInsert = DEFAULT_HERO_SLIDES
      .filter((item) => !existingUrls.has(item.mediaUrl))
      .map((item) => ({
        ...item,
        displayOrder: nextOrder++,
        createdBy: req.user._id
      }));

    if (toInsert.length === 0) {
      return res.json({
        success: true,
        message: 'Default banners are already present.',
        slides: []
      });
    }

    const inserted = await HeroSlide.insertMany(toInsert);
    res.status(201).json({
      success: true,
      message: `Imported ${inserted.length} default hero banner(s).`,
      slides: inserted
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to seed default hero slides.' });
  }
};

module.exports = {
  getPublicHeroSlides,
  getAdminHeroSlides,
  createHeroSlides,
  updateHeroSlide,
  reorderHeroSlides,
  deleteHeroSlide,
  seedDefaultHeroSlides
};
