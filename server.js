const express = require('express');
const appController = require('./appController');

// Load environment variables from .env file
// Ensure your .env file has the required database credentials.
const loadEnvFile = require('./utils/envUtil');
const envVariables = loadEnvFile('./.env');

const app = express();
const PORT = envVariables.PORT || 65534;  // Adjust the PORT if needed (e.g., if you encounter a "port already occupied" error)

// Middleware setup
app.use(express.static('public'));  // Serve static files from the 'public' directory
app.use(express.json());             // Parse incoming JSON payloads


// mount the router
app.use('/', appController);

const fs = require('fs');
const oracledb = require('oracledb');

async function runSQLAndStartServer() {
    try {
        const connection = await oracledb.getConnection({
            user: envVariables.ORACLE_USER,
            password: envVariables.ORACLE_PASS,
            connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
        });

        const sql = fs.readFileSync('./database.sql', 'utf8');
        const statements = sql
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        for (const stmt of statements) {
            try {
                await connection.execute(stmt);
                console.log(`Executed: ${stmt.slice(0, 50)}...`);
            } catch (e) {
                console.error('SQL error:', e.message);
            }
        }

        await connection.close();
        console.log('SQL file executed. Starting server...');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}/`);
        });

    } catch (err) {
        console.error('Failed to connect to DB or run SQL file:', err);
    }
}

runSQLAndStartServer();

// ----------------------------------------------------------
// Starting the server
