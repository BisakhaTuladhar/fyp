import StoryCapsule from '../models/StoryCapsule.js';
import AppError from '../utils/AppError.js';

// @desc    Get all story capsules
// @route   GET /api/stories
// @access  Public
export const getStories = async (req, res, next) => {
  try {
    const stories = await StoryCapsule.find({ isArchived: false })
      .populate('author', 'name avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: stories.length,
      data: stories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single story capsule
// @route   GET /api/stories/:id
// @access  Public
export const getStory = async (req, res, next) => {
  try {
    const story = await StoryCapsule.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate('author', 'name avatar');

    if (!story) {
      return next(new AppError('No story found with that ID', 404));
    }

    res.status(200).json({
      success: true,
      data: story
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new story capsule
// @route   POST /api/stories
// @access  Private
export const createStory = async (req, res, next) => {
  try {
    req.body.author = req.user.id;

    const story = await StoryCapsule.create(req.body);

    res.status(201).json({
      success: true,
      data: story
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update story capsule
// @route   PUT /api/stories/:id
// @access  Private/Admin
export const updateStory = async (req, res, next) => {
  try {
    let story = await StoryCapsule.findById(req.params.id);

    if (!story) {
      return next(new AppError('No story found with that ID', 404));
    }

    // Make sure user is story author or admin
    if (story.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update this story', 401));
    }

    story = await StoryCapsule.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: story
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete story capsule
// @route   DELETE /api/stories/:id
// @access  Private/Admin
export const deleteStory = async (req, res, next) => {
  try {
    const story = await StoryCapsule.findById(req.params.id);

    if (!story) {
      return next(new AppError('No story found with that ID', 404));
    }

    // Make sure user is story author or admin
    if (story.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete this story', 401));
    }

    await story.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
