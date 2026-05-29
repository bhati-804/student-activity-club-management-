import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';
const API = axios.create({ baseURL });

API.interceptors.request.use((config) => {
  try {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const { token } = JSON.parse(userInfo);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return config;
});

// Auth
export const login = (data) => API.post('/auth/login', data);

// Students & Convenors (admin)
export const getStudents = () => API.get('/students');
export const getConvenors = () => API.get('/students/convenors');
export const addUser = (data) => API.post('/auth/register', data);
export const deleteUser = (id) => API.delete(`/students/${id}`);
export const assignConvenor = (userId, clubId) => API.patch(`/students/${userId}/assign-convenor`, { clubId });
export const unassignConvenor = (userId) => API.patch(`/students/${userId}/unassign-convenor`);
export const getDashboardStats = () => API.get('/students/stats/dashboard');

// Clubs
export const getClubs = () => API.get('/clubs');
export const addClub = (data) => API.post('/clubs', data);
export const deleteClub = (id) => API.delete(`/clubs/${id}`);
export const joinClub = (id) => API.post(`/clubs/${id}/join`);
export const leaveClub = (id) => API.post(`/clubs/${id}/leave`);
export const removeMember = (clubId, memberId) => API.delete(`/clubs/${clubId}/members/${memberId}`);
export const getMyAnnouncements = () => API.get('/clubs/my/announcements');
export const createAnnouncement = (data) => API.post('/clubs/my/announcements', data);

// Events
export const getEvents = () => API.get('/events');
export const addEvent = (data) => API.post('/events', data);
export const deleteEvent = (id) => API.delete(`/events/${id}`);
export const registerEvent = (id) => API.post(`/events/${id}/register`);
export const unregisterEvent = (id) => API.post(`/events/${id}/unregister`);

// Participation
export const getMyParticipation = () => API.get('/participation');

// Registration Requests
export const submitRegistration = (data) => API.post('/register-request', data);
export const getRegistrationRequests = (status) => API.get(`/register-request${status ? `?status=${status}` : ''}`);
export const getRequestCounts = () => API.get('/register-request/counts');
export const approveRequest = (id) => API.patch(`/register-request/${id}/approve`);
export const rejectRequest = (id, reason) => API.patch(`/register-request/${id}/reject`, { reason });

export default API;
