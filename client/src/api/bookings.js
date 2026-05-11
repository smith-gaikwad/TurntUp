import api from './axios';

export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = () => api.get('/bookings/mine');
export const getBooking = (ref) => api.get(`/bookings/${ref}`);
export const cancelBooking = (ref) => api.post(`/bookings/${ref}/cancel`);
