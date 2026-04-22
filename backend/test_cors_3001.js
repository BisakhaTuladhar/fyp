async function testCORS() {
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3001',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    console.log("STATUS:", res.status);
    console.log("CORS ALLOW-ORIGIN:", res.headers.get('access-control-allow-origin'));
  } catch (err) {
    console.error("ERROR:", err.message);
  }
}
testCORS();
