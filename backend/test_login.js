async function testLogin() {
  try {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'traveler1@test.com', password: 'Test@123' })
    });
    
    if (!res.ok) {
        console.log('STATUS:', res.status, await res.text());
        return;
    }
    const data = await res.json();
    console.log('LOGIN SUCCESS:', data);

    const res2 = await fetch('http://localhost:5000/api/auth/me', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${data.token}` }
    });
    if (!res2.ok) {
        console.log('GET ME ERR:', res2.status, await res2.text());
        return;
    }
    console.log('GET ME SUCCESS!', await res2.json());
  } catch (err) {
    console.log('NETWORK ERROR:', err.message);
  }
}

testLogin();
