// services/receiveService.js
const supabase = require('../supabaseClient');
const { validateBlock, getLastBlock } = require('../utils/blockchain');

// Recibir una transacción de otro nodo
const receiveTransaction = async (transactionData, sourceNode) => {
    try {
        console.log(`Recibiendo transacción de ${sourceNode}`);
        
        // Verificar que la transacción tenga los datos necesarios
        const requiredFields = ['persona_id', 'institucion_id', 'programa_id', 'titulo_obtenido'];
        for (const field of requiredFields) {
            if (!transactionData[field]) {
                throw new Error(`Falta campo: ${field}`);
            }
        }
        
        // Verificar si ya existe esta transacción (evitar duplicados)
        // Para simplificar, podemos verificar si hay una transacción pendiente similar
        const { data: existing, error: searchError } = await supabase
            .from('transacciones_pendientes')
            .select('*')
            .eq('datos->>titulo_obtenido', transactionData.titulo_obtenido)
            .eq('datos->>persona_id', transactionData.persona_id)
            .limit(1);
        
        if (existing && existing.length > 0) {
            console.log('Transacción duplicada ignorada');
            return { success: true, message: 'Transacción ya existe' };
        }
        
        // Guardar la transacción en pendientes
        const { data, error } = await supabase
            .from('transacciones_pendientes')
            .insert([{ datos: transactionData }])
            .select();
        
        if (error) throw error;
        
        console.log(`Transacción recibida y guardada: ${data[0].id}`);
        return { success: true, transaction_id: data[0].id };
        
    } catch (error) {
        console.error('Error al recibir transacción:', error);
        return { success: false, error: error.message };
    }
};

// Recibir un bloque de otro nodo
const receiveBlock = async (block, sourceNode) => {
    try {
        console.log(`Recibiendo bloque de ${sourceNode}`);
        
        // 1. Obtener el último bloque local
        const lastBlock = await getLastBlock();
        
        // 2. Validar el bloque recibido
        const isValid = await validateBlock(block, lastBlock);
        
        if (!isValid) {
            console.log('Bloque inválido, rechazado');
            return { success: false, message: 'Bloque inválido' };
        }
        
        // 3. Verificar si ya existe este bloque (por su hash)
        const { data: existing, error: searchError } = await supabase
            .from('grados')
            .select('*')
            .eq('hash_actual', block.hash_actual)
            .limit(1);
        
        if (existing && existing.length > 0) {
            console.log('Bloque duplicado ignorado');
            return { success: true, message: 'Bloque ya existe' };
        }
        
        // 4. Guardar el bloque
        const { data, error } = await supabase
            .from('grados')
            .insert([block])
            .select();
        
        if (error) throw error;
        
        // 5. IMPORTANTE: Eliminar transacciones pendientes que ya fueron minadas
        // Buscar si alguna transacción pendiente corresponde a este bloque
        const { data: pendingTxs, error: txError } = await supabase
            .from('transacciones_pendientes')
            .select('*');
        
        if (pendingTxs && pendingTxs.length > 0) {
            for (const tx of pendingTxs) {
                // Verificar si los datos de la transacción coinciden con los del bloque
                const txData = tx.datos;
                if (txData.persona_id === block.persona_id &&
                    txData.titulo_obtenido === block.titulo_obtenido) {
                    // Eliminar esta transacción pendiente
                    await supabase
                        .from('transacciones_pendientes')
                        .delete()
                        .eq('id', tx.id);
                    console.log(`Transacción pendiente eliminada: ${tx.id}`);
                }
            }
        }
        
        console.log(`Bloque recibido y guardado: ${block.hash_actual}`);
        return { success: true, block: data[0] };
        
    } catch (error) {
        console.error('Error al recibir bloque:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    receiveTransaction,
    receiveBlock
};