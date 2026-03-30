const express = require('express');
const router = express.Router();
const blockchainController = require('../controllers/blockchainController');

// ================= NODOS =================
router.post('/nodes/register', blockchainController.registerNodes);
router.get('/nodes', blockchainController.getNodes);
router.get('/nodes/resolve', blockchainController.resolveConflicts);

// ================= BLOCKCHAIN =================
router.get('/chain', blockchainController.getChain);
router.get('/chain/verify', blockchainController.verifyChain);
router.post('/mine', blockchainController.mine);

// ================= TRANSACCIONES =================
router.post('/transactions', blockchainController.createTransaction);

// ================= COMUNICACIÓN INTER-NODOS =================
router.post('/blocks/receive', blockchainController.receiveBlock);
router.post('/transactions/receive', blockchainController.receiveTransaction);

module.exports = router;