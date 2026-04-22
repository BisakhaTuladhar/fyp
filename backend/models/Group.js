import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a group name'],
      unique: true,
      trim: true,
      maxlength: [100, 'Group name cannot be more than 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    category: {
      type: String, // e.g., 'Art', 'History', 'Food', 'Hiking'
      required: true
    },
    avatar: String,
    coverImage: String,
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
    isPrivate: {
      type: Boolean,
      default: false
    },
    location: {
      city: String,
      country: String
    }
  },
  {
    timestamps: true
  }
);

const Group = mongoose.model('Group', groupSchema);
export default Group;
