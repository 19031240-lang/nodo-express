const supabase = require('../supabaseClient');
const { getFullChain, getLastBlock } = require('../utils/blockchain');
const { mineBlock } = require('../services/miningService');
const { resolveConsensus } = require('../services/consensusService');
const networkService = require('../services/networkService');
const receiveService = require('../services/receiveService'); 

const getChain = async (req, res) => {
    try {
        const chain = await getFullChain();
        res.json({ chain, length: chain.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const createTransaction = async (req, res) => {
    try {
        const data = req.body;
        const { data: insertada, error } = await supabase
            .from('transacciones_pendientes')
            .insert([{ datos: data }])
            .select();

        if (error) throw error;
        await networkService.propagateTransaction(data, insertada[0].id);
        res.json({ ok: true, message: 'Transacción creada y propagada' });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
};

const receiveTransaction = async (req, res) => {
    try {
        const result = await receiveService.receiveTransaction(req.body.transaction_data, req.body.source_node);
        if (!result.success) throw new Error(result.error || result.message);
        res.json({ ok: true, message: 'Transacción recibida' });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
};

const mine = async (req, res) => {
    try {
        const { data: txs } = await supabase.from('transacciones_pendientes').select('*').limit(1);
        if (!txs || txs.length === 0) return res.status(400).json({ ok: false, msg: 'No hay transacciones pendientes', bloques: [] });

        const newBlock = await mineBlock(txs[0].id);
        await networkService.propagateBlock(newBlock);
        res.json({ ok: true, bloques: [newBlock] });
    } catch (error) {
        res.status(500).json({ ok: false, bloques: [], msg: error.message });
    }
};

const receiveBlock = async (req, res) => {
    try {
        const result = await receiveService.receiveBlock(req.body.block, req.body.source_node);
        if (!result.success) throw new Error(result.error || result.message);
        res.json({ mensaje: 'Bloque aceptado' });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

const registerNodes = async (req, res) => {
    try {
        const { url, nombre, nodes } = req.body;
        if (url) {
            await networkService.registerNodeToDB(url, nombre);
        } else if (Array.isArray(nodes)) {
            for (const nodeUrl of nodes) {
                await networkService.registerNodeToDB(nodeUrl, 'Nodo Registrado');
            }
        } else {
            return res.status(400).json({ error: 'Formato inválido. Usa { url, nombre } o { nodes: [] }' });
        }
        const nodosList = await networkService.getNodesFromDB();
        return res.json({ ok: true, nodos: nodosList });
    } catch (error) {
        res.status(500).json({ ok: false, msg: error.message });
    }
};

const getNodes = async (req, res) => {
    try {
        const nodosList = await networkService.getNodesFromDB();
        return res.json({ nodos: nodosList });
    } catch (error) {
         res.status(500).json({ error: error.message });
    }
};

const resolveConflicts = async (req, res) => {
    try {
        const result = await resolveConsensus();
        res.json({
            mensaje: result.message,
            longitud: result.new_length || result.current_length,
            reemplazada: result.replaced
        });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

//  Función verifyChain que faltaba
const verifyChain = async (req, res) => {
    try {
        const chain = await getFullChain();
        res.json({ length: chain.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    registerNodes, 
    getNodes,
    resolveConflicts,
    getChain,
    verifyChain, // Ya existe y no dará error
    mine,
    createTransaction,
    receiveBlock,
    receiveTransaction
};