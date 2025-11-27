import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css'; // Asegúrate de que este archivo CSS exista y tenga los estilos.
import api from './api';

function LoginPage() {
  // 1. Cambiamos el estado para que sea más genérico
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // 3. Enviamos 'identifier' al backend
      const response = await api.post('/auth/login', { identifier, password });
      
      const token = response.data.token;

      if (token) {
        sessionStorage.setItem('token', token);
        navigate('/reviews');
      } else {
        setError('No se recibió un token del servidor.');
      }
    } catch (err) {
      console.error('Error de inicio de sesión:', err);
      setError('Credenciales incorrectas. Por favor, inténtalo de nuevo.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Iniciar Sesión</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            {/* 2. Actualizamos el input */}
            <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Email o Nombre de Usuario" required />
          </div>
          <div className="form-group">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" required />
          </div>
          <button type="submit" className="btn btn-primary">Entrar</button>
        </form>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default LoginPage;