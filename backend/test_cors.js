const axios = require('axios');

async function testCORS() {
  try {
    const res = await axios.options('http://localhost:5000/api/auth/register', {
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    console.log("STATUS:", res.status);
    console.log("CORS HEADERS:", res.headers);
  } catch (err) {
    console.error("ERROR:", err.message);
  }
}

testCORS();
