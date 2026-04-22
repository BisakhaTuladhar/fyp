import User from '../models/User.js';
import Booking from '../models/Booking.js';
import GuideProfile from '../models/GuideProfile.js';
import Post from '../models/Post.js';
import SafetyAlert from '../models/SafetyAlert.js';

/**
 * Helper to ensure a continuous date range for charts, filling missing days with 0.
 * @param {Date} startDate Starting date
 * @param {number} days Number of days to generate
 * @param {Array} rawData Raw aggregation data [{_id: 'YYYY-MM-DD', count: N}]
 */
const fillDateGaps = (startDate, days, rawData) => {
  const dataMap = new Map(rawData.map(item => [item._id, item.count]));
  const result = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    
    // Format name for display (e.g., "Apr 20")
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    result.push({
      name: label,
      value: dataMap.get(dateStr) || 0
    });
  }
  return result;
};

export const getOverviewStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6); // Includes today

  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);

  const [
    totalUsers, 
    activeBookings, 
    revenueStats, 
    pendingGuides, 
    activeAlertsCount,
    rawBookingsTrend,
    rawRegistrations
  ] = await Promise.all([
    User.countDocuments(),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
    ]),
    GuideProfile.countDocuments({ verificationStatus: 'pending' }),
    SafetyAlert.countDocuments({ status: 'active' }),
    // Last 7 days booking trend
    Booking.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ]),
    // Last 30 days registration trend
    User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ])
  ]);

  return {
    totalUsers,
    activeBookings,
    revenue: revenueStats[0]?.totalRevenue || 0,
    pendingGuides,
    activeAlertsCount,
    bookingsTrend: fillDateGaps(sevenDaysAgo, 7, rawBookingsTrend),
    registrations: fillDateGaps(thirtyDaysAgo, 30, rawRegistrations)
  };
};

export const getBookingAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);

  const [dailyBookingsRaw, weeklyStats, topGuides, popularDestinations, statusStats] = await Promise.all([
    // Daily counts
    Booking.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ]),
    // Weekly aggregation
    Booking.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: {
          _id: { $week: "$createdAt" },
          Bookings: { $sum: 1 },
          Revenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0] } }
      }},
      { $sort: { _id: 1 } }
    ]),
    Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$guideId', value: { $sum: 1 } } },
      { $sort: { value: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'guide' } },
      { $unwind: '$guide' },
      { $project: { name: '$guide.name', value: 1 } }
    ]),
    Booking.aggregate([
      { $group: { _id: '$meetingPoint.address', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]),
    Booking.aggregate([
      { $group: { _id: '$status', value: { $sum: 1 } } }
    ])
  ]);

  // Ensure dailyBookings has name/value for consistency
  const dailyBookings = fillDateGaps(thirtyDaysAgo, 30, dailyBookingsRaw);

  // Map weekly stats - Ensure we have at least 4 items for the chart
  const bookings = Array.from({ length: 4 }).map((_, i) => {
    const item = weeklyStats[i] || { Bookings: 0, Revenue: 0 };
    return {
      name: `Wk${i + 1}`,
      Bookings: item.Bookings,
      Revenue: item.Revenue
    };
  });

  return {
    dailyBookings,
    bookings, 
    topGuides,
    popularDestinations,
    bookingStatus: statusStats.map(s => ({ name: s._id.charAt(0).toUpperCase() + s._id.slice(1), value: s.value }))
  };
};

export const getUserAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);

  const [rawDailyRegistrations, roleStats, retentionStats] = await Promise.all([
    User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ]),
    User.aggregate([
      { $group: { _id: '$role', value: { $sum: 1 } } }
    ]),
    Booking.aggregate([
      { $group: { _id: '$travelerId', bookingCount: { $sum: 1 } } },
      { $group: { 
        _id: null,
        totalBookers: { $sum: 1 },
        returningBookers: { $sum: { $cond: [{ $gt: ['$bookingCount', 1] }, 1, 0] } }
      }}
    ])
  ]);

  const retention = retentionStats.length
    ? (retentionStats[0].returningBookers / retentionStats[0].totalBookers) * 100
    : 0;

  return {
    dailyRegistrations: fillDateGaps(thirtyDaysAgo, 30, rawDailyRegistrations),
    userRoles: roleStats.map(r => ({ name: r._id.charAt(0).toUpperCase() + r._id.slice(1) + 's', value: r.value })),
    retentionRate: retention.toFixed(2) + '%'
  };
};

export const getContentAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);

  const [rawDailyPosts, mostLiked, activeCreators] = await Promise.all([
    Post.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ]),
    Post.find({ isPublished: true })
      .sort('-likeCount')
      .limit(5)
      .select('title likeCount commentCount'),
    Post.aggregate([
      { $group: { _id: '$author', posts: { $sum: 1 } } },
      { $sort: { posts: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'authorData' } },
      { $unwind: '$authorData' },
      { $project: { name: '$authorData.name', value: '$posts' } }
    ])
  ]);

  return {
    dailyPosts: fillDateGaps(thirtyDaysAgo, 30, rawDailyPosts),
    mostLikedPosts: mostLiked.map(p => ({ name: p.title, value: p.likeCount })),
    activeCreators
  };
};
