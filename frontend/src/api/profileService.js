

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';


export async function updateHealthProfile(profileData) {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('User not authenticated');
    }
    const user = JSON.parse(userStr);
    
    const response = await axios.patch(
      `${API_BASE_URL}/auth/profile/${user.id}`,
      profileData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating health profile:', error);
    throw error.response?.data || error;
  }
}


export async function getHealthProfile() {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('User not authenticated');
    }
    const user = JSON.parse(userStr);
    
    const response = await axios.get(
      `${API_BASE_URL}/auth/profile/${user.id}`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching health profile:', error);
    throw error.response?.data || error;
  }
}


export async function updateAlertPreferences(prefs) {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('User not authenticated');
    }
    const user = JSON.parse(userStr);
    
    const response = await axios.patch(
      `${API_BASE_URL}/auth/alert-prefs/${user.id}`,
      prefs
    );
    return response.data;
  } catch (error) {
    console.error('Error updating alert preferences:', error);
    throw error.response?.data || error;
  }
}


export async function getAlertPreferences() {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('User not authenticated');
    }
    const user = JSON.parse(userStr);
    
    const response = await axios.get(
      `${API_BASE_URL}/auth/alert-prefs/${user.id}`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching alert preferences:', error);
    throw error.response?.data || error;
  }
}
