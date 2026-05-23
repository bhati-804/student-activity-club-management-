import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo');
  if (userInfo) {
    const { token } = JSON.parse(userInfo);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth
export const login = (data) => API.post('/auth/login', data);

// Students (admin)
export const getStudents = () => API.get('/students');
export const addStudent = (data) => API.post('/auth/register', data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);
export const getDashboardStats = () => API.get('/students/stats/dashboard');

// Clubs
export const getClubs = () => API.get('/clubs');
export const addClub = (data) => API.post('/clubs', data);
export const deleteClub = (id) => API.delete(`/clubs/${id}`);
export const joinClub = (id) => API.post(`/clubs/${id}/join`);
export const leaveClub = (id) => API.post(`/clubs/${id}/leave`);

// Events
export const getEvents = () => API.get('/events');
export const addEvent = (data) => API.post('/events', data);
export const deleteEvent = (id) => API.delete(`/events/${id}`);
export const registerEvent = (id) => API.post(`/events/${id}/register`);
export const unregisterEvent = (id) => API.post(`/events/${id}/unregister`);

// Participation
export const getMyParticipation = () => API.get('/participation');

export default API;