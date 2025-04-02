// This file is modified from sample project to cover more edge cases, more commments as I learn.
const fs = require('fs');

/**
 * Loads environment variables from a .env file
 * @param {string} envPath - Path to the .env file
 * @returns {object} - Object containing the loaded environment variables
 */
function loadEnvFile(envPath) {
    // Try catch block to handle errors (in case, good practice for coding learnt from CPSC210)
    // If and else replaced with try catch. 
    try {
        // Check if the .env file exists
        if (!fs.existsSync(envPath)) {
            console.error(`.env file does not exist at ${envPath}`);
            return {};
        }

        // Read the .env file
        const envContent = fs.readFileSync(envPath, 'utf8');
        const envVariables = {};

        // Parse each line to extract key-value pairs
        envContent.split('\n').forEach(line => {
            // Skip empty lines and comments
            if (!line || line.startsWith('#')) return;

            // Extract key and value
            const [key, ...valueParts] = line.split('=');
            if (key && valueParts.length > 0) {
                const value = valueParts.join('=').trim();
                // Remove quotes if present
                envVariables[key.trim()] = value.replace(/^["'](.*)["']$/, '$1');
            }
        });

        // Return the environment variables, same as sample project
        return envVariables;
    } catch (error) {
        // If error, print error message and return empty object (this if for debugging purposes)
        console.error(`Error loading .env file: ${error.message}`);
        return {};
    }
}

module.exports = loadEnvFile; 