const crypto = require('crypto');

const calculateGradeHash = (persona_id, institucion_id, titulo_obtenido, fecha_fin, hash_anterior, nonce) => {
    // Exactamente como lo pide la rúbrica del PDF
    const dataString = `${persona_id}${institucion_id}${titulo_obtenido}${fecha_fin}${hash_anterior || ''}${nonce}`;
    return crypto.createHash('sha256').update(dataString).digest('hex');
};

const isValidProof = (hash, difficulty = '000') => {
    return hash.startsWith(difficulty);
};

module.exports = { calculateGradeHash, isValidProof };