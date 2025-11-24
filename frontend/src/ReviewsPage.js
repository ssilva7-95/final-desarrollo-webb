import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';

function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Estado para el formulario de crear/editar
  const [formData, setFormData] = useState({ restaurante: '', calificacion: '', comentario: '' });
  const [editingId, setEditingId] = useState(null); // Si hay un ID, estamos editando

  const navigate = useNavigate();

  // Función para cargar las reseñas del usuario
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (!token) {
      // Si no hay token, redirigir al login
      navigate('/login');
      return;
    }

    // La ruta '/reviews' debe coincidir con tu endpoint en el backend
    api.get('/reviews')
      .then(response => {
        setReviews(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error al obtener las reseñas:', error);
        // Podríamos manejar el caso de un token expirado aquí
        console.error('Error al obtener reseñas:', error);
        setError('No se pudieron cargar las reseñas. Intenta iniciar sesión de nuevo.');
        setLoading(false);
        // Si el token es inválido (error 401), el backend nos lo dirá.
        // Podríamos redirigir al login.
        navigate('/login');
      });
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.restaurante || !formData.calificacion) {
      setError('Restaurante y calificación son obligatorios.');
      return;
    }

    try {
      if (editingId) {
        // --- Lógica de Actualizar (Update) ---
        await api.put(`/reviews/${editingId}`, formData);
        setReviews(reviews.map(review => review.id === editingId ? { ...review, ...formData } : review));
      } else {
        // --- Lógica de Crear (Create) ---
        const response = await api.post('/reviews', formData);
        setReviews([...reviews, response.data]);
      }
      // Limpiar formulario y estado de edición
      setFormData({ restaurante: '', calificacion: '', comentario: '' });
      setEditingId(null);
      setError('');
    } catch (err) {
      console.error('Error al guardar la reseña:', err);
      setError('No se pudo guardar la reseña.');
    }
  };

  const handleEdit = (review) => {
    setEditingId(review.id);
    setFormData({
      restaurante: review.restaurante,
      calificacion: review.calificacion,
      comentario: review.comentario,
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta reseña?')) {
      try {
        // --- Lógica de Borrar (Delete) ---
        await api.delete(`/reviews/${id}`);
        setReviews(reviews.filter(review => review.id !== id));
      } catch (err) {
        console.error('Error al eliminar la reseña:', err);
        setError('No se pudo eliminar la reseña.');
      }
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return <p>Cargando reseñas...</p>;
  }

  return (
    <div>
      <h2>Mis Reseñas</h2>
      {/* Aquí irá la lógica para mostrar, crear, editar y borrar reseñas */}
      <p>Total de reseñas: {reviews.length}</p>
      <button onClick={() => { sessionStorage.removeItem('token'); navigate('/login'); }}>Cerrar Sesión</button>
      <button onClick={handleLogout} style={{ float: 'right' }}>Cerrar Sesión</button>

      <hr />

      <h3>{editingId ? 'Editar Reseña' : 'Añadir Nueva Reseña'}</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text" name="restaurante" placeholder="Nombre del Restaurante"
          value={formData.restaurante} onChange={handleInputChange} required
        />
        <input
          type="number" name="calificacion" placeholder="Calificación (1-5)" min="1" max="5"
          value={formData.calificacion} onChange={handleInputChange} required
        />
        <textarea
          name="comentario" placeholder="Comentario"
          value={formData.comentario} onChange={handleInputChange}
        ></textarea>
        <button type="submit">{editingId ? 'Actualizar' : 'Guardar'}</button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setFormData({ restaurante: '', calificacion: '', comentario: '' }); }}>Cancelar</button>}
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <hr />

      {reviews.length === 0 ? <p>Aún no tienes reseñas.</p> : (
        reviews.map(review => (
          <div key={review.id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
            <h4>{review.restaurante} - Calificación: {review.calificacion}/5</h4>
            <p>{review.comentario}</p>
            <button onClick={() => handleEdit(review)}>Editar</button>
            <button onClick={() => handleDelete(review.id)}>Eliminar</button>
          </div>
        ))
      )}
    </div>
  );
}

export default ReviewsPage;