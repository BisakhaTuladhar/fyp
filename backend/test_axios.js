import axios from 'axios';
import FormData from 'form-data';

async function testUpload() {
  try {
    const authRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'bisakhatuladhar7@gmail.com', 
      password: 'Admin@123'
    });
    
    const token = authRes.data.token;
    
    // Test base axios instance like frontend
    const api = axios.create({
      baseURL: 'http://localhost:5000/api',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const formData = new FormData();
    formData.append('image', Buffer.from('fake image'), { filename: 'test.jpg' });

    console.log('Sending upload request...');
    const uploadRes = await api.post('/upload/image', formData, {
    //  headers: {
    //    'Content-Type': 'multipart/form-data'
    //  }
    });

    console.log('Success:', uploadRes.data);
  } catch (err) {
    if (err.response) {
      console.error('Error Response:', err.response.status, err.response.data);
    } else {
      console.error('Error:', err.message);
    }
  }
}

testUpload();
