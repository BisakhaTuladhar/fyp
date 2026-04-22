import User from '../models/User.js';
import Profile from '../models/Profile.js';
import GuideProfile from '../models/GuideProfile.js';
import Post from '../models/Post.js';
import Event from '../models/Event.js';
import SafetyAlert from '../models/SafetyAlert.js';
import Booking from '../models/Booking.js';
import AppError from '../utils/AppError.js';
import * as analyticsService from '../services/analyticsService.js';
import * as trelloService from '../services/trelloService.js';

// ======================== USER MANAGEMENT ========================

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const { role, search, sort = '-createdAt', page = 1, limit = 20 } = req.query;
    const queryObj = {};

    if (role) queryObj.role = role;
    if (search) {
      queryObj.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const startIndex = (Number(page) - 1) * Number(limit);

    const total = await User.countDocuments(queryObj);
    const users = await User.find(queryObj)
      .sort(sort)
      .skip(startIndex)
      .limit(Number(limit))
      .select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      },
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complete user details
// @route   GET /api/admin/users/:id
// @access  Private/Admin
export const getUserDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return next(new AppError('User not found', 404));

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Enable/Disable user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    
    // Example: status or isActive toggle can be defined locally if we added isActive to schema
    // Otherwise rely on roles or soft delete logic over a status map
    user.isActive = req.body.isActive !== undefined ? req.body.isActive : user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Soft Delete User
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    // Delete action physically removes them in this context or soft-deletes depending on setup
    await User.findByIdAndDelete(req.params.id);
    // Also cleanup Profile
    await Profile.findOneAndDelete({ user: req.params.id });
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user
// @route   POST /api/admin/users
// @access  Private/Admin
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError('User already exists', 400));
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'traveler'
    });

    // Create a profile for the user
    await Profile.create({ user: user._id });

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user details
// @route   PATCH /api/admin/users/:id
// @access  Private/Admin
export const updateUser = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;

    // Handle password if shared in this route (optional, usually separate)
    if (req.body.password) {
      user.password = req.body.password;
    }

    await user.save();

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};


// ======================== GUIDE VERIFICATION ========================

