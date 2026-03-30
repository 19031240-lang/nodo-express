// swagger-yaml.js
const express = require('express');
const path = require('path');
const fs = require('fs');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

// Leer el archivo YAML
const swaggerDocument = yaml.load(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));

const setupSwaggerYaml = (app) => {
    // Servir la documentación en formato UI
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
    
    // Servir el archivo YAML puro (para descargar)
    app.get('/openapi.yaml', (req, res) => {
        res.sendFile(path.join(__dirname, 'openapi.yaml'));
    });
    
    console.log(' Documentación Swagger disponible en:')
    console.log('   YAML: http://localhost:8001/openapi.yaml');
};

module.exports = setupSwaggerYaml;