import api from './axios';

export const getStats = () => api.get('/admin/stats');
export const getAdminConcerts = () => api.get('/admin/concerts');
export const createConcert = (data) => api.post('/admin/concerts', data);
export const updateConcert = (id, data) => api.put(`/admin/concerts/${id}`, data);
export const updateConcertStatus = (id, status) => api.put(`/admin/concerts/${id}/status`, { status });
export const getAdminBookings = (params = {}) => api.get('/admin/bookings', { params });
export const getCustomers = () => api.get('/admin/customers');
