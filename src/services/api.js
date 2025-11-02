// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'  // ← FORÇA JSON
  }
});

api.interceptors.request.use(config => {
  console.log('→ Enviando:', config.method.toUpperCase(), config.url);
  console.log('→ Body:', config.data);
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => { console.log('← Resposta:', res.status, res.data); return res; },
  err => { console.error('← ERRO:', err.response?.status, err.response?.data); throw err; }
);

export default api;