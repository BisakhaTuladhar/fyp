import Profile from '../models/Profile.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';

// @desc    Get current user's profile
// @route   GET /api/profiles/me
// @access  Private
export const getMyProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate('user', ['name', 'email', 'role']);

    if (!profile) {
      return next(new AppError('There is no profile for this user', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user's profile
// @route   PUT /api/profiles/me
// @access  Private
export const updateMyProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar, location, languages, interests, socialLinks } = req.body;

    // Update username if provided
    if (name) {
      await User.findByIdAndUpdate(req.user.id, { name }, { new: true, runValidators: true });
    }

    // Build profile object
    const profileFields = {};
    if (bio !== undefined) profileFields.bio = bio;
    if (avatar !== undefined) profileFields.avatar = avatar;
    if (location !== undefined) profileFields.location = location;
    if (languages !== undefined) profileFields.languages = Array.isArray(languages) ? languages : (languages ? languages.split(',').map(l => l.trim()) : []);
    if (interests !== undefined) profileFields.interests = Array.isArray(interests) ? interests : (interests ? interests.split(',').map(i => i.trim()) : []);
    if (socialLinks !== undefined) profileFields.socialLinks = socialLinks;

    let profile = await Profile.findOne({ user: req.user.id });

    if (profile) {
      // Update
      profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $set: profileFields },
        { new: true, runValidators: true }
      ).populate('user', ['name', 'email']);

      return res.status(200).json({
        success: true,
        data: profile
      });
    }

    // Create (shouldn't happen since authController creates empty one, but just in case)
    profileFields.user = req.user.id;
    profile = await Profile.create(profileFields);

    res.status(201).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get profile by user ID
// @route   GET /api/profiles/:userId
// @access  Public
export const getProfileByUserId = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId }).populate('user', ['name', 'email', 'role', 'followers', 'following']);

    if (!profile) {
      return next(new AppError('Profile not found', 404));
    }

    // Add counts to the data
    const profileData = profile.toObject();
    profileData.followersCount = profile.user.followers?.length || 0;
    profileData.followingCount = profile.user.following?.length || 0;

    res.status(200).json({
      success: true,
      data: profileData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Follow a user
// @route   POST /api/profiles/:userId/follow
// @access  Private
export const followUser = async (req, res, next) => {
  try {
    if (req.params.userId === req.user.id) {
      return next(new AppError('You cannot follow yourself', 400));
    }

    const userToFollow = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow) {
      return next(new AppError('User not found', 404));
    }

    // Check if already following
    if (currentUser.following.includes(req.params.userId)) {
      return next(new AppError('Already following this user', 400));
    }

    // Update current user's following
    currentUser.following.push(req.params.userId);
    await currentUser.save();

    // Update target user's followers
    userToFollow.followers.push(req.user.id);
    await userToFollow.save();

    // Create notification
    await Notification.create({
      recipient: req.params.userId,
      sender: req.user.id,
      type: 'follow',
      message: `${currentUser.name} started following you`,
      link: `/profiles/${req.user.id}`
    });

    res.status(200).json({
      success: true,
      message: 'User followed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unfollow a user
// @route   POST /api/profiles/:userId/unfollow
// @access  Private
export const unfollowUser = async (req, res, next) => {
  try {
    const userToUnfollow = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user.id);

    if (!userToUnfollow) {
      return next(new AppError('User not found', 404));
    }

    // Remove from following
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== req.params.userId
    );
    await currentUser.save();

    // Remove from followers
    userToUnfollow.followers = userToUnfollow.followers.filter(
      id => id.toString() !== req.user.id
    );
    await userToUnfollow.save();

    res.status(200).json({
      success: true,
      message: 'User unfollowed successfully'
    });
  } catch (error) {
    next(error);
  }
};
