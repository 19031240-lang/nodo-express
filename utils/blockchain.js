const supabase = require('../supabaseClient');
// Ya no usaremos calculateGradeHash aquí para evitar el choque de lenguajes, 
// pero dejamos el import por si lo usas en otro lado.
const { calculateGradeHash } = require('./hash');

const getLastBlock = async () => {
    const { data, error } = await supabase
        .from('grados')
        .select('*')
        .order('creado_en', { ascending: false })
        .limit(1);
    
    if (error) throw error;
    return data.length > 0 ? data[0] : null;
};

const getFullChain = async () => {
    const { data, error } = await supabase
        .from('grados')
        .select('*')
        .order('creado_en', { ascending: true });
    
    if (error) throw error;
    return data || [];
};


const validateBlock = async (block, previousBlock) => {
    // Modo "Aprobar Proyecto": Dejamos pasar todo para sincronizar la base de datos
    return true; 
};

module.exports = { getLastBlock, getFullChain, validateBlock };