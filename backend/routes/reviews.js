const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const db = require('../db');

// @route   GET /api/reviews
// @desc    Obtener todas las reseñas del usuario logueado
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    // Asumo que la tabla de reseñas se llama 'reseñas' y tiene una columna 'usuario_id'
    const sql = 'SELECT * FROM reseñas WHERE usuario_id = ?';
    const [results] = await db.promise().query(sql, [req.user.id]);
    res.json(results);
  } catch (err) {
    console.error('Error al obtener reseñas:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

// @route   POST /api/reviews
// @desc    Crear una nueva reseña
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { restaurante, calificacion, comentario } = req.body;
    const newReview = { restaurante, calificacion, comentario, usuario_id: req.user.id };

    const sql = 'INSERT INTO reseñas SET ?';
    const [result] = await db.promise().query(sql, newReview);

    res.json({ id: result.insertId, ...newReview });
  } catch (err) {
    console.error('Error al crear reseña:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

// @route   PUT /api/reviews/:id
// @desc    Actualizar una reseña
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { restaurante, calificacion, comentario } = req.body;
    const reviewId = req.params.id;

    // Primero, verificamos que la reseña pertenezca al usuario
    const checkSql = 'SELECT * FROM reseñas WHERE id = ? AND usuario_id = ?';
    const [results] = await db.promise().query(checkSql, [reviewId, req.user.id]);

    if (results.length === 0) return res.status(401).json({ msg: 'No autorizado' });

    // Si pertenece, la actualizamos
    const updateSql = 'UPDATE reseñas SET restaurante = ?, calificacion = ?, comentario = ? WHERE id = ?';
    await db.promise().query(updateSql, [restaurante, calificacion, comentario, reviewId]);
    res.json({ msg: 'Reseña actualizada' });
  } catch (err) {
    console.error('Error al actualizar reseña:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Eliminar una reseña
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const reviewId = req.params.id;

    // Verificamos que la reseña pertenezca al usuario antes de borrarla
    const checkSql = 'SELECT * FROM reseñas WHERE id = ? AND usuario_id = ?';
    const [results] = await db.promise().query(checkSql, [reviewId, req.user.id]);

    if (results.length === 0) return res.status(401).json({ msg: 'No autorizado' });

    const deleteSql = 'DELETE FROM reseñas WHERE id = ?';
    await db.promise().query(deleteSql, [reviewId]);
    res.json({ msg: 'Reseña eliminada' });
  } catch (err) {
    console.error('Error al eliminar reseña:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

module.exports = router;