export const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === undefined || amount === null) return '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0
  }).format(amount);
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export const getAuthToken = () => {
  if (typeof window === 'undefined') return null;
  // Try cookie first (js-cookie), then localStorage fallback
  try {
    const Cookies = require('js-cookie');
    const token = Cookies.get('token');
    if (token) return token;
  } catch (e) {
    // js-cookie not available
  }
  return localStorage.getItem('token');
};

export const getAvatarUrl = (user) => {
  if (user?.avatar) return user.avatar;
  
  // Use a premium-looking cartoon style (DiceBear Adventurer)
  // Deterministic seed ensures same user always has same avatar
  const seed = user?._id || user?.name || 'default';
  return `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
};
