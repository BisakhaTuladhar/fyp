import mongoose from 'mongoose';

const safetyAlertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    bookingId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Booking'
    },
    type: {
      type: String,
      enum: ['sos', 'check_in', 'location_share'],
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'acknowledged', 'resolved', 'false_alarm'],
      default: 'active',
      index: true
    },
    location: {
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
      },
      address: String,
      accuracy: Number // in meters
    },
    message: String,
    notifiedContacts: [
      {
        contactId: {
          type: mongoose.Schema.ObjectId,
          ref: 'EmergencyContact'
        },
        notifiedAt: { type: Date, default: Date.now },
        method: { type: String, enum: ['sms', 'email', 'push'], default: 'sms' }
      }
    ],
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

safetyAlertSchema.index({ 'location.coordinates': '2dsphere' });
safetyAlertSchema.index({ createdAt: -1 });

const SafetyAlert = mongoose.model('SafetyAlert', safetyAlertSchema);
export default SafetyAlert;
