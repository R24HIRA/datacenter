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
                    `SELECT asset_id, status, last_service_date, install_date 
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

// Add new asset
async function addAsset(status, lastServiceDate, installDate, branchId) {
    try {
        return await withOracleDB(async (connection) => {
            try {
                // Check if install_date exists in Installer table
                let installerExists = false;
                try {
                    const checkInstaller = await connection.execute(
                        'SELECT 1 FROM Installer WHERE install_date = :installDate',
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
                            'INSERT INTO Installer (install_date, supplier) VALUES (:installDate, \'Unknown\')',
                            [installDate],
                            { autoCommit: true }
                        );
                    } catch (e) {
                        console.log('Error inserting installer:', e.message);
                        return false;
                    }
                }
                
                // Insert the asset
                const result = await connection.execute(
                    `INSERT INTO Asset (status, last_service_date, install_date, branch_id) 
                     VALUES (:status, :lastServiceDate, :installDate, :branchId)`,
                    [status, lastServiceDate, installDate, branchId],
                    { autoCommit: true }
                );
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
                         last_service_date = :lastServiceDate, 
                         install_date = :installDate, 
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
                    `SELECT employees.employee_id, employees.name, branch.branch_name, branch.location
                     FROM employees
                     JOIN branch ON employees.branch_id = branch.branch_id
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

                // Delete the employee
                const result = await connection.execute(
                    `DELETE FROM Employees WHERE employee_id = :employeeId`,
                    [employeeId],
                    { autoCommit: true }
                );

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

async function searchAssets(conditions) {
    try {
        return await withOracleDB(async (connection) => {
            // Construct the base SQL query (Selects everything)
            let query = 'SELECT * FROM Asset WHERE 1=1';

            // Array to store condition values
            let values = [];
            
            // Dynamically build the WHERE conditions
            if (conditions) {
                conditions.forEach((condition) => {
                    const { attribute, operator, value, logic } = condition;

                    // Handle different logic (AND/OR)

                    query += `${logic} ${attribute} ${operator} ${value}`;

                    values.push(value);
                });
            }

            // Execute the query with dynamically added conditions
            const result = await connection.execute(query, values, { outFormat: oracledb.OUT_FORMAT_OBJECT });
            return result.rows;
        });
    } catch (error) {
        console.error('Error searching assets:', error);
        throw error;
    }
}

// Projection
async function projection(relationName, selectedColumns) {
    try {
        return await withDatabaseConnection(async (connection) => {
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


// Keep the original datacenter functions for backward compatibility
async function getAllDataCenters() {
    return await getAllBranches();
}

async function getEquipmentByDataCenter(dcId) {
    return await getAssetsByBranch(dcId);
}

async function addDataCenter(name, location, capacity) {
    return await addBranch(name, location);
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
    deleteEmployee,
    // Keep backward compatibility
    getAllDataCenters,
    getEquipmentByDataCenter,
    addDataCenter
}; 