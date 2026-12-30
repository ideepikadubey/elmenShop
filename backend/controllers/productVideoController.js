const path = require('path');
const fs = require('fs');
const ProductVideo = require('../models/ProductVideo');

const MAX_PRODUCT_VIDEOS = 4;

const DEFAULT_PRODUCT_VIDEOS = [
  {
    title: 'Clean Whey Protein',
    subtitle: '100% Pure Whey Isolate & Concentrate Blend',
    badge: 'Best Seller',
    videoUrl: '/banner.mp4',
    posterUrl: '/protein (2).png',
    displayOrder: 1,
    isActive: true
  },
  {
    title: 'Wingman Pre-Workout',
    subtitle: 'Explosive Power, Extreme Strength & Muscle Pump',
    badge: 'High Energy',
    videoUrl: '/p2.mp4',
    posterUrl: '/preworkout.png',
    displayOrder: 2,
    isActive: true
  },
  {
    title: 'EL MEN Mass Gainer',
    subtitle: 'Maximum Muscle Building & High-Calorie Formula',
    badge: 'Mass Gain',
    videoUrl: '/p1.mp4',
    posterUrl: '/gainer.png',
    displayOrder: 3,
    isActive: true
  },
  {
    title: 'Daily Vitality & Recovery',
    subtitle: 'Essential Vitamins, Minerals & Joint Support',
    badge: 'Wellness',
    videoUrl: '/p3.mp4',
    posterUrl: '/fitfoods.png',
    displayOrder: 4,
    isActive: true
  }
];

const removeLocalMediaIfUploaded = (url) => {
  if (!url || (!url.startsWith('/uploads/insta-video-') && !url.startsWith('/uploads/insta-poster-'))) {
    return;
  }
  const filename = path.basename(url);
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.warn('Could not delete local insta video media:', err.message);
    }
  }
};

const cleanupUploadedFilesOnError = (files) => {
  if (!files) return;
  const all = [...(files.video || []), ...(files.poster || [])];
  for (const f of all) {
    if (f && f.path && fs.existsSync(f.path)) {
      try {
        fs.unlinkSync(f.path);
      } catch {}
    }
  }
};

// @route  GET /api/product-videos
// @access Public
const getPublicProductVideos = async (req, res) => {
  try {
    const videos = await ProductVideo.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .limit(MAX_PRODUCT_VIDEOS);

    res.json({
      success: true,
      count: videos.length,
      videos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load product videos.' });
  }
};

// @route  GET /api/product-videos/admin
// @access Admin
const getAdminProductVideos = async (req, res) => {
  try {
    const videos = await ProductVideo.find()
      .sort({ displayOrder: 1, createdAt: 1 });

    res.json({
      success: true,
      count: videos.length,
      maxAllowed: MAX_PRODUCT_VIDEOS,
      videos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load product videos.' });
  }
};

// @route  POST /api/product-videos
// @access Admin
const createProductVideo = async (req, res) => {
  try {
    const existingCount = await ProductVideo.countDocuments();
    if (existingCount >= MAX_PRODUCT_VIDEOS) {
      cleanupUploadedFilesOnError(req.files);
      return res.status(400).json({
        success: false,
        message: `At most ${MAX_PRODUCT_VIDEOS} Instagram videos are allowed. Please edit/replace or delete an existing video first.`
      });
    }

    const { title, subtitle = '', badge = 'Featured', videoUrl, posterUrl = '', isActive } = req.body;
    const videoFile = req.files?.video?.[0];
    const posterFile = req.files?.poster?.[0];

    const resolvedVideoUrl = videoFile ? `/uploads/${videoFile.filename}` : (videoUrl ? videoUrl.trim() : '');
    const resolvedPosterUrl = posterFile ? `/uploads/${posterFile.filename}` : (posterUrl ? posterUrl.trim() : '');

    if (!resolvedVideoUrl) {
      cleanupUploadedFilesOnError(req.files);
      return res.status(400).json({
        success: false,
        message: 'Please upload a video file or provide a video URL.'
      });
    }

    if (!title || !title.trim()) {
      cleanupUploadedFilesOnError(req.files);
      return res.status(400).json({
        success: false,
        message: 'Video title is required.'
      });
    }

    const lastVideo = await ProductVideo.findOne().sort({ displayOrder: -1 });
    const nextOrder = lastVideo ? (lastVideo.displayOrder || 0) + 1 : 1;

    const video = await ProductVideo.create({
      title: title.trim(),
      subtitle: subtitle.trim(),
      badge: badge.trim() || 'Featured',
      videoUrl: resolvedVideoUrl,
      posterUrl: resolvedPosterUrl,
      displayOrder: nextOrder,
      isActive: isActive !== undefined ? isActive === true || isActive === 'true' : true,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Instagram video added successfully.',
      video
    });
  } catch (error) {
    cleanupUploadedFilesOnError(req.files);
    res.status(500).json({ success: false, message: error.message || 'Failed to upload Instagram video.' });
  }
};

// @route  PUT /api/product-videos/:id
// @access Admin
const updateProductVideo = async (req, res) => {
  try {
    const video = await ProductVideo.findById(req.params.id);
    if (!video) {
      cleanupUploadedFilesOnError(req.files);
      return res.status(404).json({ success: false, message: 'Video slot not found.' });
    }

    const { title, subtitle, badge, isActive, displayOrder, videoUrl, posterUrl } = req.body;
    const videoFile = req.files?.video?.[0];
    const posterFile = req.files?.poster?.[0];

    if (title !== undefined && title.trim()) video.title = title.trim();
    if (subtitle !== undefined) video.subtitle = subtitle.trim();
    if (badge !== undefined) video.badge = badge.trim() || 'Featured';
    if (isActive !== undefined) {
      video.isActive = isActive === true || isActive === 'true';
    }
    if (displayOrder !== undefined && !Number.isNaN(Number(displayOrder))) {
      video.displayOrder = Number(displayOrder);
    }

    if (videoFile) {
      removeLocalMediaIfUploaded(video.videoUrl);
      video.videoUrl = `/uploads/${videoFile.filename}`;
    } else if (videoUrl !== undefined && videoUrl.trim() && videoUrl.trim() !== video.videoUrl) {
      removeLocalMediaIfUploaded(video.videoUrl);
      video.videoUrl = videoUrl.trim();
    }

    if (posterFile) {
      removeLocalMediaIfUploaded(video.posterUrl);
      video.posterUrl = `/uploads/${posterFile.filename}`;
    } else if (posterUrl !== undefined && posterUrl.trim() !== video.posterUrl) {
      removeLocalMediaIfUploaded(video.posterUrl);
      video.posterUrl = posterUrl.trim();
    }

    await video.save();

    res.json({
      success: true,
      message: 'Instagram video updated successfully.',
      video
    });
  } catch (error) {
    cleanupUploadedFilesOnError(req.files);
    res.status(500).json({ success: false, message: error.message || 'Failed to update Instagram video.' });
  }
};

// @route  PUT /api/product-videos/reorder
// @access Admin
const reorderProductVideos = async (req, res) => {
  try {
    const { videoOrders } = req.body;
    if (!Array.isArray(videoOrders)) {
      return res.status(400).json({ success: false, message: 'videoOrders array is required.' });
    }

    const bulkOps = videoOrders.slice(0, MAX_PRODUCT_VIDEOS).map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: Number(item.displayOrder) } }
      }
    }));

    if (bulkOps.length > 0) {
      await ProductVideo.bulkWrite(bulkOps);
    }

    res.json({
      success: true,
      message: 'Instagram video order saved.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reorder Instagram videos.' });
  }
};

