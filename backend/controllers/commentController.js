import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';

// @desc    Add comment
// @route   POST /api/posts/:postId/comments
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const postId = req.params.postId || req.body.postId || req.body.post;

    if (!postId) {
      return next(new AppError('Post ID is required to comment', 400));
    }

    const post = await Post.findById(postId);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    const { content, parentComment } = req.body;

    // Optional: Validate if parentComment exists and belongs to the same post
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent || parent.postId.toString() !== postId.toString()) {
        return next(new AppError('Invalid parent comment', 400));
      }
    }

    const comment = await Comment.create({
      postId,
      author: req.user.id,
      content,
      parentComment: parentComment || null
    });

    // Increment comment count on post
    post.commentCount += 1;
    await post.save();

    await comment.populate('author', 'name avatar');

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comments for a post
// @route   GET /api/posts/:postId/comments
// @access  Public
export const getComments = async (req, res, next) => {
  try {
    const postId = req.params.postId || req.query.postId || req.query.post;

    if (!postId) {
        return next(new AppError('Post ID is required to fetch comments', 400));
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;

    const queryObj = { postId };

    const total = await Comment.countDocuments(queryObj);
    const comments = await Comment.find(queryObj)
      .sort('createdAt')
      .skip(startIndex)
      .limit(limit)
      .populate('author', 'name avatar')
      .lean(); // Faster for reshaping data

    // To handle nesting natively, we can sort them client-side or parse them server-side here.
    // For simplicity, we just return flat list and client can construct threads using `parentComment`

    res.status(200).json({
      success: true,
      count: comments.length,
      total,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: comments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    // Check ownership
    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete comment', 401));
    }

    const post = await Post.findById(comment.postId);
    if (post && post.commentCount > 0) {
      post.commentCount -= 1;
      await post.save();
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle like on comment
// @route   POST /api/comments/:id/like
// @access  Private
export const toggleCommentLike = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    const isLiked = comment.likes.includes(req.user.id);

    if (isLiked) {
      comment.likes = comment.likes.filter(id => id.toString() !== req.user.id);
      comment.likeCount -= 1;
    } else {
      comment.likes.push(req.user.id);
      comment.likeCount += 1;
    }

    await comment.save();

    res.status(200).json({
      success: true,
      data: comment.likes
    });
  } catch (error) {
    next(error);
  }
};
