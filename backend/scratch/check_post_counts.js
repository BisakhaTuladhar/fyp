import mongoose from 'mongoose';
import dotenv from 'dotenv';
import '../models/Post.js'; // Ensure model is registered

dotenv.config();

const countPosts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const Post = mongoose.model('Post');
    const counts = await Post.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    console.log('Post counts by type:', JSON.stringify(counts, null, 2));
    
    const allPosts = await Post.countDocuments({});
    console.log('Total posts:', allPosts);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

countPosts();
