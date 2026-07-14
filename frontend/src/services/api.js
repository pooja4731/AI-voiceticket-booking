import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, phone) => api.post('/auth/register', { name, email, password, phone }),
  getUser: (email) => api.get(`/auth/user/${email}`),
};

export const busAPI = {
  search: (source, destination, date) =>
    api.get('/buses/search', { params: { source, destination, date } }),
  getBus: (busId) => api.get(`/buses/${busId}`),
  getAll: () => api.get('/buses/'),
};

export const seatAPI = {
  getAvailability: (busId, date) => api.get(`/seats/${busId}/${date}`),
};

export const bookingAPI = {
  create: (bookingData) => api.post('/bookings/create', bookingData),
  getUserBookings: (email) => api.get(`/bookings/user/${email}`),
  getBooking: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.delete(`/bookings/${id}`),
};

export const ratingAPI = {
  addRating: (busId, userEmail, rating, comment) =>
    api.post('/ratings/', { bus_id: busId, user_email: userEmail, rating, comment }),
  getBusRatings: (busId) => api.get(`/ratings/${busId}`),
};

export default api;
