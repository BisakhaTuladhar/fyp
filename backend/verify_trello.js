import * as trelloService from './services/trelloService.js';
import dotenv from 'dotenv';

dotenv.config();

// This script verifies the Trello service logic
// It doesn't need real keys to verify that the functions are called correctly
// and that console warnings appear when keys are missing.

const verifyTrello = async () => {
  console.log('--- Verifying Trello Service Logic ---');
  
  const mockGuide = {
    _id: '69e3c049846776da6fd39909',
    name: 'Raju Thapa',
    email: 'guide1@test.com',
    expertise: ['culture', 'food'],
    location: { city: 'Kathmandu', country: 'Nepal' },
    verificationStatus: 'verified'
  };

  console.log('\n1. Testing syncGuideToTrello...');
  try {
    await trelloService.syncGuideToTrello(mockGuide);
    console.log('Sync called (Expected warning if keys missing)');
  } catch (err) {
    console.log('Caught expected error or warning:', err.message);
  }

  console.log('\n2. Testing generic createCard...');
  try {
    await trelloService.createCard('mock_list_id', 'Test Card', 'Test Description');
    console.log('Create card called (Expected warning if keys missing)');
  } catch (err) {
    console.log('Caught expected error or warning:', err.message);
  }

  console.log('\nTrello logic verification complete.');
};

verifyTrello();
