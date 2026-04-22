import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    organizer: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide an event description'],
      maxlength: [3000, 'Description cannot exceed 3000 characters']
    },
    type: {
      type: String,
      enum: ['workshop', 'tour', 'cultural_exchange', 'virtual_meetup', 'festival'],
      required: true
    },
    media: [
      {
        url: { type: String, required: true },
        type: { type: String, required: true }
      }
    ],
    location: {
      venue: String,
      city: String,
      country: String,
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number], // [lng, lat]
          default: [0, 0]
        }
      },
      isVirtual: { type: Boolean, default: false },
      virtualLink: { type: String }
    },
    date: {
      start: { type: Date, required: true },
      end: { type: Date, required: true }
    },
    capacity: {
      max: { type: Number, required: true },
      current: { type: Number, default: 0 }
    },
    attendees: [
      {
        userId: { type: mongoose.Schema.ObjectId, ref: 'User' },
        status: { type: String, enum: ['registered', 'attended', 'cancelled'], default: 'registered' },
        registeredAt: { type: Date, default: Date.now }
      }
    ],
    price: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
      isFree: { type: Boolean, default: true }
    },
    tags: [String],
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming'
    }
  },
  {
    timestamps: true
  }
);

// 2dsphere index for geo search on event coordinates
eventSchema.index({ 'location.coordinates': '2dsphere' });
eventSchema.index({ 'date.start': 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;
