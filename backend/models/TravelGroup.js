import mongoose from 'mongoose';

const travelGroupSchema = new mongoose.Schema(
  {
    destination: {
      type: String,
      required: [true, 'Please provide a destination'],
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    maxParticipants: {
      type: Number,
      default: 10
    },
    creator: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    members: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
      }
    ],
    status: {
      type: String,
      enum: ['open', 'forming', 'ready', 'completed', 'cancelled'],
      default: 'open'
    },
    interests: [String],
    budgetLevel: {
      type: String,
      enum: ['budget', 'moderate', 'luxury'],
      default: 'moderate'
    }
  },
  {
    timestamps: true
  }
);

const TravelGroup = mongoose.model('TravelGroup', travelGroupSchema);
export default TravelGroup;
