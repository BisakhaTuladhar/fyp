import Booking from '../models/Booking.js';
import GuideProfile from '../models/GuideProfile.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Helper function to calculate duration in hours between HH:MM strings
const calculateDuration = (startTime, endTime) => {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  
  const startDate = new Date(0, 0, 0, startH, startM, 0);
  let endDate = new Date(0, 0, 0, endH, endM, 0);
  
  if (endDate <= startDate) {
    endDate.setDate(endDate.getDate() + 1); // handles crossing midnight
  }
  
  const diff = endDate - startDate;
  return diff / (1000 * 60 * 60); // convert milliseconds to hours
};

// Helper: Check if two time slots overlap
const isOverlapping = (start1, end1, start2, end2) => {
  const [s1H, s1M] = start1.split(':').map(Number);
  const [e1H, e1M] = end1.split(':').map(Number);
  const [s2H, s2M] = start2.split(':').map(Number);
  const [e2H, e2M] = end2.split(':').map(Number);
  
  const s1 = s1H * 60 + s1M;
  let e1 = e1H * 60 + e1M;
  if(e1 <= s1) e1 += 1440; // Next day
  
  const s2 = s2H * 60 + s2M;
  let e2 = e2H * 60 + e2M;
  if(e2 <= s2) e2 += 1440;
  
  return s1 < e2 && s2 < e1;
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const { guideId, date, startTime, endTime, meetingPoint, specialRequests } = req.body;

    // Check if Guide exists and Profile is valid
    const guideProfile = await GuideProfile.findOne({ userId: guideId });
    if (!guideProfile) {
      return next(new AppError('Guide profile not found', 404));
    }
    
    if (guideProfile.verificationStatus !== 'verified' || !guideProfile.isActive) {
      return next(new AppError('Guide is currently unavailable to take bookings', 400));
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Check for conflicting bookings
    const existingBookings = await Booking.find({
      guideId,
      date: bookingDate,
      status: { $in: ['pending', 'confirmed', 'in_progress'] } // Ignoring cancelled
    });

    const hasConflict = existingBookings.some(b => 
      isOverlapping(startTime, endTime, b.startTime, b.endTime)
    );

    if (hasConflict) {
      return next(new AppError('This time slot is already booked for this guide', 400));
    }

    // Calculate duration and price
    const duration = calculateDuration(startTime, endTime);
    if (duration < guideProfile.pricing.minimumHours) {
      return next(new AppError(`Minimum booking duration for this guide is ${guideProfile.pricing.minimumHours} hours`, 400));
    }
    
    const totalPrice = guideProfile.pricing.hourlyRate * duration;

    // Create Booking
    const booking = await Booking.create({
      travelerId: req.user.id,
      guideId,
      guideProfileId: guideProfile._id,
      date: bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      currency: guideProfile.pricing.currency,
      meetingPoint,
      specialRequests
    });

    // Populate essential data
    await booking.populate('guideId', 'name email avatar');
    await booking.populate('travelerId', 'name email avatar');

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings (Traveler or Guide)
// @route   GET /api/bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo, page = 1, limit = 10 } = req.query;

    const queryObj = {
      $or: [{ travelerId: req.user.id }, { guideId: req.user.id }]
    };

    if (status) queryObj.status = status;
    
    if (dateFrom || dateTo) {
      queryObj.date = {};
      if (dateFrom) queryObj.date.$gte = new Date(dateFrom);
      if (dateTo) queryObj.date.$lte = new Date(dateTo);
    }

    const startIndex = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.find(queryObj)
      .sort({ date: -1, createdAt: -1 })
      .skip(startIndex)
      .limit(Number(limit))
      .populate('travelerId', 'name email avatar')
      .populate('guideId', 'name email avatar');

    const total = await Booking.countDocuments(queryObj);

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

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('travelerId', 'name email avatar')
      .populate('guideId', 'name email avatar')
      .populate('guideProfileId', 'expertise languages');

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Auth check: participant only
    if (booking.travelerId._id.toString() !== req.user.id && booking.guideId._id.toString() !== req.user.id) {
      return next(new AppError('Not authorized to access this booking', 403));
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm booking (Guide Only)
// @route   PATCH /api/bookings/:id/confirm
// @access  Private (Guide Role)
export const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    if (booking.guideId.toString() !== req.user.id) {
      return next(new AppError('Only the assigned guide can confirm this booking', 403));
    }

    if (booking.status !== 'pending') {
      return next(new AppError(`Cannot confirm a booking that is ${booking.status}`, 400));
    }

    booking.status = 'confirmed';
    await booking.save();

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start booking
// @route   PATCH /api/bookings/:id/start
// @access  Private
export const startBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    if (booking.guideId.toString() !== req.user.id && booking.travelerId.toString() !== req.user.id) {
      return next(new AppError('Not authorized', 403));
    }

    if (booking.status !== 'confirmed') {
      return next(new AppError(`Cannot start a booking that is ${booking.status}`, 400));
    }

    // Time window check
    const now = new Date();
    const [h, m] = booking.startTime.split(':').map(Number);
    const bookingStartTime = new Date(booking.date);
    bookingStartTime.setHours(h, m, 0, 0);

    // Allowing start within 30 minutes before the actual time, up until the closing time
    const diffHours = (now - bookingStartTime) / (1000 * 60 * 60);

    if (diffHours < -0.5) {
      return next(new AppError('It is too early to start this booking', 400));
    }

    booking.status = 'in_progress';
    await booking.save();

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete booking (Guide Only)
// @route   PATCH /api/bookings/:id/complete
// @access  Private
export const completeBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    if (booking.guideId.toString() !== req.user.id) {
      return next(new AppError('Only the assigned guide can mark booking as completed', 403));
    }

    if (booking.status !== 'in_progress') {
      return next(new AppError(`Cannot complete a booking that is not in progress`, 400));
    }

    booking.status = 'completed';
    await booking.save();

    // Optionally increment guide totalBookings here
    await GuideProfile.findByIdAndUpdate(booking.guideProfileId, { $inc: { totalBookings: 1 } });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    const { reason } = req.body;

    const isTraveler = booking.travelerId.toString() === req.user.id;
    const isGuide = booking.guideId.toString() === req.user.id;

    if (!isTraveler && !isGuide) {
      return next(new AppError('Not authorized', 403));
    }

    if (['completed', 'cancelled', 'disputed'].includes(booking.status)) {
      return next(new AppError(`Booking is already ${booking.status}`, 400));
    }

    const now = new Date();
    const [h, m] = booking.startTime.split(':').map(Number);
    const bookingStartTime = new Date(booking.date);
    bookingStartTime.setHours(h, m, 0, 0);

    const hoursUntilBooking = (bookingStartTime - now) / (1000 * 60 * 60);
    
    let refundAmount = 0;
    
    // Cancellation policy logic
    if (booking.paymentStatus === 'paid') {
      if (isGuide) {
        // Guide cancels - full refund to traveler
        refundAmount = booking.totalPrice;
        booking.paymentStatus = 'refunded';
      } else if (isTraveler) {
        if (hoursUntilBooking > 48) {
          refundAmount = booking.totalPrice;
          booking.paymentStatus = 'refunded';
        } else if (hoursUntilBooking > 24) {
          refundAmount = booking.totalPrice * 0.5;
          booking.paymentStatus = 'partial_refund';
        } else {
          refundAmount = 0;
        }
      }
    }

    booking.status = 'cancelled';
    booking.cancellation = {
      cancelledBy: req.user.id,
      reason: reason || 'No reason provided',
      cancelledAt: now,
      refundAmount
    };

    await booking.save();

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate payment webhook
// @route   POST /api/bookings/:id/payment
// @access  Private
// NOTE: In production, this would be an unauthenticated public webhook validating a signature from Stripe/Khalti
export const simulatePayment = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // In a real app we would verify event signature, get proper paymentId
    const { paymentId = `sim_pay_${Date.now()}`, successful = true } = req.body;

    if (successful) {
      booking.paymentStatus = 'paid';
      booking.paymentId = paymentId;
    }

    await booking.save();

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
