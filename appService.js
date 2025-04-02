// Sample file for appService.js so I can work on front end while team works on SQL
const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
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
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

// Comment this out until your team completes the SQL setup
// initializeConnectionPool();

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
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    // Just return false for now since the team is working on SQL
    return false;
    
    // Uncomment when SQL team is ready
    // return await withOracleDB(async (connection) => {
    //     return true;
    // }).catch(() => {
    //     return false;
    // });
}

// Function to get all data centers (placeholder)
async function getAllDataCenters() {
    // Placeholder data until SQL team completes their work
    return [
        { id: 1, name: 'DC North', location: 'Vancouver', capacity: 500, status: 'Active' },
        { id: 2, name: 'DC South', location: 'Richmond', capacity: 350, status: 'Active' },
        { id: 3, name: 'DC East', location: 'Burnaby', capacity: 420, status: 'Maintenance' }
    ];
    
    // Uncomment when SQL team is ready
    // return await withOracleDB(async (connection) => {
    //     const result = await connection.execute('SELECT * FROM DATA_CENTERS');
    //     return result.rows;
    // }).catch(() => {
    //     return [];
    // });
}

// Function to get equipment by data center ID (placeholder)
async function getEquipmentByDataCenter(dcId) {
    // Placeholder data until SQL team completes their work
    const equipmentByDC = {
        '1': [
            { id: 101, name: 'Server Rack A1', type: 'Rack', status: 'Active' },
            { id: 102, name: 'Network Switch N1', type: 'Network', status: 'Active' }
        ],
        '2': [
            { id: 201, name: 'Server Rack B1', type: 'Rack', status: 'Active' },
            { id: 202, name: 'UPS System U1', type: 'Power', status: 'Active' }
        ],
        '3': [
            { id: 301, name: 'Cooling Unit C1', type: 'Cooling', status: 'Maintenance' }
        ]
    };
    return equipmentByDC[dcId] || [];
    
    // Uncomment when SQL team is ready
    // return await withOracleDB(async (connection) => {
    //     const result = await connection.execute(
    //         'SELECT * FROM EQUIPMENT WHERE datacenter_id = :dcId',
    //         [dcId]
    //     );
    //     return result.rows;
    // }).catch(() => {
    //     return [];
    // });
}

// Function to add a new data center (placeholder)
async function addDataCenter(name, location, capacity) {
    // Just return success for now
    console.log(`Adding data center: ${name}, ${location}, ${capacity}`);
    return true;
    
    // Uncomment when SQL team is ready
    // return await withOracleDB(async (connection) => {
    //     const result = await connection.execute(
    //         `INSERT INTO DATA_CENTERS (name, location, capacity) VALUES (:name, :location, :capacity)`,
    //         [name, location, capacity],
    //         { autoCommit: true }
    //     );
    //     return result.rowsAffected && result.rowsAffected > 0;
    // }).catch(() => {
    //     return false;
    // });
}

module.exports = {
    testOracleConnection,
    getAllDataCenters,
    getEquipmentByDataCenter,
    addDataCenter
}; 