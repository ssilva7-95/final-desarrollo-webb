import axios from 'axios';

// Con la configuración de "proxy" en package.json,
// solo necesitamos especificar la ruta base de la API.
const api = axios.create({
  baseURL: '/api',
});

// Interceptor para añadir el token a las cabeceras de las peticiones
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;