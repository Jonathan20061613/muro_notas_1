const { pool } = require ('../config/db.js');

const obtenerNotas = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM notas ORDER BY id DESC'
        );

        res.status(200).json(resultado.rows);

    } catch (error) {

        res.status(500).json({
            mensaje: 'Error al obtener las notas',
            error: error.message,
        });
    }
}

const crearNota = async (req, res) => {
    const {titulo, contenido, color} = req.body;

    if (!titulo || !contenido) {
        return res.status(400).json({
            mesage: 'El titulo y el contenido son obligatorios'
        });
    }

    try {
        const colorNota = color || '#fef08a';

        const consulta = `
            INSERT INTO notas (titulo, contenido, color)
            VALUES ($1, $2, $3)
            RETURNING *
        `;

        const resultado = await pool.query(consulta, [
            titulo,
            contenido,
            colorNota,
        ]);

        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json ({
            mensaje: 'Error al crear la nota',
            error: error.message,
        });
    }
}

const actualizarNota = async (req, res) => {
    const { id } = req.params;
    const { titulo, contenido, color } = req.body;

    const idNumerico = Number(id);
    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        return res.status(400).json({
            mensaje: 'El ID de la nota debe ser un número entero válido'
        });
    }

    if (typeof titulo !== 'string' || !titulo.trim() || typeof contenido !== 'string' || !contenido.trim()) {
        return res.status(400).json({
            mensaje: 'El título y el contenido son obligatorios y deben ser texto válido'
        });
    }

    const colorFinal = color || COLORES_PERMITIDOS[0];
    if (!COLORES_PERMITIDOS.includes(colorFinal)) {
        return res.status(400).json({
            mensaje: 'Color no permitido'
        });
    }

    try {
        const consulta = `
            UPDATE notas
            SET titulo = $1, contenido = $2, color = $3
            WHERE id = $4
            RETURNING *
        `;

        const resultado = await pool.query(consulta, [
            titulo.trim(),
            contenido.trim(),
            colorFinal,
            idNumerico
        ]);

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Nota no encontrada'
            });
        }

        res.status(200).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error en actualizarNota:', error);
        res.status(500).json({
            mensaje: 'Error interno al actualizar la nota'
        });
    }
};


const eliminarNota = async (req, res) => {
    const { id } = req.params;
    const idNumerico = Number(id);

    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        return res.status(400).json({
            mensaje: 'El ID de la nota debe ser un número entero válido'
        });
    }

    try {
        const resultado = await pool.query(
            'DELETE FROM notas WHERE id = $1 RETURNING *',
            [idNumerico]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Nota no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Nota eliminada correctamente',
            nota: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error en eliminarNota:', error);
        res.status(500).json({
            mensaje: 'Error interno al eliminar la nota'
        });
    }
};

module.exports = {
    obtenerNotas,
    crearNota,
    actualizarNota,
    eliminarNota
};