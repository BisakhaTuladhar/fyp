import UserPreference from '../models/UserPreference.js';
import GuideProfile from '../models/GuideProfile.js';
import Post from '../models/Post.js';

export const getGuideRecommendations = async (userId, limit = 10) => {
  const prefs = await UserPreference.findOne({ userId });

  if (!prefs) {
    // Fallback: return highest rated guides if no preferences exist
    return GuideProfile.find({ isVerified: true })
      .sort('-averageRating -totalBookings')
      .limit(limit)
      .populate('userId', 'name avatar');
  }

  // Find all guides
  const guides = await GuideProfile.find({ isVerified: true }).populate('userId', 'name avatar').lean();

  // Exclude recently booked guides (last 30 days approximation from bookingHistory array if it stored dates)
  // For simplicity based on model, we exclude all guides in bookingHistory
  const bookedGuideIds = prefs.bookingHistory.map(id => id.toString());
  const eligibleGuides = guides.filter(g => !bookedGuideIds.includes(g._id.toString()));

  // Score each guide
  const scoredGuides = eligibleGuides.map(guide => {
    let score = 0;

    // 1. Interest match (Weight: 0.3)
    const expertiseMatch = guide.expertise.filter(e => prefs.interests.includes(e)).length;
    const maxExpertise = Math.max(guide.expertise.length, 1);
    score += (expertiseMatch / maxExpertise) * 0.3;

    // 2. Location preference match (Weight: 0.2)
    const isPreferredLocation = prefs.preferredLocations.some(
      loc => loc.city === guide.location.city && loc.country === guide.location.country
    );
    if (isPreferredLocation) score += 0.2;

    // 3. Rating score normalized (Weight: 0.25)
    score += ((guide.averageRating || 0) / 5) * 0.25;

    // 4. Price compatibility (Weight: 0.15)
    // Assuming guide.pricing exists (from prompt 2)
    if (guide.pricing && guide.pricing.hourlyRate) {
      if (
        guide.pricing.hourlyRate >= prefs.budgetRange.min &&
        guide.pricing.hourlyRate <= prefs.budgetRange.max
      ) {
        score += 0.15;
      }
    }

    // 5. Popularity normalized (Weight: 0.1, cap at 50 bookings for normalization)
    const normalizedBookings = Math.min(guide.totalBookings || 0, 50) / 50;
    score += normalizedBookings * 0.1;

    return { ...guide, recommendationScore: score };
  });

  // Sort by composite score
  scoredGuides.sort((a, b) => b.recommendationScore - a.recommendationScore);

  return scoredGuides.slice(0, limit);
};

export const getPostRecommendations = async (userId, limit = 20) => {
  const prefs = await UserPreference.findOne({ userId });

  let query = { isPublished: true, moderationStatus: { $ne: 'rejected' } };

  if (prefs && prefs.likedTags.length > 0) {
    // Prioritize posts that have tags overlapping with likedTags and interests
    const combinedTags = [...new Set([...prefs.likedTags, ...prefs.interests])];
    
    // Create a dynamic query finding posts with overlapping tags
    if (combinedTags.length > 0) {
      query.tags = { $in: combinedTags };
    }
  }

  // Simple scoring in DB level by sorting via Popularity + Recency (Since exact algo scoring scales poorly natively, fallback to sort)
  const posts = await Post.find(query)
    .sort('-createdAt -likeCount -commentCount')
    .limit(limit)
    .populate('author', 'name avatar');

  return posts;
};

export const getSimilarGuides = async (guideId, limit = 5) => {
  const guide = await GuideProfile.findById(guideId);
  if (!guide) return [];

  // Find guides with overlapping expertise and same location, excluding the input guide
  const similar = await GuideProfile.find({
    _id: { $ne: guideId },
    isVerified: true,
    'location.city': guide.location.city,
    'location.country': guide.location.country,
    expertise: { $in: guide.expertise }
  })
    .sort('-averageRating')
    .limit(limit)
    .populate('userId', 'name avatar');

  return similar;
};

export const trackInteraction = async (userId, itemType, itemId) => {
  const prefs = await UserPreference.findOne({ userId });
  
  if (!prefs) {
    await UserPreference.create({
      userId,
      viewHistory: [{ itemType, itemId }]
    });
    return;
  }

  // Push to history
  prefs.viewHistory.push({ itemType, itemId });

  // Keep only the last 100 items
  if (prefs.viewHistory.length > 100) {
    prefs.viewHistory = prefs.viewHistory.slice(prefs.viewHistory.length - 100);
  }

  await prefs.save();
};
