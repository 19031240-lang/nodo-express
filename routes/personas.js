const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// ================= PERSONAS =================
router.get('/personas', async (req, res) => {
    const { data, error } = await supabase.from('personas').select('*');
    if (error) return res.status(500).json({ message: error.message });
    res.json(data);
});

router.post('/personas', async (req, res) => {
    try {
        const { nombre, apellido_paterno, apellido_materno, curp, correo } = req.body;

        const { data, error } = await supabase
            .from('personas')
            .insert([{ nombre, apellido_paterno, apellido_materno, curp, correo }])
            .select();

        if (error) throw error;

        res.json(data[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= INSTITUCIONES =================
router.get('/instituciones', async (req, res) => {
    const { data, error } = await supabase.from('instituciones').select('*');
    if (error) return res.status(500).json({ message: error.message });
    res.json(data);
});

router.post('/instituciones', async (req, res) => {
    try {
        const { nombre, pais, estado } = req.body;

        const { data, error } = await supabase
            .from('instituciones')
            .insert([{ nombre, pais, estado }])
            .select();

        if (error) throw error;

        res.json(data[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= PROGRAMAS =================
router.get('/programas', async (req, res) => {
    const { data, error } = await supabase.from('programas').select('*');
    if (error) return res.status(500).json({ message: error.message });
    res.json(data);
});

router.post('/programas', async (req, res) => {
    try {
        const { nombre, nivel_grado_id } = req.body;

        const { data, error } = await supabase
            .from('programas')
            .insert([{ nombre, nivel_grado_id }])
            .select();

        if (error) throw error;

        res.json(data[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= NIVELES =================
router.get('/niveles-grado', async (req, res) => {
    // 🔥 IMPORTANTE: Ahora apunta a niveles_grados como en tu base de datos
    const { data, error } = await supabase.from('niveles_grados').select('*');
    if (error) return res.status(500).json({ message: error.message });
    res.json(data);
});

module.exports = router;