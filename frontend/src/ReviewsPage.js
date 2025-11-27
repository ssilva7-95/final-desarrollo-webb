import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReviewsPage.css'; // Importamos nuestros nuevos estilos
import api from './api';

function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Estado para el formulario de crear/editar
  const [formData, setFormData] = useState({ restaurant_name: '', rating: '', comment: '' });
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
        setLoading(false);

        // Si el error es 401 (No autorizado) o 403 (Prohibido), el token es inválido o ha expirado.
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          setError('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
          sessionStorage.removeItem('token'); // Limpiamos el token inválido
          navigate('/login');
        } else {
          setError('No se pudieron cargar las reseñas. Hubo un problema con el servidor.');
        }
      });
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.restaurant_name || !formData.rating) {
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
      setFormData({ restaurant_name: '', rating: '', comment: '' });
      setEditingId(null);
      setError('');
    } catch (err) {
      const errorMessage = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'No se pudo guardar la reseña. Revisa los datos o contacta al administrador.';
      console.error('Error al guardar la reseña:', err.response || err);
      setError(errorMessage);
    }
  };

  const handleEdit = (review) => {
    setEditingId(review.id);
    setFormData({
      restaurant_name: review.restaurant_name,
      rating: review.rating,
      comment: review.comment,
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
    <div className="reviews-page">
      <div className="page-header">
        <h2>Mis Reseñas</h2>
        <button onClick={handleLogout} className="btn btn-secondary">Cerrar Sesión</button>
      </div>

      <div className="review-form">
        <h3>{editingId ? 'Editar Reseña' : 'Añadir Nueva Reseña'}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text" name="restaurant_name" placeholder="Nombre del Restaurante"
            value={formData.restaurant_name} onChange={handleInputChange} required
          />
          <input
            type="number"
            name="rating"
            placeholder="Calificación ⭐️ (1-5)"
            min="1"
            max="5"
            value={formData.rating} onChange={handleInputChange} required
            // Esto previene que el scroll del ratón cambie el valor
            onWheel={(e) => e.target.blur()}
          />
          <textarea
            name="comment"
            placeholder="Comentario 💬"
            value={formData.comment} onChange={handleInputChange}
          ></textarea>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">{editingId ? 'Actualizar' : 'Guardar'}</button>
            {editingId && <button type="button" className="btn btn-secondary" onClick={() => { setEditingId(null); setFormData({ restaurant_name: '', rating: '', comment: '' }); }}>Cancelar</button>}
          </div>
        </form>
        {error && <p className="error-message">{error}</p>}
      </div>

      <div className="reviews-list">
        {reviews.length === 0 && !loading ? <p>Aún no tienes reseñas.</p> : (
          reviews.map(review => (
            <div key={review.id} className="review-card">
              <h4>{review.restaurant_name} - Calificación: {review.rating}/5 ⭐️</h4>
              <p>💬 {review.comment}</p>
              <div className="card-actions">
                <button onClick={() => handleEdit(review)} className="btn btn-secondary">Editar</button>
                <button onClick={() => handleDelete(review.id)} className="btn btn-danger">Eliminar</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ReviewsPage;