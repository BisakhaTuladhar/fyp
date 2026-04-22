import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Trello Service to interact with Trello API for project/task management
 * Required Environment Variables:
 * - TRELLO_API_KEY
 * - TRELLO_TOKEN
 * - TRELLO_BOARD_ID (Optional but helpful)
 * - TRELLO_LIST_ID (The list where new cards should appear)
 */

const TRELLO_BASE_URL = 'https://api.trello.com/1';

const getCredentials = () => {
  const key = process.env.TRELLO_API_KEY;
  const token = process.env.TRELLO_TOKEN;
  
  if (!key || !token) {
    console.warn('Trello API Key or Token missing in environment variables.');
    return null;
  }
  return { key, token };
};

/**
 * Create a new card on a Trello list
 * @param {string} listId - ID of the Trello list
 * @param {string} name - Card title
 * @param {string} desc - Card description
 */
export const createCard = async (listId, name, desc) => {
  const creds = getCredentials();
  if (!creds) return;

  try {
    const response = await axios.post(`${TRELLO_BASE_URL}/cards`, null, {
      params: {
        idList: listId || process.env.TRELLO_LIST_ID,
        key: creds.key,
        token: creds.token,
        name,
        desc
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error creating Trello card:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Sync Guide Verification Request to Trello
 * @param {Object} guide - Guide data
 */
export const syncGuideToTrello = async (guide) => {
  const listId = process.env.TRELLO_LIST_ID;
  if (!listId) return;

  const title = `Guide Verification: ${guide.name}`;
  const description = `
    **Guide ID**: ${guide._id}
    **Email**: ${guide.email}
    **Expertise**: ${guide.expertise?.join(', ')}
    **Location**: ${guide.location?.city}, ${guide.location?.country}
    **Status**: ${guide.verificationStatus}
  `;

  return createCard(listId, title, description);
};
