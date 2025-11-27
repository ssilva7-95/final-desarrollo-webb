let mysql = require('mysql2');
let config = require('./config');

let connection = mysql.createConnection({
    host: config.db.host,
    user: config.db.user,
    password: config.db.password
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL.');

    connection.query(`CREATE DATABASE IF NOT EXISTS ${config.db.database}`, (err, result) => {
        if (err) {
            console.error('Error creating database:', err);
            connection.end();
            return;
        }
        console.log('Database created or already exists.');

        connection.changeUser({ database: config.db.database }, (err) => {
            if (err) {
                console.error('Error changing to the new database:', err);
                connection.end();
                return;
            }

            let usersTableQuery = `
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(255) NOT NULL UNIQUE,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    password VARCHAR(255) NOT NULL
                )
            `;

            connection.query(usersTableQuery, (err, result) => {
                if (err) {
                    console.error('Error creating users table:', err);
                    connection.end();
                    return;
                }
                console.log('Users table created or already exists.');

                let reviewsTableQuery = `
                    CREATE TABLE IF NOT EXISTS reviews (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        restaurant_name VARCHAR(255) NOT NULL,
                        review_text TEXT NOT NULL,
                        rating INT NOT NULL,
                        user_id INT,
                        FOREIGN KEY (user_id) REFERENCES users(id)
                    )
                `;

                connection.query(reviewsTableQuery, (err, result) => {
                    if (err) {
                        console.error('Error creating reviews table:', err);
                    } else {
                        console.log('Reviews table created or already exists.');
                    }
                    connection.end();
                });
            });
        });
    });
});
