import axios from 'axios';

const checkHealth = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/health');
    console.log('Backend Health Check:', res.data);
  } catch (err) {
    if (err.response) {
      console.log('Backend responded with error:', err.response.status, err.response.data);
    } else {
      console.log('Failed to connect to backend:', err.message);
    }
  }
};

checkHealth();
