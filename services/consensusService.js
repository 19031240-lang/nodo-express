const supabase = require('../supabaseClient');
const { getFullChain, validateBlock } = require('../utils/blockchain');
const networkService = require('./networkService');

const resolveConsensus = async () => {
    const myChain = await getFullChain();
    let longestChain = myChain;
    let maxLen = myChain.length;
    let replaced = false;

    const otherChains = await networkService.fetchAllChains();

    for (const { chain, length } of otherChains) {
        if (length > maxLen) {
            // Validar la cadena entrante (simplificado para rendimiento)
            let isValid = true;
            for (let i = 1; i < chain.length; i++) {
                if (!(await validateBlock(chain[i], chain[i-1]))) {
                    isValid = false;
                    break;
                }
            }
            if (isValid) {
                longestChain = chain;
                maxLen = length;
                replaced = true;
            }
        }
    }

    if (replaced) {
        // Borrar grados actuales y reemplazar
        await supabase.from('grados').delete().neq('hash_actual', 'dummy');
        
        for (const block of longestChain) {
            const { creado_en, ...cleanBlock } = block;
            await supabase.from('grados').insert([cleanBlock]);
        }
        return { message: 'Cadena reemplazada por consenso', new_length: maxLen, replaced: true };
    }

    return { message: 'Nuestra cadena es la autoritativa', current_length: maxLen, replaced: false };
};

module.exports = { resolveConsensus };