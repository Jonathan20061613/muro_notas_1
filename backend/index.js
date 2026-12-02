
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const notasRoutes = require('./src/routes/notasRoutes');
require('./src/config/db');

const app = express();

const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Ocultar información del servidor
app.disable('x-powered-by');

// Configuración de CORS
app.use(cors({
    origin: FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
    credentials: false
}));

// Middleware para procesar JSON
app.use(express.json({
    limit: '10kb'
}));

// Ruta de comprobación
app.get('/api/health', (req, res) => {
    return res.status(200).json({
        mensaje: 'Servidor funcionando correctamente'
    });
});

// Rutas de notas
app.use('/api/notas', notasRoutes);

// Ruta para solicitudes inexistentes
app.use((req, res) => {
    return res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Middleware general de errores
app.use((error, req, res, next) => {
    console.error('Error interno:', error.message);

    return res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});
