import GuideProfile from '../models/GuideProfile.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

// @desc    Register as a guide
// @route   POST /api/guides/register
// @access  Private
export const registerAsGuide = async (req, res, next) => {
  try {
    // Check if user already has a guide profile
    const existingProfile = await GuideProfile.findOne({ userId: req.user.id });
    if (existingProfile) {
      return next(new AppError('You have already applied or registered as a guide', 400));
    }

    const { bio, expertise, languages, location, pricing, verificationDocuments } = req.body;

    const newGuideProfile = await GuideProfile.create({
      userId: req.user.id,
      bio,
      expertise,
      languages,
      location,
      pricing,
      verificationDocuments,
      verificationStatus: 'pending' // default
    });

    // Optionally update user role to 'guide' if you want them to immediately have access,
    // or wait until an admin approves (verified). Assuming approval required later.
    
    res.status(201).json({
      success: true,
      data: newGuideProfile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update guide profile
// @route   PUT /api/guides/me
// @access  Private (Guide Role)
export const updateMyGuideProfile = async (req, res, next) => {
  try {
    const { expertise, availability, pricing, gallery, bio, languages, location, isActive } = req.body;

    const fieldsToUpdate = {};
    if (expertise) fieldsToUpdate.expertise = expertise;
    if (availability) fieldsToUpdate.availability = availability;
    if (pricing) fieldsToUpdate.pricing = pricing;
    if (gallery) fieldsToUpdate.gallery = gallery;
    if (bio) fieldsToUpdate.bio = bio;
    if (languages) fieldsToUpdate.languages = languages;
    if (location) fieldsToUpdate.location = location;
    if (isActive !== undefined) fieldsToUpdate.isActive = isActive;

    const profile = await GuideProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    ).populate('userId', 'name email avatar');

    if (!profile) {
      return next(new AppError('Guide profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get own guide profile
// @route   GET /api/guides/me
// @access  Private (Guide Role)
export const getMyGuideProfile = async (req, res, next) => {
  try {
    const profile = await GuideProfile.findOne({ userId: req.user.id }).populate('userId', 'name email avatar');

    if (!profile) {
      return next(new AppError('Guide profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get guide's public profile
// @route   GET /api/guides/:id
// @access  Private
export const getGuideById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isValidId = mongoose.isValidObjectId(id);

    const profile = await GuideProfile.findOne({
      $or: [
        { _id: isValidId ? id : null },
        { userId: isValidId ? id : null }
      ]
    }).populate('userId', 'name email avatar');

    if (!profile) {
      return next(new AppError('Guide profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search guides
// @route   GET /api/guides
// @access  Private
export const searchGuides = async (req, res, next) => {
  try {
    let query;
    const reqQuery = { ...req.query };

    // Fields to exclude from normal matching — includes ALL frontend-sent params
    const removeFields = ['q', 'city', 'country', 'near', 'expertise', 'language', 'languages', 'minRating', 'minPrice', 'maxPrice', 'available', 'sort', 'sortBy', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Build query object — only show actively verified guides
    const queryObj = { verificationStatus: 'verified', isActive: true };

    // Handle `q` param: search by guide name (via User lookup) or city/country
    if (req.query.q) {
      const searchRegex = { $regex: req.query.q, $options: 'i' };
      
      // Find users whose name matches
      const matchingUsers = await User.find({ name: searchRegex }).select('_id');
      const userIds = matchingUsers.map(u => u._id);
      
      queryObj.$or = [
        { userId: { $in: userIds } },
        { 'location.city': searchRegex },
        { 'location.country': searchRegex }
      ];
    }

    // Text match for city and country (explicit filter params)
    if (req.query.city) {
      queryObj['location.city'] = { $regex: req.query.city, $options: 'i' };
    }
    if (req.query.country) {
      queryObj['location.country'] = { $regex: req.query.country, $options: 'i' };
    }

    // Geospatial search (near: lat,lng,maxDistance in km)
    if (req.query.near) {
      const [lat, lng, maxDistance] = req.query.near.split(',');
      const radius = parseFloat(maxDistance) / 6378.1; // Divide by equatorial radius of earth in km to get radians
      
      queryObj['location.coordinates'] = {
        $geoWithin: { $centerSphere: [[Number(lng), Number(lat)], radius] }
      };
    }

    // Expertise (match any) — handle both comma-separated and array params
    if (req.query.expertise) {
      const expertises = Array.isArray(req.query.expertise) 
        ? req.query.expertise 
        : req.query.expertise.split(',');
      if (expertises.length > 0 && expertises[0]) {
        queryObj.expertise = { $in: expertises };
      }
    }

    // Language (match any) — handle both `language` and `languages` params
    const langParam = req.query.language || req.query.languages;
    if (langParam) {
      const languages = Array.isArray(langParam)
        ? langParam
        : langParam.split(',');
      if (languages.length > 0 && languages[0]) {
        queryObj['languages.language'] = { $in: languages };
      }
    }

    // Min Rating
    if (req.query.minRating) {
      queryObj.averageRating = { $gte: Number(req.query.minRating) };
    }

    // Price range
    if (req.query.minPrice || req.query.maxPrice) {
      queryObj['pricing.hourlyRate'] = {};
      if (req.query.minPrice && Number(req.query.minPrice) > 0) queryObj['pricing.hourlyRate'].$gte = Number(req.query.minPrice);
      if (req.query.maxPrice && Number(req.query.maxPrice) < 1000) queryObj['pricing.hourlyRate'].$lte = Number(req.query.maxPrice);
      // If both are default (0 and 1000), remove the filter
      if (Object.keys(queryObj['pricing.hourlyRate']).length === 0) delete queryObj['pricing.hourlyRate'];
    }

    // Availability (day of week)
    if (req.query.available) {
      queryObj['availability.dayOfWeek'] = Number(req.query.available);
    }


    // Setup Query
    query = GuideProfile.find(queryObj).populate('userId', 'name email avatar');

    // Sorting — accept both `sort` and `sortBy` from frontend
    const sortParam = req.query.sort || req.query.sortBy;
    if (sortParam) {
      switch(sortParam) {
        case 'rating':
        case '-rating': query = query.sort('-averageRating'); break;
        case 'price_low':
        case 'hourlyRate': query = query.sort('pricing.hourlyRate'); break;
        case 'price_high':
        case '-hourlyRate': query = query.sort('-pricing.hourlyRate'); break;
        case 'reviews':
        case '-totalReviews': query = query.sort('-totalReviews'); break;
        case 'newest': query = query.sort('-createdAt'); break;
        default: query = query.sort('-averageRating');
      }
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    
    query = query.skip(startIndex).limit(limit);

    // Execute query
    const results = await query;
    const total = await GuideProfile.countDocuments(queryObj);

    res.status(200).json({
      success: true,
      count: results.length,
      total,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: results
    });
  } catch (error) {
    next(error);
  }
};
