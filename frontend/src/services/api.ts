import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost/call-force-ai/backend/public/api',
  headers: {
    Accept: 'application/json',
  },
});

export default api;