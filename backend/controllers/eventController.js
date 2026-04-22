import Event from '../models/Event.js';
import AppError from '../utils/AppError.js';

// @desc    Create event
// @route   POST /api/events
// @access  Private
export const createEvent = async (req, res, next) => {
  try {
    req.body.organizer = req.user.id;
    
    // Automatically convert capacity format if provided flat
    if(req.body.maxCapacity && !req.body.capacity) {
      req.body.capacity = { max: req.body.maxCapacity, current: 0 };
    }

    const event = await Event.create(req.body);

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const { type, city, country, dateFrom, dateTo, isFree, isVirtual, page = 1, limit = 10 } = req.query;

    const queryObj = { status: { $ne: 'cancelled' } };

    if (type) queryObj.type = type;
    if (city) queryObj['location.city'] = { $regex: city, $options: 'i' };
    if (country) queryObj['location.country'] = { $regex: country, $options: 'i' };
    if (isVirtual !== undefined) queryObj['location.isVirtual'] = isVirtual === 'true';
    if (isFree !== undefined) queryObj['price.isFree'] = isFree === 'true';

    if (dateFrom || dateTo) {
      queryObj['date.start'] = {};
      if (dateFrom) queryObj['date.start'].$gte = new Date(dateFrom);
      if (dateTo) queryObj['date.start'].$lte = new Date(dateTo);
    }

    const startIndex = (Number(page) - 1) * Number(limit);

    const total = await Event.countDocuments(queryObj);
    const events = await Event.find(queryObj)
      .sort('date.start')
      .skip(startIndex)
      .limit(Number(limit))
      .populate('organizer', 'name avatar');

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      },
      data: events
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
export const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name avatar bio');

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
export const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    if (event.organizer.toString() !== req.user.id) {
      return next(new AppError('Not authorized to update this event', 401));
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register for an event
// @route   PATCH /api/events/:id/register
// @access  Private
export const registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new AppError('Event not found', 404));
    }
    
    if (event.status !== 'upcoming') {
      return next(new AppError(`Event is ${event.status}`, 400));
    }

    const alreadyRegistered = event.attendees.find(a => a.userId.toString() === req.user.id && a.status === 'registered');
    
    if (alreadyRegistered) {
      return next(new AppError('You are already registered for this event', 400));
    }

    if (event.capacity.current >= event.capacity.max) {
      return next(new AppError('Event has reached maximum capacity', 400));
    }

    // Logic to handle paid vs free would go here depending on payment flow
    
    // Add user to attendees
    event.attendees.push({ userId: req.user.id, status: 'registered' });
    event.capacity.current += 1;

    await event.save();

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel registration
// @route   PATCH /api/events/:id/cancel-registration
// @access  Private
export const cancelEventRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    // Find the participant
    const attendeeIndex = event.attendees.findIndex(
      a => a.userId.toString() === req.user.id && a.status === 'registered'
    );

    if (attendeeIndex === -1) {
      return next(new AppError('You are not actively registered for this event', 400));
    }

    // Update status vs completely removing creates better analytics records
    event.attendees[attendeeIndex].status = 'cancelled';
    event.capacity.current = Math.max(0, event.capacity.current - 1);

    await event.save();

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel event (Organizer only)
// @route   DELETE /api/events/:id
// @access  Private
export const cancelEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to cancel this event', 401));
    }

    event.status = 'cancelled';
    await event.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
