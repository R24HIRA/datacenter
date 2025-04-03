// Sample file for appService.js so I can work on front end while team works on SQL
const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Set autoCommit to true to avoid explicit commits
oracledb.autoCommit = true;

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    // Connection pool settings - minimized to avoid SESSIONS_PER_USER limit
    poolMin: 0,
    poolMax: 1,  // Reduce to 1 to avoid session limit errors
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        // Check if the pool exists before closing it
        if (oracledb.getPool()) {
            await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
            console.log('Pool closed');
        }
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

// Initialize the connection pool
initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error('Database operation error:', err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection:', err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations

async function testOracleConnection() {
    try {
        return await withOracleDB(async (connection) => {
            // Simple test query to validate connection
            console.log('Testing connection with user:', dbConfig.user);
            console.log('Connection string:', dbConfig.connectString);
            
            const result = await connection.execute('SELECT 1 FROM DUAL');
            console.log('Connection test result:', result);
            
            // The connection is successful if we can query DUAL
            return true;
        });
    } catch (err) {
        console.error('Database connection test failed:', err);
        return false;
    }
}

// ------------ Branch functions ------------

// Get all branches
async function getAllBranches() {
    try {
        return await withOracleDB(async (connection) => {
            try {
                console.log('Attempting to query Branch table...');
                const result = await connection.execute(
                    'SELECT branch_id, name, location FROM Branch',
                    [],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                console.log('Branch table query successful, rows:', result.rows.length);
                return result.rows;
            } catch (e) {
                console.log('Branch table access failed. Error:', e.message);
                console.log('Error code:', e.errorNum);
                console.log('Using sample data as fallback');
                // Return sample data if table doesn't exist yet
                return [
                    { branch_id: 1, name: 'Main Branch', location: 'Toronto' },
                    { branch_id: 2, name: 'Lower Mainland', location: 'Vancouver' },
                    { branch_id: 3, name: 'East Branch', location: 'Montreal' }
                ];
            }
        });
    } catch (err) {
        console.error('Error fetching branches:', err);
        return [];
    }
}

// Add new branch
async function addBranch(name, location) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `INSERT INTO Branch (name, location) VALUES (:name, :location)`,
                    [name, location],
                    { autoCommit: true }
                );
                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting branch:', e.message);
                return false;
            }
        });
    } catch (err) {
        console.error('Error adding branch:', err);
        return false;
    }
}

// ------------ Asset functions ------------

// Get assets by branch
async function getAssetsByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT asset_id, status, last_service_date, install_date, branch_id
                     FROM Asset 
                     WHERE branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Asset table access failed:', e.message);
                // Return sample data if table doesn't exist yet
                return [
                    { asset_id: 1, status: 'Operational', last_service_date: '2025-01-15', install_date: '2023-06-10' },
                    { asset_id: 2, status: 'Under Maintenance', last_service_date: '2025-02-20', install_date: '2023-07-15' }
                ];
            }
        });
    } catch (err) {
        console.error('Error fetching assets:', err);
        return [];
    }
}

async function getMaintenanceByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT m.record_id, m.update_specs, m.asset_maintained, m.employee_id
                     FROM Maintenance_Record m
                     JOIN Employees e ON m.employee_id = e.employee_id
                     JOIN Branch b ON e.branch_id = b.branch_id
                     WHERE b.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Maintenance Record table access failed:', e.message);
                throw e;
            }
        });
    } catch (err) {
        console.error('Error fetching maintenance records:', err);
        return [];
    }
}

async function getRackAssetsByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT ra.asset_id, ra.rack_location, ra.section_on_rack, ra.rack_unit_size, ra.power_source_id
                     FROM Rack_Asset ra
                     JOIN Asset a ON ra.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Rack Asset table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching rack assets:', err);
        return [];
    }
}

async function getPowerSourcesByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT ps.asset_id, ps.current_rating, ps.power_source_type, ps.voltage
                     FROM Power_Source ps
                     JOIN Asset a ON ps.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Power Source table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching power sources:', err);
        return [];
    }
}

async function getCablingByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT c.cable_id, c.length, c.cable_type
                     FROM Cabling c
                     JOIN Asset a ON c.cable_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                console.log(result);
                return result.rows;
            } catch (e) {
                console.log('Cabling table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching cabling:', err);
        return [];
    }
}

async function getPowerCablingByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT pc.cable_id, pc.current_rating, pc.p_cable_type, c.length
                     FROM Power_Cables pc
                     JOIN Cabling c ON pc.cable_id = c.cable_id
                     JOIN Asset a ON c.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Power Cabling table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching power cabling:', err);
        return [];
    }
}

