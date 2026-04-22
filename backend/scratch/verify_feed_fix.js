import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:5000/api';
// We need a token for the 'following' filter to work
// I'll grab traveler1's token from the test_login output or simulate a login
const EMAIL = 'traveler1@test.com';
const PASSWORD = 'Test@123';

const verifyFix = async () => {
  try {
    // 1. Login to get token
    console.log('Logging in...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: EMAIL,
      password: PASSWORD
    });
    const token = loginRes.data.token;
    const config = { headers: { Authorization: `Bearer ${token}` } };
    console.log('Login successful.');

    // 2. Test "All" posts
    console.log('\nTesting "All" tab...');
    const allRes = await axios.get(`${API_URL}/posts`, config);
    console.log(`- Count: ${allRes.data.data.length}`);

    // 3. Test "Cultural Posts" filter
    console.log('\nTesting "Cultural Posts" tab (?type=cultural_post)...');
    const cultRes = await axios.get(`${API_URL}/posts?type=cultural_post`, config);
    console.log(`- Count: ${cultRes.data.data.length}`);
    const allAreCult = cultRes.data.data.every(p => p.type === 'cultural_post');
    console.log(`- Type check: ${allAreCult ? 'PASS' : 'FAIL'}`);

    // 4. Test "Story Capsules" filter
    console.log('\nTesting "Story Capsules" tab (?type=story_capsule)...');
    const storyRes = await axios.get(`${API_URL}/posts?type=story_capsule`, config);
    console.log(`- Count: ${storyRes.data.data.length}`);
    const allAreStory = storyRes.data.data.every(p => p.type === 'story_capsule');
    console.log(`- Type check: ${allAreStory ? 'PASS' : 'FAIL'}`);

    // 5. Test "Following" filter
    console.log('\nTesting "Following" tab (?following=true)...');
    const followRes = await axios.get(`${API_URL}/posts?following=true`, config);
    console.log(`- Count: ${followRes.data.data.length}`);
    console.log(`- Status: ${followRes.status === 200 ? 'SUCCESS' : 'FAIL'}`);

    console.log('\nAll API tests completed.');
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err.response?.data || err.message);
    process.exit(1);
  }
};

verifyFix();
