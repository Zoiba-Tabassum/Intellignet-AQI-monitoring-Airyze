

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';


export async function sendChatMessage(message, sessionId, context = {}) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/chatbot/message`,
      {
        message,
        sessionId,
        context
      },
      {
        timeout: 25000 // 25 second timeout for chat responses
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
}


export async function clearChatHistory(sessionId) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/chatbot/clear`,
      { sessionId }
    );
    return response.data;
  } catch (error) {
    console.error('Error clearing chat history:', error);
    throw error;
  }
}
