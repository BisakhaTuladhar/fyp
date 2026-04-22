import mongoose from 'mongoose';

const userPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    interests: {
      type: [String],
      default: []
    },
    preferredLanguages: {
      type: [String],
      default: []
    },
    preferredLocations: [
      {
        city: String,
        country: String
      }
    ],
    budgetRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 1000 },
      currency: { type: String, default: 'USD' }
    },
    viewHistory: [
      {
        itemType: { type: String, enum: ['guide', 'post', 'event'] },
        itemId: { type: mongoose.Schema.ObjectId },
        viewedAt: { type: Date, default: Date.now }
      }
    ],
    bookingHistory: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'GuideProfile' // Using GuideProfile ref as requested implicitly or guideId (User ref)
      }
    ],
    likedTags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);
export default UserPreference;