// @desc    List pending verification guides
// @route   GET /api/admin/guides/pending
// @access  Private/Admin
export const getPendingGuides = async (req, res, next) => {
  try {
    const guides = await GuideProfile.find({ verificationStatus: 'pending' })
      .populate('userId', 'name email avatar');

    res.status(200).json({
      success: true,
      count: guides.length,
      data: guides
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Guide Documents
// @route   GET /api/admin/guides/:id/documents
// @access  Private/Admin
export const getGuideDocuments = async (req, res, next) => {
  try {
    const guide = await GuideProfile.findById(req.params.id);
    if(!guide) return next(new AppError('Guide not found', 404));

    res.status(200).json({
      success: true,
      data: guide.verificationDocuments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve Guide
// @route   PATCH /api/admin/guides/:id/verify
// @access  Private/Admin
export const verifyGuide = async (req, res, next) => {
  try {
    const guide = await GuideProfile.findById(req.params.id);
    if(!guide) return next(new AppError('Guide not found', 404));

    guide.verificationStatus = 'verified';
    guide.isVerified = true;
    await guide.save();

    // Promote User Role
    await User.findByIdAndUpdate(guide.userId, { role: 'guide' }, { runValidators: true });

    res.status(200).json({
      success: true,
      data: guide
    });

    // Notify Trello
    trelloService.syncGuideToTrello(guide).catch(err => console.error('Trello sync failed:', err.message));
  } catch (error) {
    next(error);
  }
};

// @desc    Reject Guide
// @route   PATCH /api/admin/guides/:id/reject
// @access  Private/Admin
export const rejectGuide = async (req, res, next) => {
  try {
    const guide = await GuideProfile.findById(req.params.id);
    if(!guide) return next(new AppError('Guide not found', 404));

    guide.verificationStatus = 'rejected';
    // Optionally save the rejection reason locally if schemas match, otherwise just log status syncs natively
    await guide.save();

    res.status(200).json({
      success: true,
      data: guide
    });

    // Notify Trello
    trelloService.syncGuideToTrello(guide).catch(err => console.error('Trello sync failed:', err.message));
  } catch (error) {
    next(error);
  }
};

// ======================== CONTENT MODERATION ========================

// @desc    Get pending content (posts and events)
// @route   GET /api/admin/content/pending
// @access  Private/Admin
export const getPendingContent = async (req, res, next) => {
  try {
    const [posts, events] = await Promise.all([
      Post.find({ moderationStatus: 'pending' }).populate('author', 'name'),
      Event.find({ moderationStatus: 'pending' }).populate('organizer', 'name')
    ]);

    res.status(200).json({
      success: true,
      data: { posts, events }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve content (dynamic based on query ?type=post|event)
// @route   PATCH /api/admin/content/:id/approve
// @access  Private/Admin
export const approveContent = async (req, res, next) => {
  try {
    const { type } = req.query; // 'post' or 'event'
    const Model = type === 'event' ? Event : Post;
    
    const content = await Model.findByIdAndUpdate(
      req.params.id, 
      { moderationStatus: 'approved' }, 
      { new: true }
    );

    res.status(200).json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject content
// @route   PATCH /api/admin/content/:id/reject
// @access  Private/Admin
export const rejectContent = async (req, res, next) => {
  try {
    const { type } = req.query; 
    const Model = type === 'event' ? Event : Post;
    
    const content = await Model.findByIdAndUpdate(
      req.params.id, 
      { moderationStatus: 'rejected' }, // Store rejection reasons natively if schema supports it
      { new: true }
    );

    res.status(200).json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
};

// @desc    List reported content
// @route   GET /api/admin/content/reported
// @access  Private/Admin
export const getReportedContent = async (req, res, next) => {
  // Logic resolving against reported Flags schemas or native states
  res.status(200).json({ success: true, data: [] });
};

// ======================== BOOKING MANAGEMENT ========================

// @desc    Get all bookings
// @route   GET /api/admin/bookings
// @access  Private/Admin
export const getBookings = async (req, res, next) => {
  try {
    const { status, paymentStatus, search, dateFrom, dateTo, sort = '-date', page = 1, limit = 20 } = req.query;
    const queryObj = {};

    if (status) queryObj.status = status;
    if (paymentStatus) queryObj.paymentStatus = paymentStatus;
    
    if (dateFrom || dateTo) {
      queryObj.date = {};
      if (dateFrom) queryObj.date.$gte = new Date(dateFrom);
      if (dateTo) queryObj.date.$lte = new Date(dateTo);
    }

    const startIndex = (Number(page) - 1) * Number(limit);

    // If search is provided, we might need to find users first to get their IDs
    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: 'i' }
      }).select('_id');
      const userIds = users.map(u => u._id);
      queryObj.$or = [
        { travelerId: { $in: userIds } },
        { guideId: { $in: userIds } },
        { paymentId: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Booking.countDocuments(queryObj);
    const bookings = await Booking.find(queryObj)
      .sort(sort)
      .skip(startIndex)
      .limit(Number(limit))
      .populate('travelerId', 'name email avatar')
      .populate('guideId', 'name email avatar');

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      },
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking details
// @route   GET /api/admin/bookings/:id
// @access  Private/Admin
export const getAdminBookingDetails = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('travelerId', 'name email avatar phone')
      .populate('guideId', 'name email avatar phone')
      .populate('guideProfileId');

    if (!booking) return next(new AppError('Booking not found', 404));

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking (Admin Override)
// @route   PATCH /api/admin/bookings/:id
// @access  Private/Admin
export const updateBookingByAdmin = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!booking) return next(new AppError('Booking not found', 404));

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Booking
// @route   DELETE /api/admin/bookings/:id
// @access  Private/Admin
export const deleteBookingByAdmin = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Booking by Admin
// @route   POST /api/admin/bookings
// @access  Private/Admin
export const createBookingByAdmin = async (req, res, next) => {
  try {
    // Admin creation bypasses some standard checks but still validates guide existence
    const { travelerId, guideId, date, startTime, endTime, totalPrice, meetingPoint } = req.body;

    const guideProfile = await GuideProfile.findOne({ userId: guideId });
    if (!guideProfile) return next(new AppError('Guide profile not found', 404));

    const booking = await Booking.create({
      ...req.body,
      guideProfileId: guideProfile._id
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// ======================== SAFETY MANAGEMENT ========================

export const getActiveAlerts = async (req, res, next) => {
  try {
    const alerts = await SafetyAlert.find({ status: 'active' }).populate('userId', 'name phone');
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) { next(error); }
};

export const acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await SafetyAlert.findByIdAndUpdate(
      req.params.id,
      { status: 'acknowledged' },
      { new: true }
    );
    res.status(200).json({ success: true, data: alert });

    // Notify Trello for critical safety tracking
    trelloService.createCard(
      process.env.TRELLO_LIST_ID,
      `Safety Alert Resolved: ${alert.type}`,
      `Alert for user ${alert.userId} has been acknowledged by Admin.`
    ).catch(err => console.error('Trello sync failed:', err.message));
  } catch (error) { next(error); }
};

export const getAllAlerts = async (req, res, next) => {
  try {
    const alerts = await SafetyAlert.find().sort('-createdAt').populate('userId', 'name');
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) { next(error); }
};

// ======================== ANALYTICS DASHBOARD ========================
// Reuses the `services/analyticsService.js`

export const getDashboardOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getOverviewStats();
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getBookingAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getBookingAnalytics();
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getUserAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getUserAnalytics();
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

// Assuming analytic service exports correctly mapped
export const getContentAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getContentAnalytics(); // This relies on actual schema
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};