async function getDataCablingByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT dc.cable_id, dc.bandwidth, dc.d_cable_type, c.length
                     FROM Data_Cables dc
                     JOIN Cabling c ON dc.cable_id = c.cable_id
                     JOIN Asset a ON c.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Data Cabling table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching data cabling:', err);
        return [];
    }
}

async function getServersByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT d.asset_id, d.server_type, d.ip_address, ra.rack_location
                     FROM Dserver d
                     JOIN Rack_Asset ra ON d.asset_id = ra.asset_id
                     JOIN Asset a ON ra.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Server table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching servers:', err);
        return [];
    }
}

async function getStorageByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT s.asset_id, s.capacity, s.storage_type, ra.rack_location
                     FROM Storage s
                     JOIN Rack_Asset ra ON s.asset_id = ra.asset_id
                     JOIN Asset a ON ra.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Storage table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching storage:', err);
        return [];
    }
}

async function getRacksByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT r.rack_location, r.rack_size
                     FROM Rack r
                     JOIN Rack_Asset ra ON r.rack_location = ra.rack_location
                     JOIN Asset a ON ra.asset_id = a.asset_id
                     WHERE a.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                console.log(result);
                return result.rows;
            } catch (e) {
                console.log('Rack table access failed:', e.message);
                return [];
            }
        });
    } catch (err) {
        console.error('Error fetching racks:', err);
        return [];
    }
}

// Add server (helper for addRackAsset)
async function addServer(assetId, serverType, ipAddress) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the server
            const result = await connection.execute(
                `INSERT INTO Dserver (asset_id, server_type, ip_address) 
                 VALUES (:assetId, :serverType, :ipAddress)`,
                [assetId, serverType, ipAddress],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Server:', err);
        return false;
    }
}

// Add storage (helper for addRackAsset)
async function addStorage(assetId, capacity, storageType) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the storage
            const result = await connection.execute(
                `INSERT INTO Storage (asset_id, capacity, storage_type) 
                 VALUES (:assetId, :capacity, :storageType)`,
                [assetId, capacity, storageType],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Storage:', err);
        return false;
    }
}

// Add rack asset (will be helper for add asset)
async function addRackAsset(assetId, rackLocation, sectionOnRack, rackUnitSize, powerSourceID, type, serverType, ipAddress, capacity, storageType) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                //Check Rack exists
                let rackExists = false;
                try {const checkRack = await connection.execute(
                    'SELECT 1 FROM Rack WHERE rack_location = :rackLocation',
                    [rackLocation]
                );
                rackExists = checkRack.rows.length > 0;
                } catch (e) {
                    console.log('Rack table access failed:', e.message);
                }
                
                if (!rackExists) {
                    console.log('Rack does not exist. Cannot insert asset.');
                    return false;
                }

                //Check power source exists
                let powerExists = false;
                try {const checkPowerSource = await connection.execute(
                    'SELECT 1 FROM Power_Source WHERE asset_id = :powerSourceID',
                    [powerSourceID]
                );
                powerExists = checkPowerSource.rows.length > 0;
                } catch (e) {
                    console.log('Power Source access failed:', e.message);
                }
                
                if (!powerExists) {
                    console.log('Power Source does not exist. Cannot insert asset.');
                    return false;
                }
                
                // Insert the rack asset
                const result = await connection.execute(
                    `INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) 
                     VALUES (:assetId, :rackLocation, :sectionOnRack, :rackUnitSize, :powerSourceID)`,
                    [assetId, rackLocation, sectionOnRack, rackUnitSize, powerSourceID],
                    { autoCommit: true }
                );

                if (type == 'Server') {
                    await addServer(assetId, serverType, ipAddress);
                } else if (type == 'Storage') {
                    await addStorage(assetId, capacity, storageType);
                }

                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting rack asset:', e.message);
                return false;
            }
        })
    } catch (err) {
        console.error('Error adding asset:', err);
        return false;
    }
}

//Add new power source
async function addPowerSource(assetId, currentRating, powerSourceType, voltage) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the power source
            const result = await connection.execute(
                `INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) 
                 VALUES (:assetId, :currentRating, :powerSourceType, :voltage)`,
                [assetId, currentRating, powerSourceType, voltage],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Power Source:', err);
        return false;
    }
}

