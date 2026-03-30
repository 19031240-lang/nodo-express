const supabase = require('../supabaseClient');
const { calculateGradeHash } = require('../utils/hash');
const { getLastBlock } = require('../utils/blockchain');

const mineBlock = async (transactionId) => {
    // 1. Obtener transacción
    const { data: tx, error: txError } = await supabase
        .from('transacciones_pendientes')
        .select('*')
        .eq('id', transactionId)
        .single();
    
    if (txError || !tx) throw new Error('Transacción no encontrada');

    // 2. Obtener último bloque
    const lastBlock = await getLastBlock();
    const lastHash = lastBlock ? lastBlock.hash_actual : null;
    const txData = tx.datos;

    // 3. Proof of Work
    let nonce = 0;
    let hash = '';
    while (true) {
        hash = calculateGradeHash(
            txData.persona_id, 
            txData.institucion_id, 
            txData.titulo_obtenido, 
            txData.fecha_fin, 
            lastHash, 
            nonce
        );
        if (hash.startsWith('000')) break;
        nonce++;
    }

    // 4. Crear bloque
    const newBlock = {
        persona_id: txData.persona_id,
        institucion_id: txData.institucion_id,
        programa_id: txData.programa_id,
        fecha_inicio: txData.fecha_inicio || null,
        fecha_fin: txData.fecha_fin,
        titulo_obtenido: txData.titulo_obtenido,
        numero_cedula: txData.numero_cedula || null,
        menciones: txData.menciones || null,
        hash_actual: hash,
        hash_anterior: lastHash,
        nonce: nonce,
        firmado_por: process.env.NODE_ID || 'Nodo_Local'
    };

    // 5. Guardar en BD
    const { data: savedBlock, error: saveError } = await supabase.from('grados').insert([newBlock]).select();
    if (saveError) throw saveError;

    // 6. Eliminar TX pendiente
    await supabase.from('transacciones_pendientes').delete().eq('id', transactionId);

    return savedBlock[0];
};

module.exports = { mineBlock };