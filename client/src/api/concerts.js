import api from './axios';

export const getConcerts = (params = {}) => api.get('/concerts', { params });
export const getConcert = (id) => api.get(`/concerts/${id}`);
