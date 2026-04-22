import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    travelerId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    guideId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    guideProfileId: {
      type: mongoose.Schema.ObjectId,
      ref: 'GuideProfile',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    startTime: {
      type: String, // HH:MM
      required: true
    },
    endTime: {
      type: String, // HH:MM
      required: true
    },
    duration: {
      type: Number, // in hours
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'],
      default: 'pending'
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded', 'partial_refund'],
      default: 'unpaid'
    },
    paymentId: {
      type: String // external payment reference
    },
    cancellation: {
      cancelledBy: {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
      },
      reason: { type: String },
      cancelledAt: { type: Date },
      refundAmount: { type: Number, default: 0 }
    },
    meetingPoint: {
      address: { type: String, required: true },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number],
          default: [0, 0]
        }
      },
      notes: { type: String, maxlength: 500 }
    },
    specialRequests: {
      type: String,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

// Geo index on meeting point
bookingSchema.index({ 'meetingPoint.coordinates': '2dsphere' });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
