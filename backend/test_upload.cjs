const http = require('http');

const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
const content = '--' + boundary + '\r\n' +
  'Content-Disposition: form-data; name="image"; filename="test.jpeg"\r\n' +
  'Content-Type: image/jpeg\r\n\r\n' +
  'fake image binary content\r\n' +
  '--' + boundary + '--\r\n';

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/upload/image',
  method: 'POST',
  headers: {
    'Content-Type': 'multipart/form-data; boundary=' + boundary,
    'Content-Length': Buffer.byteLength(content)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => console.log('Response:', res.statusCode, data));
});

req.on('error', (e) => console.error(e));
req.write(content);
req.end();
