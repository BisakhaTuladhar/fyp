import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a challenge title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a description']
    },
    type: {
      type: String,
      enum: ['cultural', 'adventure', 'educational', 'creative'],
      default: 'cultural'
    },
    points: {
      type: Number,
      default: 10
    },
    startDate: Date,
    endDate: Date,
    participants: [
      {
        user: {
          type: mongoose.Schema.ObjectId,
          ref: 'User'
        },
        completedAt: Date,
        proofUrl: String, // Evidence of completion e.g., photo
        status: {
          type: String,
          enum: ['joined', 'submitted', 'verified', 'rejected'],
          default: 'joined'
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

const Challenge = mongoose.model('Challenge', challengeSchema);
export default Challenge;