// Add new asset
async function addAsset(status, lastServiceDate, installDate, branchId, assetType, rackLocation, sectionOnRack, rackUnitSize, powerSourceID, currentRating, powerSourceType, voltage, type, serverType, ipAddress, capacity, storageType) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Check if install_date exists in Installer table
                let installerExists = false;
                try {
                    const checkInstaller = await connection.execute(
                        'SELECT 1 FROM Installer WHERE install_date = TO_DATE(:installDate), `YYYY-MM-DD`)',
                        [installDate]
                    );
                    installerExists = checkInstaller.rows.length > 0;
                } catch (e) {
                    console.log('Installer table access failed:', e.message);
                }
                
                // Insert into Installer if needed
                if (!installerExists) {
                    try {
                        await connection.execute(
                            'INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE(:installDate), `YYYY-MM-DD`), \'Unknown\')',
                            [installDate],
                            { autoCommit: true }
                        );
                    } catch (e) {
                        console.log('Error inserting installer:', e.message);
                        return false;
                    }
                }

                // Check if brachId exists in Branch table
                let branchExists = false;
                try {
                    const checkBranch = await connection.execute(
                        'SELECT 1 FROM Branch WHERE branch_id = :branchId',
                        [branchId]
                    );
                    branchExists = checkBranch.rows.length > 0;
                } catch (e) {
                    console.log('Branch table access failed:', e.message);
                }

                //If branchId doesn't exist then stop insert
                if (!branchExists) {
                    console.log('Branch does not exist. Cannot insert asset.');
                    return false;
                }
                
                // Insert the asset
                const result = await connection.execute(
                    `INSERT INTO Asset (status, last_service_date, install_date, branch_id) 
                     VALUES (:status, TO_DATE(:lastServiceDate, 'YYYY-MM-DD'), :TO_DATE(:installDate, 'YYYY-MM-DD'), :branchId)
                     RETURNING asset_id INTO :id`,
                     {
                        status,
                        lastServiceDate,
                        installDate,
                        branchId,
                        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
                    },
                    { autoCommit: true }
                );
                const assetId = result.outBinds.id[0];

                if (assetType == 'Rack') {
                    await addRackAsset(assetId, rackLocation, sectionOnRack, rackUnitSize, powerSourceID, type, serverType, ipAddress, capacity, storageType);
                } else if (assetType == 'Power') {
                    await addPowerSource(assetId, currentRating, powerSourceType, voltage);
                }

                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting asset:', e.message);
                return false;
            }
            
        });
    } catch (err) {
        console.error('Error adding asset:', err);
        return false;
    }
}

// Get asset details
async function getAssetDetails(assetId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Try to get rack asset details
                const result = await connection.execute(
                    `SELECT r.rack_location, ra.section_on_rack, r.rack_size, 
                            ps.power_source_type, ps.voltage, ps.current_rating
                     FROM Rack_Asset ra
                     JOIN Rack r ON ra.rack_location = r.rack_location
                     JOIN Power_Source ps ON ra.power_source_id = ps.asset_id
                     WHERE ra.asset_id = :assetId`,
                    [assetId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                
                if (result.rows.length > 0) {
                    return result.rows[0];
                } else {
                    // If no rack asset details, return placeholder data
                    return {
                        rack_location: 'N/A',
                        section_on_rack: 'N/A',
                        rack_size: 'N/A',
                        power_source_type: 'N/A',
                        voltage: 'N/A',
                        current_rating: 'N/A'
                    };
                }
            } catch (e) {
                console.log('Asset details access failed:', e.message);
                // Return sample data
                return {
                    rack_location: 1,
                    section_on_rack: 'Top',
                    rack_size: 36,
                    power_source_type: 'Grid',
                    voltage: 240,
                    current_rating: 20
                };
            }
        });
    } catch (err) {
        console.error('Error fetching asset details:', err);
        return {};
    }
}

// Update asset
async function updateAsset(assetId, status, lastServiceDate, installDate, branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Check if the asset exists
                const checkAsset = await connection.execute(
                    'SELECT 1 FROM Asset WHERE asset_id = :assetId',
                    [assetId]
                );
                
                if (checkAsset.rows.length === 0) {
                    console.log('Asset not found');
                    return false;  // Asset does not exist
                }
                
                
                // Update the asset
                const result = await connection.execute(
                    `UPDATE Asset 
                     SET status = :status, 
                         last_service_date = TO_DATE(:lastServiceDate, 'YYYY-MM-DD'), 
                         install_date = TO_DATE(:installDate, 'YYYY-MM-DD'), 
                         branch_id = :branchId 
                     WHERE asset_id = :assetId`,
                    [status, lastServiceDate, installDate, branchId, assetId],
                    { autoCommit: true }
                );
                
                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error updating asset:', e.message);
                return false;
            }
        });
    } catch (err) {
        console.error('Error updating asset:', err);
        return false;
    }
}

