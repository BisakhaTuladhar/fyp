import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['cultural_post', 'story_capsule'],
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    content: {
      type: String,
      required: [true, 'Please add content'],
      maxlength: [5000, 'Content cannot exceed 5000 characters']
    },
    media: [
      {
        url: { type: String, required: true },
        type: {
          type: String,
          enum: ['image', 'video', 'audio'],
          required: true
        },
        caption: { type: String, maxlength: 200 }
      }
    ],
    tags: {
      type: [String],
      index: true
    },
    location: {
      city: String,
      country: String
    },
    likes: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
      }
    ],
    likeCount: {
      type: Number,
      default: 0
    },
    commentCount: {
      type: Number,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster feed queries
postSchema.index({ type: 1, createdAt: -1 });
postSchema.index({ 'location.country': 1 });

const Post = mongoose.model('Post', postSchema);
export default Post;
