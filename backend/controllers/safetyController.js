import EmergencyContact from '../models/EmergencyContact.js';
import SafetyAlert from '../models/SafetyAlert.js';
import AppError from '../utils/AppError.js';
import { getIo } from '../config/socket.js';

// @desc    Add emergency contact
// @route   POST /api/safety/emergency-contacts
// @access  Private
export const addEmergencyContact = async (req, res, next) => {
  try {
    const existing = await EmergencyContact.countDocuments({ userId: req.user.id });

    if (existing >= 3) {
      return next(new AppError('Maximum of 3 emergency contacts allowed', 400));
    }

    req.body.userId = req.user.id;
    const contact = await EmergencyContact.create(req.body);

    res.status(201).json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's emergency contacts
// @route   GET /api/safety/emergency-contacts
// @access  Private
export const getEmergencyContacts = async (req, res, next) => {
  try {
    const contacts = await EmergencyContact.find({ userId: req.user.id });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an emergency contact
// @route   PUT /api/safety/emergency-contacts/:id
// @access  Private
export const updateEmergencyContact = async (req, res, next) => {
  try {
    let contact = await EmergencyContact.findById(req.params.id);

    if (!contact) {
      return next(new AppError('Contact not found', 404));
    }

    if (contact.userId.toString() !== req.user.id) {
      return next(new AppError('Not authorized', 401));
    }

    contact = await EmergencyContact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete custom emergency contact
// @route   DELETE /api/safety/emergency-contacts/:id
// @access  Private
export const deleteEmergencyContact = async (req, res, next) => {
  try {
    const contact = await EmergencyContact.findById(req.params.id);

    if (!contact) {
      return next(new AppError('Contact not found', 404));
    }

    if (contact.userId.toString() !== req.user.id) {
      return next(new AppError('Not authorized', 401));
    }

    await contact.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger SOS alert
// @route   POST /api/safety/sos
// @access  Private
export const triggerSosAlert = async (req, res, next) => {
  try {
    const { lat, lng, address, bookingId, message } = req.body;

    if (!lat || !lng) {
      return next(new AppError('Location coordinates are required for an SOS alert', 400));
    }

    const contacts = await EmergencyContact.find({ userId: req.user.id });
    
    // Simulate notifying contacts
    contacts.forEach(contact => {
      console.log(`[SOS ALERT] Sending SOS to ${contact.name} (${contact.phone}) for User ID: ${req.user.id}...`);
    });

    const notifiedData = contacts.map(c => ({
      contactId: c._id,
      method: 'sms'
    }));

    const alert = await SafetyAlert.create({
      userId: req.user.id,
      type: 'sos',
      bookingId: bookingId || null,
      message: message || 'EMERGENCY: User triggered SOS.',
      location: {
        coordinates: { type: 'Point', coordinates: [lng, lat] },
        address
      },
      notifiedContacts: notifiedData
    });

    // Notify admins via Socket.io
    const io = getIo();
    if(io) {
      // Assuming admins join a specific 'admin_room' room on connection elsewhere
      io.to('admin_room').emit('admin_sos_alert', alert);
    }

    // Mock response details
    const helpInfo = {
      embassy: 'USA Embassy (closest approximate)',
      embassyPhone: '+123456789',
      localPolice: '100',
      localAmbulance: '102'
    };

    res.status(201).json({
      success: true,
      data: {
        alert,
        helpInfo
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Share live location
// @route   POST /api/safety/location-share
// @access  Private
export const shareLiveLocation = async (req, res, next) => {
  try {
    const { lat, lng, bookingId, recipientId } = req.body;

    if (!lat || !lng) {
      return next(new AppError('Location required', 400));
    }

    const alert = await SafetyAlert.create({
      userId: req.user.id,
      type: 'location_share',
      bookingId: bookingId || null,
      location: {
        coordinates: { type: 'Point', coordinates: [lng, lat] }
      }
    });

    // In a real app we might not create a full DB row for every single tick of location share, 
    // but rather update an ongoing share session.
    // For now we fulfill the prompt logic and emit.
    
    const io = getIo();
    if(io && recipientId) {
      io.to(recipientId).emit('receive_live_location', {
        sharerId: req.user.id,
        lat,
        lng,
        timestamp: new Date()
      });
    }

    res.status(201).json({
      success: true,
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve an alert
// @route   PATCH /api/safety/alerts/:id/resolve
// @access  Private
export const resolveAlert = async (req, res, next) => {
  try {
    const alert = await SafetyAlert.findById(req.params.id);

    if (!alert) {
      return next(new AppError('Alert not found', 404));
    }

    if (alert.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized', 401));
    }

    alert.status = req.body.status || 'resolved';
    alert.resolvedAt = Date.now();
    alert.resolvedBy = req.user.id;
    
    await alert.save();

    res.status(200).json({
      success: true,
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's safety alerts history
// @route   GET /api/safety/alerts
// @access  Private
export const getMyAlerts = async (req, res, next) => {
  try {
    const alerts = await SafetyAlert.find({ userId: req.user.id }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Return mock travel advisory data
// @route   GET /api/safety/travel-advisory/:country
// @access  Public
export const getTravelAdvisory = async (req, res, next) => {
  try {
    const country = req.params.country.toLowerCase();

    // Mock data
    let advisoryData = {
      level: 1,
      advice: 'Exercise normal precautions'
    };

    if (country === 'syria' || country === 'yemen') {
      advisoryData = { level: 4, advice: 'Do not travel' };
    } else if (country === 'egypt' || country === 'turkey') {
      advisoryData = { level: 2, advice: 'Exercise increased caution' };
    }

    res.status(200).json({
      success: true,
      country: req.params.country,
      data: advisoryData
    });
  } catch (error) {
    next(error);
  }
};