// ------------ Employee functions ------------

// Get employees by branch
async function getEmployeesByBranch(branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                const result = await connection.execute(
                    `SELECT e.employee_id, e.job_title, w.department
                     FROM Employees e
                     JOIN WorksIn w ON e.job_title = w.job_title
                     WHERE e.branch_id = :branchId`,
                    [branchId],
                    { outFormat: oracledb.OUT_FORMAT_OBJECT }
                );
                return result.rows;
            } catch (e) {
                console.log('Employees table access failed:', e.message);
                // Return sample data
                return [
                    { employee_id: 1, job_title: 'Manager', department: 'Operations' },
                    { employee_id: 2, job_title: 'Engineer', department: 'Engineering' }
                ];
            }
        });
    } catch (err) {
        console.error('Error fetching employees:', err);
        return [];
    }
}

// Get employees by location
async function getEmployeesByLocation(location) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Query to fetch employees working in a branch at a specific location
                const result = await connection.execute(
                    `SELECT employees.employee_id, employees.name AS employee_name, branch.name AS branch_name, branch.location
                    FROM Employees employees
                    JOIN Branch branch ON employees.branch_id = branch.branch_id
                    WHERE branch.location = :location`,
                    [location]
                );
                
                // Check if we have results
                if (result.rows && result.rows.length > 0) {
                    return result.rows.map(row => ({
                        employee_id: row[0],
                        name: row[1],
                        branch_name: row[2],
                        location: row[3]
                    }));
                } else {
                    return [];
                }
            } catch (e) {
                console.log('Error fetching employees by location:', e.message);
                return false;
            }
        });
    } catch (err) {
        console.error('Error getting employees by location:', err);
        return false;
    }
}

// Add new employee
async function addEmployee(jobTitle, branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Check if job_title exists in WorksIn table
                let jobTitleExists = false;
                try {
                    const checkJobTitle = await connection.execute(
                        'SELECT 1 FROM WorksIn WHERE job_title = :jobTitle',
                        [jobTitle]
                    );
                    jobTitleExists = checkJobTitle.rows.length > 0;
                } catch (e) {
                    console.log('WorksIn table access failed:', e.message);
                }
                
                // Insert into WorksIn if needed
                if (!jobTitleExists) {
                    try {
                        // Determine department based on job title
                        let department = 'General';
                        if (jobTitle.includes('Engineer')) department = 'Engineering';
                        else if (jobTitle.includes('Manager')) department = 'Management';
                        else if (jobTitle.includes('Tech')) department = 'Technical';
                        else if (jobTitle.includes('Supervisor') || jobTitle.includes('Recruiter')) department = 'HR';
                        else if (jobTitle.includes('Analyst')) department = 'Analytics';
                        
                        await connection.execute(
                            'INSERT INTO WorksIn (job_title, department) VALUES (:jobTitle, :department)',
                            [jobTitle, department],
                            { autoCommit: true }
                        );
                    } catch (e) {
                        console.log('Error inserting WorksIn:', e.message);
                        return false;
                    }
                }
                
                // Insert the employee
                const result = await connection.execute(
                    `INSERT INTO Employees (job_title, branch_id) VALUES (:jobTitle, :branchId)`,
                    [jobTitle, branchId],
                    { autoCommit: true }
                );
                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting employee:', e.message);
                return false;
            }
        });
    } catch (err) {
        console.error('Error adding employee:', err);
        return false;
    }
}

async function deleteEmployee(employeeId) {
    console.log(employeeId);
    try {
        return await withOracleDB(async (connection) => {
            try {
                // First, check if the employee exists
                const checkEmployeeExists = await connection.execute(
                    'SELECT 1 FROM Employees WHERE employee_id = :employeeId',
                    [employeeId]
                );

                if (checkEmployeeExists.rows.length === 0) {
                    console.log('Employee not found');
                    return false; // Employee does not exist
                }

                await connection.execute(
                    `DELETE FROM works_on WHERE employee_id = :employeeId`,
                    [employeeId]
                );

                // 2. Delete the employee record from the Employees table
                const result = await connection.execute(
                    `DELETE FROM Employees WHERE employee_id = :employeeId`,
                    [employeeId]
                );

                // Commit the transaction to make the changes permanent
                await connection.execute('COMMIT');

                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error deleting employee:', e.message);
                return false;
            }
        });
    } catch (err) {
        console.error('Error deleting employee:', err);
        return false;
    }
}

