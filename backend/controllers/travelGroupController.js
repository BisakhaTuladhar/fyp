import TravelGroup from '../models/TravelGroup.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// @desc    Get all travel groups
// @route   GET /api/travel-groups
// @access  Public
export const getTravelGroups = async (req, res, next) => {
  try {
    const groups = await TravelGroup.find({ status: 'open' })
      .populate('creator', 'name avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a travel group request
// @route   POST /api/travel-groups
// @access  Private
export const createTravelGroup = async (req, res, next) => {
  try {
    req.body.creator = req.user.id;
    req.body.members = [req.user.id];

    const group = await TravelGroup.create(req.body);

    res.status(201).json({
      success: true,
      data: group
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Join a travel group
// @route   POST /api/travel-groups/:id/join
// @access  Private
export const joinTravelGroup = async (req, res, next) => {
  try {
    const group = await TravelGroup.findById(req.params.id);

    if (!group) {
      return next(new AppError('Travel group not found', 404));
    }

    if (group.members.includes(req.user.id)) {
      return next(new AppError('Already a member of this group', 400));
    }

    if (group.members.length >= group.maxParticipants) {
      return next(new AppError('Group is already full', 400));
    }

    group.members.push(req.user.id);
    
    // Update status if full
    if (group.members.length === group.maxParticipants) {
      group.status = 'ready';
    } else if (group.status === 'open') {
      group.status = 'forming';
    }

    await group.save();

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave a travel group
// @route   POST /api/travel-groups/:id/leave
// @access  Private
export const leaveTravelGroup = async (req, res, next) => {
  try {
    const group = await TravelGroup.findById(req.params.id);

    if (!group) {
      return next(new AppError('Travel group not found', 404));
    }

    if (!group.members.includes(req.user.id)) {
      return next(new AppError('You are not a member of this group', 400));
    }

    if (group.creator.toString() === req.user.id) {
      return next(new AppError('Creator cannot leave, delete the group instead', 400));
    }

    group.members = group.members.filter(m => m.toString() !== req.user.id);
    
    if (group.members.length < group.maxParticipants && group.status === 'ready') {
      group.status = 'forming';
    }

    await group.save();

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a user to a travel group (Admin or Guide Creator only)
// @route   POST /api/travel-groups/:id/add-member
// @access  Private (Admin/Guide)
export const addMemberToGroup = async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return next(new AppError('Please provide a user ID to add', 400));
    }

    const group = await TravelGroup.findById(req.params.id);

    if (!group) {
      return next(new AppError('Travel group not found', 404));
    }

    // Authorization: Admin or Group Creator
    const isAdmin = req.user.role === 'admin';
    const isCreator = group.creator.toString() === req.user.id;

    if (!isAdmin && !isCreator) {
      return next(new AppError('Not authorized to add members to this group. Only Admins or the Group Creator can do this.', 403));
    }

    // Check if target user exists
    const userToAdd = await User.findById(userId);
    if (!userToAdd) {
      return next(new AppError('User to add not found', 404));
    }

    // Check if duplicate
    if (group.members.includes(userId)) {
      return next(new AppError('User is already a member of this group', 400));
    }

    // Check capacity
    if (group.members.length >= group.maxParticipants) {
      return next(new AppError('Group is already full', 400));
    }

    // Add member
    group.members.push(userId);
    
    // Update status if full
    if (group.members.length === group.maxParticipants) {
      group.status = 'ready';
    } else if (group.status === 'open') {
      group.status = 'forming';
    }

    await group.save();

    res.status(200).json({
      success: true,
      message: `Successfully added ${userToAdd.name} to the group`,
      data: group
    });
  } catch (error) {
    next(error);
  }
};
