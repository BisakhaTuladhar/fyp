import Post from '../models/Post.js';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// @desc    Create post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res, next) => {
  try {
    const { type, title, content, media, tags, location } = req.body;

    const post = await Post.create({
      author: req.user.id,
      type,
      title,
      content,
      media,
      tags,
      location
    });

    res.status(201).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (public, paginated, filtered, sorted)
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res, next) => {
  try {
    let query;
    const reqQuery = { ...req.query, isPublished: true, moderationStatus: { $ne: 'rejected' } };

    // Fields to exclude from normal map
    const removeFields = ['sort', 'page', 'limit', 'country', 'following'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Handle country natively
    if (req.query.country) {
      reqQuery['location.country'] = { $regex: req.query.country, $options: 'i' };
    }
    
    // Handle following filter (Personalized Feed) - Requires Auth
    if (req.query.following === 'true' && req.user) {
      const currentUser = await User.findById(req.user.id);
      if (currentUser && currentUser.following && currentUser.following.length > 0) {
        reqQuery.author = { $in: currentUser.following };
      } else {
        // If following none, return nothing for this filter
        reqQuery.author = { $in: [] };
      }
    }

    // Convert tags to array if string
    if (reqQuery.tags) {
      const tagsArray = reqQuery.tags.split(',');
      reqQuery.tags = { $in: tagsArray };
    }

    query = Post.find(reqQuery).populate('author', 'name avatar');

    // Sort
    if (req.query.sort) {
      switch(req.query.sort) {
        case 'popular': query = query.sort('-likeCount -commentCount'); break;
        case 'featured': query = query.sort('-isFeatured -createdAt'); break;
        case 'newest': query = query.sort('-createdAt'); break;
        default: query = query.sort('-createdAt');
      }
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    query = query.skip(startIndex).limit(limit);

    const results = await query;
    const total = await Post.countDocuments(reqQuery);

    res.status(200).json({
      success: true,
      count: results.length,
      total,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
export const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name avatar bio');

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Make sure user is post owner
    if (post.author.toString() !== req.user.id) {
      return next(new AppError('User not authorized to update this post', 401));
    }

    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Make sure user is post owner or admin
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('User not authorized to delete this post', 401));
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle like on post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Check if the post has already been liked
    const isLiked = post.likes.includes(req.user.id);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user.id);
      post.likeCount -= 1;
    } else {
      post.likes.push(req.user.id);
      post.likeCount += 1;
    }

    await post.save();

    res.status(200).json({
      success: true,
      data: post.likes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Personalized Feed
// @route   GET /api/posts/feed
// @access  Private
export const getFeed = async (req, res, next) => {
  try {
    const userProfile = await Profile.findOne({ user: req.user.id });
    
    // Identify user's interests or default to matching everything
    let interests = [];
    if (userProfile && userProfile.interests && userProfile.interests.length > 0) {
      interests = userProfile.interests;
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Filter by matching Interests. (In a real app, this would also include "followed users")
    const queryObj = {
      isPublished: true,
      moderationStatus: { $ne: 'rejected' }
    };
    
    if (interests.length > 0) {
      queryObj.tags = { $in: interests };
    }

    const total = await Post.countDocuments(queryObj);
    const posts = await Post.find(queryObj)
      .sort('-createdAt')
      .skip(startIndex)
      .limit(limit)
      .populate('author', 'name avatar');

    // If feed is empty based on interests, fallback to general popular posts
    if (posts.length === 0) {
      const fallbackPosts = await Post.find({ isPublished: true })
        .sort('-likeCount -createdAt')
        .skip(startIndex)
        .limit(limit)
        .populate('author', 'name avatar');
        
      return res.status(200).json({
        success: true,
        count: fallbackPosts.length,
        isFallback: true,
        pagination: { page, limit },
        data: fallbackPosts
      });
    }

    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: posts
    });
  } catch (error) {
    next(error);
  }
};
