import * as recommendationService from '../services/recommendationService.js';
import UserPreference from '../models/UserPreference.js';
import AppError from '../utils/AppError.js';

// @desc    Get personalized guide recommendations
// @route   GET /api/recommendations/guides
// @access  Private
export const getRecommendedGuides = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const guides = await recommendationService.getGuideRecommendations(req.user.id, limit);

    res.status(200).json({
      success: true,
      count: guides.length,
      data: guides
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personalized post recommendations (Feed)
// @route   GET /api/recommendations/posts
// @access  Private
export const getRecommendedPosts = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;
    const posts = await recommendationService.getPostRecommendations(req.user.id, limit);

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get similar guides
// @route   GET /api/recommendations/guides/:id/similar
// @access  Public
export const getSimilarGuides = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 5;
    const guides = await recommendationService.getSimilarGuides(req.params.id, limit);

    res.status(200).json({
      success: true,
      count: guides.length,
      data: guides
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Track user interaction (view, click)
// @route   POST /api/recommendations/track
// @access  Private
export const trackInteraction = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.body;

    if (!itemType || !itemId) {
      return next(new AppError('Please provide itemType and itemId', 400));
    }

    await recommendationService.trackInteraction(req.user.id, itemType, itemId);

    res.status(200).json({
      success: true,
      data: 'Interaction tracked'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user preferences
// @route   PUT /api/recommendations/preferences
// @access  Private
export const updatePreferences = async (req, res, next) => {
  try {
    let prefs = await UserPreference.findOne({ userId: req.user.id });

    if (!prefs) {
      req.body.userId = req.user.id;
      prefs = await UserPreference.create(req.body);
    } else {
      prefs = await UserPreference.findOneAndUpdate(
        { userId: req.user.id },
        req.body,
        { new: true, runValidators: true }
      );
    }

    res.status(200).json({
      success: true,
      data: prefs
    });
  } catch (error) {
    next(error);
  }
};
