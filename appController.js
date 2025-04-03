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
        console.log('Checking database connection...');
        const isConnect = await appService.testOracleConnection();
        if (isConnect) {
            console.log('Database connection successful');
            res.send('connected');
        } else {
            console.log('Database connection failed');
            res.send('unable to connect');
        }
    } catch (err) {
        console.error('Error checking database connection:', err);
        res.status(500).send('Error checking connection: ' + err.message);
    }
});

// Branches endpoints
router.get('/api/branches', async (req, res) => {
    try {
        const branches = await appService.getAllBranches();
        res.json({ data: branches });
    } catch (err) {
        console.error('Error fetching branches:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch branches' });
    }
});

router.post('/api/branches', async (req, res) => {
    try {
        const { name, location } = req.body;
        const result = await appService.addBranch(name, location);
        if (result) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
        console.error('Error adding branch:', err);
        res.status(500).json({ success: false, error: 'Failed to add branch' });
    }
});

router.post('/api/filter-branches', async (req, res) => {
    try {
        const conditions = req.body.conditions;
        const result = await appService.searchBranches(conditions);
        console.log(result);
        if (result) {
            res.json({ branches: result });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
        console.error('Error adding branch:', err);
        res.status(500).json({ success: false, error: 'Failed to add branch' });
    }
});

// Get endpoints
router.get('/api/branches/:id/assets', async (req, res) => {
    try {
        const branchId = req.params.id;
        const assets = await appService.getAssetsByBranch(branchId);
        res.json({ data: assets });
    } catch (err) {
        console.error(`Error fetching assets for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch assets' });
    }
});

router.get('/api/branches/:id/maintenance', async (req, res) => {
    try {
        const branchId = req.params.id;
        console.log(branchId);
        const maintenanceRecords = await appService.getMaintenanceByBranch(branchId);
        res.json({ data: maintenanceRecords });
    } catch (err) {
        console.error(`Error fetching maintenance records for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch maintenance records' });
    }
});

router.get('/api/branches/:id/rack-assets', async (req, res) => {
    try {
        const branchId = req.params.id;
        const rackAssets = await appService.getRackAssetsByBranch(branchId);
        res.json({ data: rackAssets });
    } catch (err) {
        console.error(`Error fetching rack assets for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch rack assets' });
    }
});

router.get('/api/branches/:id/power-sources', async (req, res) => {
    try {
        const branchId = req.params.id;
        const powerSources = await appService.getPowerSourcesByBranch(branchId);
        res.json({ data: powerSources });
    } catch (err) {
        console.error(`Error fetching power sources for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch power sources' });
    }
});

router.get('/api/branches/:id/cabling', async (req, res) => {
    try {
        const branchId = req.params.id;
        const cabling = await appService.getCablingByBranch(branchId);
        res.json({ data: cabling });
    } catch (err) {
        console.error(`Error fetching cabling for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch cabling' });
    }
});

router.get('/api/branches/:id/power-cabling', async (req, res) => {
    try {
        const branchId = req.params.id;
        const powerCabling = await appService.getPowerCablingByBranch(branchId);
        res.json({ data: powerCabling });
    } catch (err) {
        console.error(`Error fetching power cabling for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch power cabling' });
    }
});

router.get('/api/branches/:id/data-cabling', async (req, res) => {
    try {
        const branchId = req.params.id;
        const dataCabling = await appService.getDataCablingByBranch(branchId);
        res.json({ data: dataCabling });
    } catch (err) {
        console.error(`Error fetching data cabling for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch data cabling' });
    }
});

router.get('/api/branches/:id/servers', async (req, res) => {
    try {
        const branchId = req.params.id;
        const servers = await appService.getServersByBranch(branchId);
        res.json({ data: servers });
    } catch (err) {
        console.error(`Error fetching servers for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch servers' });
    }
});

router.get('/api/branches/:id/storage', async (req, res) => {
    try {
        const branchId = req.params.id;
        const storage = await appService.getStorageByBranch(branchId);
        res.json({ data: storage });
    } catch (err) {
        console.error(`Error fetching storage for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch storage' });
    }
});

router.get('/api/branches/:id/racks', async (req, res) => {
    try {
        const branchId = req.params.id;
        const racks = await appService.getRacksByBranch(branchId);
        res.json({ data: racks });
    } catch (err) {
        console.error(`Error fetching racks for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch racks' });
    }
});




router.post('/api/assets', async (req, res) => {
    try {
        const {
            status,
            last_service_date,
            install_date,
            branch_id,
            asset_type,
            rack_location,
            section_on_rack,
            rack_unit_size,
            power_source_id,
            current_rating,
            power_source_type,
            voltage,
            type,
            server_type,
            ip_address,
            capacity,
            storage_type
        } = req.body;

        const result = await appService.addAsset(
            status,
            last_service_date,
            install_date,
            branch_id,
            asset_type,
            rack_location,
            section_on_rack,
            rack_unit_size,
            power_source_id,
            current_rating,
            power_source_type,
            voltage,
            type,
            server_type,
            ip_address,
            capacity,
            storage_type
        );

        res.json({ success: result });
    } catch (err) {
        console.error('Error adding asset:', err);
        res.status(500).json({ success: false });
    }
});

//Rack Endpoints
router.post('/api/racks', async (req, res) => {
    try {
        const { rack_size } = req.body;
        const result = await appService.addRack(rack_size);
        res.json({ success: result });
    } catch (err) {
        console.error('Error adding rack:', err);
        res.status(500).json({ success: false });
    }
});

// Employees endpoints
router.get('/api/branches/:id/employees', async (req, res) => {
    try {
        const branchId = req.params.id;
        const employees = await appService.getEmployeesByBranch(branchId);
        res.json({ data: employees });
    } catch (err) {
        console.error(`Error fetching employees for branch ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch employees' });
    }
});

router.post('/api/employees', async (req, res) => {
    try {
        const { job_title, department } = req.body;
        const result = await appService.addEmployee(job_title, department);
        res.json({ success: result });
    } catch (err) {
        console.error('Error adding employee:', err);
        res.status(500).json({ success: false });
    }
});


// Works on endpoints
router.post('/api/works-on', async (req, res) => {

});

router.post('/api/deleteEmployee', async (req, res) => {

    try {
        const { employee_id } = req.body;
        const result = await appService.deleteEmployee(employee_id);
        if (result) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
            console.error('Error deleting employee:', err);
            res.status(500).json({ success: false, error: 'Failed to delete employee' });
    }
});

router.post('/api/update-branch', async (req, res) => {

    try {
        const { branchId, name, location } = req.body;
        const result = await appService.updateBranch(branchId, name, location);
        if (result) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
            console.error('Error updating branch:', err);
            res.status(500).json({ success: false, error: 'Failed to update branch' });
    }
});

// Asset details endpoint
router.get('/api/assets/:id/details', async (req, res) => {
    try {
        const { asset_id, employee_id } = req.body;
        const result = await appService.addWorksOn(asset_id, employee_id);
        res.json({ success: result });
    } catch (err) {
        console.error('Error adding works_on:', err);
        res.status(500).json({ success: false });
    }
});

//Maintenance Record endpoints
router.post('/api/maintenance', async (req, res) => {
    try {
        const { update_specs, asset_maintained, employee_id } = req.body;
        const result = await appService.addMaintenanceRecord(update_specs, asset_maintained, employee_id);
        res.json({ success: result });
    } catch (err) {
        console.error('Error adding maintenance record:', err);
        res.status(500).json({ success: false });
    }
});

//Cabling endpoints
router.post('/api/cabling', async (req, res) => {
    try {
        const {
            length,
            cable_type,
            current_rating,
            power_source_type,
            voltage,
            bandwidth,
            dcable_type
        } = req.body;

        const result = await appService.addCabling(
            length,
            cable_type,
            current_rating,
            power_source_type,
            voltage,
            bandwidth,
            dcable_type
        );

        res.json({ success: result });
    } catch (err) {
        console.error('Error adding cabling:', err);
        res.status(500).json({ success: false });
    }
});

// Keep the original datacenters endpoints for backward compatibility
router.get('/api/datacenters', async (req, res) => {
    try {
        const datacenters = await appService.getAllBranches();
        res.json({ data: datacenters });
    } catch (err) {
        console.error('Error fetching datacenters:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch datacenters' });
    }
});

router.get('/api/datacenters/:id/equipment', async (req, res) => {
    try {
        const dcId = req.params.id;
        const equipment = await appService.getAssetsByBranch(dcId);
        res.json({ data: equipment });
    } catch (err) {
        console.error(`Error fetching equipment for datacenter ${req.params.id}:`, err);
        res.status(500).json({ success: false, error: 'Failed to fetch equipment' });
    }
});

router.post('/api/datacenters', async (req, res) => {
    try {
        const { name, location } = req.body;
        const result = await appService.addBranch(name, location);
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

router.get('/api/assets/:id/details', async (req, res) => {
    try {
        const result = await appService.getAssetDetails(req.params.id);
        res.json({ data: result });
    } catch (err) {
        console.error('Error fetching asset details:', err);
        res.status(500).json({ success: false });
    }
});

// Update asset
router.put('/api/assets/:id', async (req, res) => {
    try {
        const { status, last_service_date, install_date, branch_id } = req.body;
        const result = await appService.updateAsset(req.params.id, status, last_service_date, install_date, branch_id);
        res.json({ success: result });
    } catch (err) {
        console.error('Error updating asset:', err);
        res.status(500).json({ success: false });
    }
});

// Search assets with dynamic filters
router.post('/api/assets/search', async (req, res) => {
    try {
        const { conditions } = req.body;
        const result = await appService.searchAssets(conditions);
        res.json({ data: result });
    } catch (err) {
        console.error('Error searching assets:', err);
        res.status(500).json({ success: false });
    }
});

// Projection query
router.post('/api/projection', async (req, res) => {
    try {
        const { relationName, selectedColumns } = req.body;
        const result = await appService.projection(relationName, selectedColumns);
        res.json({ data: result });
    } catch (err) {
        console.error('Error performing projection:', err);
        res.status(500).json({ success: false });
    }
});

// Aggregation and analytics endpoints
router.get('/api/stats/max-voltage', async (req, res) => {
    try {
        const result = await appService.maxVoltPowerSource();
        res.json({ data: result });
    } catch (err) {
        console.error('Error getting max voltages:', err);
        res.status(500).json({ success: false });
    }
});

router.get('/api/stats/max-average-voltage', async (req, res) => {
    try {
        const result = await appService.maxAverageVoltagePowerSource();
        res.json({ data: result });
    } catch (err) {
        console.error('Error getting max avg voltages:', err);
        res.status(500).json({ success: false });
    }
});

router.get('/api/stats/valid-branches', async (req, res) => {
    try {
        const result = await appService.validBranch();
        res.json({ data: result });
    } catch (err) {
        console.error('Error getting valid branches:', err);
        res.status(500).json({ success: false });
    }
});

router.get('/api/stats/rack-asset-workers', async (req, res) => {
    try {
        const result = await appService.allRackAssetEmployees();
        res.json({ data: result });
    } catch (err) {
        console.error('Error getting rack asset workers:', err);
        res.status(500).json({ success: false });
    }
});

router.post('/api/works-on', async (req, res) => {
    try {
        const { asset_id, employee_id } = req.body;
        const result = await appService.addWorksOn(asset_id, employee_id);
        res.json({ success: result });
    } catch (err) {
        console.error('Error adding works_on:', err);
        res.status(500).json({ success: false });
    }
});

module.exports = router; 