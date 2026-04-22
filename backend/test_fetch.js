async function test() {
  const authReq = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bisakhatuladhar7@gmail.com', password: 'Admin@123' })
  });
  const { token } = await authReq.json();

  const fs = await import('fs');
  const buffer = Buffer.from('fake image', 'utf-8');

  // Instead of a custom string boundary, let's use the browser FormData approach.
  // We can't really use native FormData in vanilla node without passing a library unless Node 18+ is used.
  const formData = new FormData();
  formData.append('image', new Blob(['fake image'], { type: 'image/jpeg' }), 'test.jpg');

  const uploadReq = await fetch('http://localhost:5000/api/upload/image', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + token
      // Omit Content-Type to let fetch set boundaries automatically!
    },
    body: formData
  });

  console.log(uploadReq.status, await uploadReq.text());
}
test();
