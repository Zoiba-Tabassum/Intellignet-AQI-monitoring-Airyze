import axios from "axios";

const API_BASE = "http://localhost:5000/api/polls";


export async function getAllPolls() {
  const response = await axios.get(API_BASE);
  return response.data.polls || [];
}


export async function submitVote(pollId, option) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.post(
    `${API_BASE}/${pollId}/vote`,
    { 
      option,
      user_id: user.id
    }
  );
  
  return response.data;
}


export async function getUserVote(pollId) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.get(`${API_BASE}/${pollId}/user-vote`, {
    params: {
      user_id: user.id
    }
  });
  
  return response.data.vote;
}


export async function createPoll(pollData) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.post(API_BASE, {
    ...pollData,
    user_id: user.id
  });
  
  return response.data.poll;
}
