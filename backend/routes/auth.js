const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();

// @route   POST /api/auth/register
// @desc    Registrar un nuevo usuario
// @access  Public
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    if (!username || !email || !password) {
      return res.status(400).json({ msg: 'Por favor, ingrese nombre de usuario, email y contraseña' });
    }

    // 1. Verificar si el usuario ya existe
    const checkUserSql = 'SELECT username, email FROM users WHERE username = ? OR email = ?';
    const [existingUsers] = await db.promise().query(checkUserSql, [username, email]);

    if (existingUsers.length > 0) {
      return res.status(400).json({ msg: 'El nombre de usuario o el email ya están en uso' });
    }

    // 2. Encriptar la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Guardar el nuevo usuario en la base de datos
    const newUser = { username, email, password: hashedPassword };
    const insertSql = 'INSERT INTO users SET ?';
    await db.promise().query(insertSql, newUser);

    res.status(201).json({ msg: 'Usuario registrado exitosamente' });

  } catch (err) {
    console.error('Error en la ruta de registro:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

// @route   POST /api/auth/login
// @desc    Autenticar usuario y obtener token
// @access  Public
router.post('/login', async (req, res) => { // 1. Convertimos la función a async
  const { identifier, password } = req.body; // Usaremos 'identifier' para username o email

  try {
    if (!identifier || !password) {
      return res.status(400).json({ msg: 'Por favor, ingrese todos los campos' });
    }

    // Buscamos al usuario por username O por email
    const sql = 'SELECT * FROM users WHERE username = ? OR email = ?';
    
    // 2. Usamos .promise() para poder usar await con la base de datos
    const [results] = await db.promise().query(sql, [identifier, identifier]);

    if (results.length === 0) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    const user = results[0];

    // 3. Comparamos la contraseña de forma segura
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    // 4. Creamos y firmamos el token
    const payload = {
      user: {
        id: user.id, // Asumo que la columna de id se llama 'id'
      },
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' });

    res.json({ token });

  } catch (err) { // 5. Capturamos cualquier error que ocurra en el bloque try
    console.error('Error en la ruta de login:', err.message);
    res.status(500).send('Error en el servidor');
  }
});

module.exports = router;