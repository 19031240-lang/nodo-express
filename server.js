const express = require('express');
const cors = require('cors');
require('dotenv').config();

const blockchainRoutes = require('./routes/blockchainRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const setupSwaggerYaml = require('./swagger-yaml');

const app = express();
const PORT = process.env.PORT || 8002;

// Middlewares
app.use(cors());
app.use(express.json());

// Log de peticiones
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Swagger (si lo tienes)
if(typeof setupSwaggerYaml === 'function') {
    setupSwaggerYaml(app);
}

// 📌 Absolutamente TODO va bajo /api
app.use('/api', catalogRoutes);
app.use('/api', blockchainRoutes);

// 📌 Health check también bajo /api
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', node_id: process.env.NODE_ID || 'NodoExpress' });
});

// 404 JSON
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada', ruta: req.originalUrl });
});

app.listen(PORT, () => {
    console.log(`\nNodo en puerto ${PORT}`);
    console.log(`http://100.72.110.89:${PORT}/api`);
    console.log(`Verifica el estado en: http://100.72.110.89:${PORT}/api/health`);
});