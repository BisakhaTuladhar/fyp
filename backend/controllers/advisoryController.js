import Advisory from '../models/Advisory.js';
import AppError from '../utils/AppError.js';

// @desc    Get all advisories
// @route   GET /api/advisories
// @access  Public
export const getAdvisories = async (req, res, next) => {
  try {
    const advisories = await Advisory.find().sort('country');

    res.status(200).json({
      success: true,
      count: advisories.length,
      data: advisories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single advisory by country name
// @route   GET /api/advisories/:country
// @access  Public
export const getAdvisoryByCountry = async (req, res, next) => {
  try {
    const advisory = await Advisory.findOne({ 
      country: { $regex: new RegExp('^' + req.params.country + '$', 'i') } 
    });

    if (!advisory) {
      return next(new AppError(`No advisory found for country: ${req.params.country}`, 404));
    }

    res.status(200).json({
      success: true,
      data: advisory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/Update advisory
// @route   POST /api/advisories
// @access  Private/Admin
export const createOrUpdateAdvisory = async (req, res, next) => {
  try {
    const { country } = req.body;
    
    let advisory = await Advisory.findOne({ country });

    if (advisory) {
      advisory = await Advisory.findOneAndUpdate({ country }, req.body, {
        new: true,
        runValidators: true
      });
    } else {
      req.body.author = req.user.id;
      advisory = await Advisory.create(req.body);
    }

    res.status(advisory ? 200 : 201).json({
      success: true,
      data: advisory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete advisory
// @route   DELETE /api/advisories/:id
// @access  Private/Admin
export const deleteAdvisory = async (req, res, next) => {
  try {
    const advisory = await Advisory.findById(req.params.id);

    if (!advisory) {
      return next(new AppError('No advisory found with that ID', 404));
    }

    await advisory.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
