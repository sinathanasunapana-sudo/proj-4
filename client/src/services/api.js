import axios from 'axios';
import { API_ORIGIN } from '../utils/constants';

const baseURL = !import.meta.env.DEV && API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
});

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default api;
