const http = require('http');

async function runTest() {
  try {
    // 1. Get token
    const loginData = JSON.stringify({ email: 'admin@treties.com', password: 'password123' }); // Try default or grab token from somewhere, wait, in seedData Admin: bisakhatuladhar7@gmail.com / Admin@123
    
    // Instead of login, I will just inspect the console log of the backend
    // But since nodemon is running in the user's terminal, I can check the log output if it's saved somewhere?
    // No, I can't.
    // Let me try to auth:
    const authReq = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bisakhatuladhar7@gmail.com', password: 'Admin@123' })
    });
    
    const authRes = await authReq.json();
    if (!authRes.token) {
      console.log('Login failed:', authRes);
      return;
    }
    
    const token = authRes.token;

    // 2. Upload image
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    let content = '--' + boundary + '\r\n';
    content += 'Content-Disposition: form-data; name="image"; filename="test.jpeg"\r\n';
    content += 'Content-Type: image/jpeg\r\n\r\n';
    content += 'fake image content\r\n';
    content += '--' + boundary + '--\r\n';

    const uploadReq = await fetch('http://localhost:5000/api/upload/image', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'multipart/form-data; boundary=' + boundary
      },
      body: content
    });

    const uploadRes = await uploadReq.text();
    console.log('Upload Route Response:', uploadReq.status, uploadRes);
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

runTest();
