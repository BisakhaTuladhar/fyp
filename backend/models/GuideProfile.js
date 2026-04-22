import mongoose from 'mongoose';

const guideProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot be more than 500 characters']
    },
    expertise: {
      type: [String],
      enum: ['cooking', 'history', 'hiking', 'art', 'music', 'photography', 'food', 'nightlife', 'culture', 'nature'] // Added a few common ones
    },
    languages: [
      {
        language: { type: String, required: true },
        proficiency: {
          type: String,
          enum: ['basic', 'conversational', 'fluent', 'native'],
          required: true
        }
      }
    ],
    location: {
      // GeoJSON Point
      city: String,
      country: String,
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          default: [0, 0]
        }
      }
    },
    availability: [
      {
        dayOfWeek: { type: Number, min: 0, max: 6 }, // 0=Sunday, 6=Saturday
        startTime: String, // HH:MM
        endTime: String    // HH:MM
      }
    ],
    pricing: {
      hourlyRate: { type: Number },
      currency: { type: String, default: 'USD' },
      minimumHours: { type: Number, default: 1 }
    },
    gallery: {
      type: [String],
      validate: [arrayLimit, 'Exceeds the limit of 10 images']
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    verificationDocuments: [String],
    averageRating: {
      type: Number,
      min: [0, 'Rating must be at least 0'],
      max: [5, 'Rating must can not be more than 5'],
      default: 0
    },
    totalReviews: { type: Number, default: 0 },
    totalBookings: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

// 2dsphere index for geospatial querying
guideProfileSchema.index({ 'location.coordinates': '2dsphere' });

function arrayLimit(val) {
  return val.length <= 10;
}

const GuideProfile = mongoose.model('GuideProfile', guideProfileSchema);
export default GuideProfile;
