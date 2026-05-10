import axiosInstance from './axios';

export const bookPG = (pgId) => {
  return axiosInstance.post('/bookings', { pgId });
};