// Search functionality
// Condtion ex: const conditions = [{ attribute: 'status', operator: '=', value: 'Operational', logic: 'AND'}]

async function searchBranches(conditions) {
    try {
        return await withOracleDB(async (connection) => {
            // Construct the base SQL query (Selects everything)
            let query = 'SELECT * FROM Branch WHERE 1=1';
    
            // Array to store condition values
            let values = [];
    
            // Dynamically build the WHERE conditions
            if (conditions) {
                conditions.forEach((condition, index) => {
                    const { attribute, operator, value, logicalOperator } = condition;
    
                    // Generate a unique bind variable name for each condition to prevent SQL injection
                    const bindVariableName = `:value${index}`;
    
                    // Append condition to the query with a bind variable
                    query += ` ${logicalOperator} ${attribute} ${operator} ${bindVariableName}`;
    
                    // Add the value to the values array to be passed into the execute method
                    values.push(value);
                });
            }
    
            // Execute the query with dynamically added conditions and bind variables
            const result = await connection.execute(query, values, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    
            console.log(result); // For debugging, you can log the result to check the outcome
            return result.rows;
        });
    } catch (error) {
        console.error('Error searching branches:', error);
        throw error;
    }
    
}

// Projection
async function projection(relationName, selectedColumns) {
    try {
        return await withOracleDB(async (connection) => {
            // Build the SQL query dynamically with the selected columns
            const columns = selectedColumns.join(', '); // Concatenate columns
            const query = `SELECT ${columns} FROM ${relationName}`;

            // Execute the query and return the results
            const result = await connection.execute(query);
            return result.rows; // Assuming the result has a `rows` property with the data
        });
    } catch (error) {
        console.error("Error executing projection:", error);
        throw error;
    }
}

// Add new Rack
async function addRack(rackSize) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the Rack
            const result = await connection.execute(
                `INSERT INTO Rack (rack_size) 
                 VALUES (:rackSize)`,
                [rackSize],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Rack:', err);
        return false;
    }
}

//Add new maintenance record
async function addMaintenanceRecord(updateSpecs, assetMaintained, employeeID, updateDate) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                //Check DateUpdated exists
                let dateExist = false;
                try {const checkDate = await connection.execute(
                    'SELECT 1 FROM DateUpdated WHERE update_specs = :updateSpecs AND asset_maintained = :assetMaintained',
                    [updateSpecs, assetMaintained]
                );
                dateExist = checkDate.rows.length > 0;
                } catch (e) {
                    console.log('DateUpdated table access failed:', e.message);
                }
                
                //Insert into DateUpdated if necessary
                if (!dateExist) {
                    try {
                        await connection.execute(
                            'INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES (:updateSpecs, :assetMaintained, TO_DATE(:updateDate, `YYYY-MM-DD`))',
                            [updateSpecs, assetMaintained, updateDate],
                            { autoCommit: true }
                        );
                    } catch (e) {
                        console.log('Error inserting DateUpdated:', e.message);
                        return false;
                    }
                }

                //Check employee exists
                let employeeExists = false;
                try {const checkEmployee = await connection.execute(
                    'SELECT 1 FROM Employees WHERE employee_id = :employeeID',
                    [employeeID]
                );
                employeeExists = checkEmployee.rows.length > 0;
                } catch (e) {
                    console.log('Employee access failed:', e.message);
                }
                
                if (!employeeExists) {
                    console.log('Employee does not exist. Cannot insert maintenance record.');
                    return false;
                }
                
                // Insert the Maintenance record
                const result = await connection.execute(
                    `INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) 
                     VALUES (:updateSpecs, :assetMaintained, :employeeID)`,
                    [updateSpecs, assetMaintained, employeeID],
                    { autoCommit: true }
                );

                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting maintenance record:', e.message);
                return false;
            }
        })
    } catch (err) {
        console.error('Error adding maintencance record:', err);
        return false;
        }
}