// @route  DELETE /api/product-videos/:id
// @access Admin
const deleteProductVideo = async (req, res) => {
  try {
    const video = await ProductVideo.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video slot not found.' });
    }

    removeLocalMediaIfUploaded(video.videoUrl);
    removeLocalMediaIfUploaded(video.posterUrl);
    await video.deleteOne();

    res.json({
      success: true,
      message: 'Instagram video deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete Instagram video.' });
  }
};

// @route  POST /api/product-videos/seed-defaults
// @access Admin
const seedDefaultProductVideos = async (req, res) => {
  try {
    const existingCount = await ProductVideo.countDocuments();
    if (existingCount >= MAX_PRODUCT_VIDEOS) {
      return res.status(400).json({
        success: false,
        message: `Already at maximum (${MAX_PRODUCT_VIDEOS}) Instagram videos.`
      });
    }

    const existingUrls = new Set(
      (await ProductVideo.find({}, 'videoUrl')).map((v) => v.videoUrl)
    );

    const remainingSlots = MAX_PRODUCT_VIDEOS - existingCount;
    const lastVideo = await ProductVideo.findOne().sort({ displayOrder: -1 });
    let nextOrder = lastVideo ? (lastVideo.displayOrder || 0) + 1 : 1;

    const toInsert = DEFAULT_PRODUCT_VIDEOS
      .filter((item) => !existingUrls.has(item.videoUrl))
      .slice(0, remainingSlots)
      .map((item) => ({
        ...item,
        displayOrder: nextOrder++,
        createdBy: req.user._id
      }));

    if (toInsert.length === 0) {
      return res.json({
        success: true,
        message: 'Default Instagram videos are already loaded.',
        videos: []
      });
    }

    const inserted = await ProductVideo.insertMany(toInsert);
    res.status(201).json({
      success: true,
      message: `Imported ${inserted.length} default Instagram video(s).`,
      videos: inserted
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to import default Instagram videos.' });
  }
};

module.exports = {
  getPublicProductVideos,
  getAdminProductVideos,
  createProductVideo,
  updateProductVideo,
  reorderProductVideos,
  deleteProductVideo,
  seedDefaultProductVideos
};
