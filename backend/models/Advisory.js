import mongoose from 'mongoose';

const advisorySchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: [true, 'Please provide a country'],
      trim: true
    },
    riskLevel: {
      type: String,
      enum: ['Normal', 'Exercise Caution', 'High Risk', 'Do Not Travel'],
      default: 'Normal'
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    generalInfo: {
      type: String,
      required: true
    },
    safetyTips: [String],
    healthAdvisories: [String],
    embassyInfo: [
      {
        name: String,
        address: String,
        phone: String,
        website: String,
        coordinates: {
          type: { type: String, default: 'Point' },
          coordinates: [Number]
        }
      }
    ],
    emergencyContacts: {
      police: String,
      ambulance: String,
      fire: String
    },
    author: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

advisorySchema.index({ country: 1 });

const Advisory = mongoose.model('Advisory', advisorySchema);
export default Advisory;