// Add new works on
async function addWorksOn(assetID, employeeID) {
    try {
        return await withOracleDB(async (connection) => {

            //Check asset exists
            let assetExists = false;
                try {const checkAsset = await connection.execute(
                    'SELECT 1 FROM Asset WHERE asset_id = :assetID',
                    [assetID]
                );
                assetExists = checkAsset.rows.length > 0;
                } catch (e) {
                    console.log('Asset access failed:', e.message);
                }
                
                if (!assetExists) {
                    console.log('Asset does not exist. Cannot insert works_on.');
                    return false;
                }

            //Check employee exists
            let employeeExists = false;
                try {const checkEmployee = await connection.execute(
                    'SELECT 1 FROM Employees WHERE employee_id = :employeeID',
                    [employeeID]
                );
                employeeExists = checkEmployee.rows.length > 0;
                } catch (e) {
                    console.log('Employee access failed:', e.message);
                }
                
                if (!employeeExists) {
                    console.log('Employee does not exist. Cannot insert works_on.');
                    return false;
                }

            // Insert the works_on
            const result = await connection.execute(
                `INSERT INTO works_on (asset_id, employee_id) 
                 VALUES (:assetID, :employeeID)`,
                [assetID, employeeID],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding works_on:', err);
        return false;
    }
}

// Add data cable (helper for addCabling)
async function addDataCable(cablingID, bandwidth, dcableType) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the server
            const result = await connection.execute(
                `INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) 
                 VALUES (:cablingID, :bandwidth, :dcableType)`,
                [cablingID, bandwidth, dcableType],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Data Cable:', err);
        return false;
    }
}

// Add power Cable (helper for addCabling)
async function addPowerCable(cablingID, currentRating, pcableType) {
    try {
        return await withOracleDB(async (connection) => {
            // Insert the power cabling
            const result = await connection.execute(
                `INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) 
                 VALUES (:cablingID, :currentRating, :pcableType)`,
                [cablingID, currentRating, pcableType],
                { autoCommit: true }
            );
            return result.rowsAffected && result.rowsAffected > 0;
        })
    } catch (err) {
        console.error('Error adding Power Cable:', err);
        return false;
    }
}

// Add cabling
async function addCabling(length, type, currentRating, pcableType, bandwidth, dcableType) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Insert the cabling
                const result = await connection.execute(
                    `INSERT INTO Cabling (length) 
                     VALUES (:length)
                     RETURNING cable_id INTO :id`,
                     {
                        length,
                        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
                    },
                    { autoCommit: true }
                );
                const cablingID = result.outBinds.id[0];

                if (type == 'Power') {
                    await addPowerCable(cablingID, currentRating, pcableType);
                } else if (type == 'Data') {
                    await addDataCable(cablingID, bandwidth, dcableType);
                }

                return result.rowsAffected && result.rowsAffected > 0;
            } catch (e) {
                console.log('Error inserting cabling:', e.message);
                return false;
            }
        })
    } catch (err) {
        console.error('Error adding cabling:', err);
        return false;
    }
}

//GroupBy aggregation function
async function maxVoltPowerSource() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT power_source_type, MAX(voltage) AS max_voltage
             FROM Power_Source
             GROUP BY power_source_type`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    });
}

//GroupBy Aggregation with HAVING
async function validBranch() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT branch_id AS valid_branch
             FROM Employees
             GROUP BY branch_id
             HAVING COUNT(*) >= 2`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    });
}

//Nested Aggregation with GROUPBY
async function maxAverageVoltagePowerSource() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT power_source_type
            FROM Power_Source
            GROUP BY power_source_type
            HAVING AVG(voltage) >= ALL (
                SELECT AVG(voltage)
                FROM Power_Source
                GROUP BY power_source_type);`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    });
}

//Division function
async function allRackAssetEmployees() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT e.employee_id
            FROM Employees e
            WHERE NOT EXISTS (
                SELECT ra.asset_id
                FROM Rack_Asset ra
                MINUS
                SELECT w.asset_id
                FROM works_on w
                WHERE w.employee_id = e.employee_id);`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    });
}


module.exports = {
    testOracleConnection,
    getAllBranches,
    addBranch,
    getAssetsByBranch,
    addAsset,
    getAssetDetails,
    getEmployeesByBranch,
    addEmployee,
    addWorksOn,
    addMaintenanceRecord,
    addRack,
    addCabling,
    deleteEmployee,
    maxVoltPowerSource,
    maxAverageVoltagePowerSource,
    validBranch,
    allRackAssetEmployees,
    projection,
    getEmployeesByLocation,
    updateAsset,
    searchAssets,
    searchBranches,
    getMaintenanceByBranch,
    getRackAssetsByBranch,
    getPowerSourcesByBranch,
    getCablingByBranch,
    getPowerCablingByBranch,
    getDataCablingByBranch,
    getServersByBranch,
    getStorageByBranch,
    getRacksByBranch,
}; 