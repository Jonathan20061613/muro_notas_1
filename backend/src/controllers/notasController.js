
const { pool } = require('../config/db.js');

// Validar identificadores
const validarId = (id) => {
    const idNumerico = Number(id);

    return Number.isInteger(idNumerico) && idNumerico > 0
        ? idNumerico
        : null;
};

// Validar campos de una nota
const validarNota = (titulo, contenido) => {
    return (
        typeof titulo === 'string' &&
        typeof contenido === 'string' &&
        titulo.trim().length > 0 &&
        contenido.trim().length > 0 &&
        titulo.trim().length <= 150 &&
        contenido.trim().length <= 5000
    );
};

// Validar color hexadecimal
const validarColor = (color) => {
    return (
        typeof color === 'string' &&
        /^#[0-9A-Fa-f]{6}$/.test(color)
    );
};

// OBTENER NOTAS
const obtenerNotas = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM notas ORDER BY id DESC'
        );

        return res.status(200).json(resultado.rows);

    } catch (error) {
        console.error('Error al obtener notas:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener las notas'
        });
    }
};

// CREAR NOTA
const crearNota = async (req, res) => {
    const { titulo, contenido, color } = req.body;

    if (!validarNota(titulo, contenido)) {
        return res.status(400).json({
            mensaje: 'Los datos de la nota no son válidos'
        });
    }

    const colorNota = color ?? '#fef08a';

    if (!validarColor(colorNota)) {
        return res.status(400).json({
            mensaje: 'El color debe ser un hexadecimal válido'
        });
    }

    try {
        const consulta = `
            INSERT INTO notas (titulo, contenido, color)
            VALUES ($1, $2, $3)
            RETURNING *
        `;

        const valores = [
            titulo.trim(),
            contenido.trim(),
            colorNota
        ];

        const resultado = await pool.query(consulta, valores);

        return res.status(201).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al crear nota:', error);

        return res.status(500).json({
            mensaje: 'Error interno al crear la nota'
        });
    }
};

// ACTUALIZAR NOTA
const actualizarNota = async (req, res) => {
    const idNumerico = validarId(req.params.id);

    const { titulo, contenido, color } = req.body;

    if (!idNumerico) {
        return res.status(400).json({
            mensaje: 'El ID debe ser un número entero válido'
        });
    }

    if (!validarNota(titulo, contenido)) {
        return res.status(400).json({
            mensaje: 'Los datos de la nota no son válidos'
        });
    }

    const colorFinal = color ?? '#fef08a';

    if (!validarColor(colorFinal)) {
        return res.status(400).json({
            mensaje: 'El color debe ser un hexadecimal válido'
        });
    }

    try {
        const consulta = `
            UPDATE notas
            SET titulo = $1,
                contenido = $2,
                color = $3
            WHERE id = $4
            RETURNING *
        `;

        const valores = [
            titulo.trim(),
            contenido.trim(),
            colorFinal,
            idNumerico
        ];

        const resultado = await pool.query(consulta, valores);

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Nota no encontrada'
            });
        }

        return res.status(200).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al actualizar nota:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar la nota'
        });
    }
};

// ELIMINAR NOTA
const eliminarNota = async (req, res) => {
    const idNumerico = validarId(req.params.id);

    if (!idNumerico) {
        return res.status(400).json({
            mensaje: 'El ID debe ser un número entero válido'
        });
    }

    try {
        const consulta = `
            DELETE FROM notas
            WHERE id = $1
            RETURNING *
        `;

        const resultado = await pool.query(
            consulta,
            [idNumerico]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Nota no encontrada'
            });
        }

        return res.status(200).json({
            mensaje: 'Nota eliminada correctamente',
            nota: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al eliminar nota:', error);

        return res.status(500).json({
            mensaje: 'Error interno al eliminar la nota'
        });
    }
};

// EXPORTAR CONTROLADORES
module.exports = {
    obtenerNotas,
    crearNota,
    actualizarNota,
    eliminarNota
};
