

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';


export async function sendInstantAlert() {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('User not authenticated');
    }
    const user = JSON.parse(userStr);
    
    const response = await axios.post(
      `${API_BASE_URL}/api/alerts/instant/${user.id}`
    );
    return response.data;
  } catch (error) {
    console.error('Error sending instant alert:', error);
    if (error.response?.data) {
      throw error.response.data;
    }
    throw error;
  }
}
