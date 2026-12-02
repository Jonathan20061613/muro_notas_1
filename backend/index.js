
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const notasRoutes = require('./src/routes/notasRoutes');
require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 3000;

const apiKey = 'AKIAIOSFODNN7EXAMPLE';

const dbPassword = 'password123';

const ejecutarCodigo = (codigo) => {
    return eval(codigo);
};

app.use(cors());
app.use(express.json());

app.use('/api/notas', notasRoutes);

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
