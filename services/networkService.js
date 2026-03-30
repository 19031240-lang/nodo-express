const axios = require('axios');
const supabase = require('../supabaseClient');

const registerNodeToDB = async (url, nombre) => {
    const cleanUrl = url.replace(/\/$/, '');
    const { data: existing } = await supabase.from('nodos').select('*').eq('url', cleanUrl);
    if (existing && existing.length > 0) return existing[0];
    
    const { data, error } = await supabase.from('nodos').insert([{ url: cleanUrl, nombre: nombre || 'Nodo', activo: true }]).select();
    if (error) throw error;
    return data[0];
};

const getNodesFromDB = async () => {
    const { data, error } = await supabase.from('nodos').select('*').eq('activo', true);
    if (error) { console.error("Error obteniendo nodos:", error); return []; }
    return data;
};

const propagateTransaction = async (transactionData, transactionId) => {
    const propagationPromises = [];
    const registeredNodes = await getNodesFromDB();
    
    for (const node of registeredNodes) {
        const nodeUrl = node.url;
        if (nodeUrl.includes(`:${process.env.PORT}`)) continue; 
        console.log(`Propagando transacción a: ${nodeUrl}`);
        
       
        const promise = axios.post(`${nodeUrl}/api/transactions/receive`, {
            transaction_data: transactionData,
            original_transaction_id: transactionId,
            source_node: process.env.NODE_ID
        }).catch(error => ({ error: true, node: nodeUrl }));
        
        propagationPromises.push(promise);
    }
    const results = await Promise.all(propagationPromises);
    return results.filter(r => !r?.error);
};

const propagateBlock = async (block) => {
    const propagationPromises = [];
    const registeredNodes = await getNodesFromDB();
    
    for (const node of registeredNodes) {
        const nodeUrl = node.url;
        if (nodeUrl.includes(`:${process.env.PORT}`)) continue;
        console.log(`Propagando bloque a: ${nodeUrl}`);
        
     
        const promise = axios.post(`${nodeUrl}/api/blocks/receive`, {
            block: block,
            source_node: process.env.NODE_ID
        }).catch(error => ({ error: true, node: nodeUrl }));
        
        propagationPromises.push(promise);
    }
    const results = await Promise.all(propagationPromises);
    return results.filter(r => !r?.error);
};

const fetchChainFromNode = async (nodeUrl) => {
    try {
        console.log(`Obteniendo cadena de: ${nodeUrl}`);
       
        const response = await axios.get(`${nodeUrl}/api/chain`, { timeout: 5000 });
        
    
        let nodeChain = response.data;
        if (response.data && response.data.chain) {
            nodeChain = response.data.chain; 
        } else if (response.data && response.data.data) {
            nodeChain = response.data.data; 
        }

        if (Array.isArray(nodeChain)) {
            return { success: true, chain: nodeChain, length: nodeChain.length };
        }
        
        return { success: false, error: 'Formato de cadena no reconocido' };
    } catch (error) {
        console.error(`Error al obtener cadena de ${nodeUrl}:`, error.message);
        return { success: false, error: error.message };
    }
};

const fetchAllChains = async () => {
    const chains = [];
    const registeredNodes = await getNodesFromDB();
    
    for (const node of registeredNodes) {
        const nodeUrl = node.url;
        if (nodeUrl.includes(`:${process.env.PORT}`)) continue;
        
        const result = await fetchChainFromNode(nodeUrl);
        if (result.success) {
            chains.push({ node: nodeUrl, chain: result.chain, length: result.length });
        }
    }
    return chains;
};

module.exports = { registerNodeToDB, getNodesFromDB, propagateTransaction, propagateBlock, fetchChainFromNode, fetchAllChains };