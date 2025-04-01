// Basic router for the app so I am able to work on front end while team works on SQL
const express = require('express');
const router = express.Router();
const appService = require('./appService');

// Root endpoint - serves the front-end interface
router.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    try {
        const isConnect = await appService.testOracleConnection();
        if (isConnect) {
            res.send('connected');
        } else {
            res.send('unable to connect');
        }
    } catch (err) {
        console.error('Error checking database connection:', err);
        res.status(500).send('Error checking connection');
    }
});

router.get('/api/datacenters', async (req, res) => {
    try {
        const datacenters = await appService.getAllDataCenters();
        res.json({ data: datacenters });
    } catch (err) {
        console.error('Error fetching datacenters:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch datacenters' });
    }
});

// Example route for equipment in a data center
router.get('/api/datacenters/:id/equipment', async (req, res) => {
    try {
        const dcId = req.params.id;
        const equipment = await appService.getEquipmentByDataCenter(dcId);
        res.json({ data: equipment });
    } catch (err) {
        console.error(`Error fetching equipment for datacenter ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch equipment' });
    }
});

// Example POST route for adding a new data center
router.post('/api/datacenters', async (req, res) => {
    try {
        const { name, location, capacity } = req.body;
        const result = await appService.addDataCenter(name, location, capacity);
        if (result) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
        console.error('Error adding datacenter:', err);
        res.status(500).json({ success: false, error: 'Failed to add datacenter' });
    }
});

module.exports = router; 