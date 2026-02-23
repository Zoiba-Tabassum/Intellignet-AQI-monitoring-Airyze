import axios from "axios";

const API_BASE = "http://localhost:5000/api/user-reports";


export async function getAllReports() {
  const response = await axios.get(API_BASE);
  return response.data.reports || [];
}


export async function createReport(reportData) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.post(API_BASE, {
    ...reportData,
    user_id: user.id
  });
  
  return response.data.report;
}


export async function upvoteReport(reportId) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.patch(
    `${API_BASE}/${reportId}/upvote`,
    {
      user_id: user.id
    }
  );
  
  return response.data;
}


export async function downvoteReport(reportId) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.patch(
    `${API_BASE}/${reportId}/downvote`,
    {
      user_id: user.id
    }
  );
  
  return response.data;
}


export async function getUserReportVote(reportId) {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user || !user.id) {
    throw new Error("Authentication required");
  }

  const response = await axios.get(`${API_BASE}/${reportId}/user-vote`, {
    params: {
      user_id: user.id
    }
  });
  
  return response.data.vote;
}
