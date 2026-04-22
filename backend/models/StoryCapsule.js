import mongoose from 'mongoose';

const storyCapsuleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: ['folklore', 'tradition', 'music', 'dance', 'cuisine', 'crafts', 'other']
    },
    contentUrl: {
      type: String, // URL to audio/video/image
    },
    contentType: {
      type: String,
      enum: ['video', 'audio', 'image', 'text'],
      default: 'text'
    },
    author: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    location: {
      city: String,
      country: String
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    tags: [String],
    viewCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const StoryCapsule = mongoose.model('StoryCapsule', storyCapsuleSchema);
export default StoryCapsule;
