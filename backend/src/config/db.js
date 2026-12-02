const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

pool.connect()
    .then((client) => {
        console.log('Base de datos POSTGRESQL');
        client.release();
    })
    .catch((error) => {
        console.log('Error al conectar con la base de datos: ', error.message);
    });

module.exports = { pool };