import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const fixUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const users = await User.find({ username: { $exists: false } });
    console.log(`Found ${users.length} users without username.`);

    for (const user of users) {
      // Generate a username from name
      let baseUsername = user.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
      if (!baseUsername) baseUsername = 'user';
      
      let username = baseUsername;
      let count = 1;
      
      // Ensure uniqueness
      while (await User.findOne({ username })) {
        username = `${baseUsername}${count}`;
        count++;
      }
      
      user.username = username;
      await user.save({ validateBeforeSave: false }); // Skip validation if other required fields are missing temporarily
      console.log(`Updated user ${user.email} with username: ${username}`);
    }

    console.log('Finished updating users.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

fixUsers();
