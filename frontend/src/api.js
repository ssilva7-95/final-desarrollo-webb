import axios from 'axios';

// Reemplaza esta URL con la de tu backend si es diferente
const API_URL = 'http://localhost:5000/api'; // Asegúrate que el puerto sea el correcto

const api = axios.create({
  baseURL: API_URL,
});

// Interceptor para añadir el token a las cabeceras de las peticiones
// Esto es CRUCIAL para que las peticiones a rutas protegidas funcionen.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    // El backend esperará el token en esta cabecera
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;