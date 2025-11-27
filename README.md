# Proyecto de Reseñas de Restaurantes

Este es un proyecto Full-Stack que permite a los usuarios registrarse, iniciar sesión y gestionar sus propias reseñas de restaurantes. La aplicación consta de un backend construido con Node.js/Express y una base de datos MySQL, y un frontend construido con React.

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado lo siguiente:
- [Node.js](https://nodejs.org/) (versión 14 o superior)
- [MySQL](https://www.mysql.com/downloads/)
- [Postman](https://www.postman.com/downloads/) (Opcional, para probar la API directamente)

---

## 🚀 Cómo Ejecutar el Proyecto

Sigue estos pasos para poner en marcha tanto el backend como el frontend.

### 1. Configuración del Backend

El backend se encarga de la lógica de negocio, la autenticación y la comunicación con la base de datos.

1.  **Navega a la carpeta del backend:**
    ```bash
    cd backend
    ```

2.  **Instala las dependencias:**
    ```bash
    npm install
    ```

3.  **Configura la base de datos:**
    - Abre el archivo `backend/config.js`.
    - Modifica los datos de conexión (`host`, `user`, `password`) para que coincidan con tu configuración de MySQL.
    - Asegúrate de que el nombre de la base de datos (`database`) sea `restaurant_reviews`.

4.  **Crea la base de datos y las tablas:**
    - Este comando creará la base de datos `restaurant_reviews` y las tablas `users` y `reviews`.
    ```bash
    node setup.js
    ```
    Deberías ver mensajes de confirmación en la consola.

5.  **Inicia el servidor del backend:**
    ```bash
    node server.js
    ```
    El servidor se ejecutará en `http://localhost:5000`.

### 2. Configuración del Frontend

El frontend es la interfaz de usuario construida con React que consume la API del backend.

1.  **Abre una nueva terminal.**

2.  **Navega a la carpeta del frontend:**
    ```bash
    cd frontend
    ```

3.  **Instala las dependencias:**
    ```bash
    npm install
    ```

4.  **Inicia la aplicación de React:**
    ```bash
    npm start
    ```
    La aplicación se abrirá automáticamente en tu navegador en `http://localhost:3000`.

---

## ⚙️ Uso de la API (con Postman)

Puedes interactuar directamente con la API para registrar usuarios e iniciar sesión.

### Registro de Usuario

- **Método:** `POST`
- **URL:** `http://localhost:5000/api/auth/register`
- **Body** (raw, JSON):

  ```json
  {
      "username": "tu_usuario",
      "email": "tu_correo@ejemplo.com",
      "password": "tu_contraseña"
  }
  ```

### Inicio de Sesión (Login)

- **Método:** `POST`
- **URL:** `http://localhost:5000/api/auth/login`
- **Body** (raw, JSON): El campo `identifier` puede ser tu `username` o tu `email`.

  ```json
  {
      "identifier": "tu_usuario",
      "password": "tu_contraseña"
  }
  ```
  La respuesta exitosa te devolverá un token JWT que el frontend usará para autenticar las siguientes peticiones.