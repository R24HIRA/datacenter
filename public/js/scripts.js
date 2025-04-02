/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    try {
        const response = await fetch('/check-db-connection', {
            method: "GET"
        });

        // Hide the loading GIF once the response is received.
        loadingGifElem.style.display = 'none';
        // Display the statusElem's text in the placeholder.
        statusElem.style.display = 'inline';

        const text = await response.text();
        statusElem.textContent = text;
        
        // Set status element color based on connection status
        if (text === 'connected') {
            statusElem.style.color = 'green';
        } else {
            statusElem.style.color = 'red';
        }
    } catch (error) {
        console.error('Error checking DB connection:', error);
        // Make sure we hide the loading gif and show an error message in case of errors
        loadingGifElem.style.display = 'none';
        statusElem.style.display = 'inline';
        statusElem.textContent = 'connection error';  
        statusElem.style.color = 'red';
    }
}

// Fetches and displays branches
async function fetchAndDisplayBranches() {
    const tableElement = document.getElementById('branchesTable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/api/branches', {
        method: 'GET'
    });

    try {
        const responseData = await response.json();
        const branches = responseData.data || [
            { branch_id: 1, name: 'Main Branch', location: 'Toronto' },
            { branch_id: 2, name: 'Lower Mainland', location: 'Vancouver' },
            { branch_id: 3, name: 'East Branch', location: 'Montreal' },
            { branch_id: 4, name: 'Central Branch', location: 'Calgary' },
            { branch_id: 5, name: 'North Branch', location: 'Edmonton' }
        ];

        // Always clear old, already fetched data before new fetching process.
        if (tableBody) {
            tableBody.innerHTML = '';
        }

        branches.forEach(branch => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const idCell = row.insertCell(0);
            idCell.textContent = branch.branch_id;
            
            const nameCell = row.insertCell(1);
            nameCell.textContent = branch.name;
            
            const locationCell = row.insertCell(2);
            locationCell.textContent = branch.location;
            
            const actionsCell = row.insertCell(3);
            actionsCell.innerHTML = `
                <button onclick="viewBranchAssets(${branch.branch_id}, '${branch.name}')">View Assets</button>
                <button onclick="viewBranchEmployees(${branch.branch_id}, '${branch.name}')">View Employees</button>
            `;
        });

        // Populate dropdowns
        populateBranchDropdowns(branches);
    } catch (error) {
        console.error('Error fetching branches:', error);
    }
}

// Function to populate branch dropdowns in forms
function populateBranchDropdowns(branches) {
    const assetBranchDropdown = document.getElementById('assetBranch');
    const employeeBranchDropdown = document.getElementById('employeeBranch');
    
    if (assetBranchDropdown) {
        assetBranchDropdown.innerHTML = '<option value="">Select Branch</option>';
        branches.forEach(branch => {
            const option = document.createElement('option');
            option.value = branch.branch_id;
            option.textContent = branch.name;
            assetBranchDropdown.appendChild(option);
        });
    }
    
    if (employeeBranchDropdown) {
        employeeBranchDropdown.innerHTML = '<option value="">Select Branch</option>';
        branches.forEach(branch => {
            const option = document.createElement('option');
            option.value = branch.branch_id;
            option.textContent = branch.name;
            employeeBranchDropdown.appendChild(option);
        });
    }
}

// Function to view assets for a specific branch
async function viewBranchAssets(branchId, branchName) {
    document.getElementById('selectedBranch').textContent = `Branch: ${branchName}`;
    
    const response = await fetch(`/api/branches/${branchId}/assets`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const assets = responseData.data || [
            { asset_id: 1, status: 'Operational', last_service_date: '2025-01-15', install_date: '2023-06-10' },
            { asset_id: 6, status: 'Operational', last_service_date: '2025-01-15', install_date: '2023-06-10' }
        ];
        
        const tableBody = document.querySelector('#assetsTable tbody');
        tableBody.innerHTML = '';
        
        assets.forEach(asset => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const idCell = row.insertCell(0);
            idCell.textContent = asset.asset_id;
            
            const statusCell = row.insertCell(1);
            statusCell.textContent = asset.status;
            
            const lastServiceCell = row.insertCell(2);
            lastServiceCell.textContent = asset.last_service_date;
            
            const installDateCell = row.insertCell(3);
            installDateCell.textContent = asset.install_date;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewAssetDetails(${asset.asset_id})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching assets:', error);
    }
}

// Function to view employees for a specific branch
async function viewBranchEmployees(branchId, branchName) {
    document.getElementById('selectedBranch').textContent = `Branch: ${branchName}`;
    
    const response = await fetch(`/api/branches/${branchId}/employees`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const employees = responseData.data || [
            { employee_id: 1, job_title: 'Manager', department: 'Operations' },
            { employee_id: 7, job_title: 'Engineer', department: 'Engineering' }
        ];
        
        const tableBody = document.querySelector('#employeesTable tbody');
        tableBody.innerHTML = '';
        
        employees.forEach(employee => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const idCell = row.insertCell(0);
            idCell.textContent = employee.employee_id;
            
            const jobTitleCell = row.insertCell(1);
            jobTitleCell.textContent = employee.job_title;
            
            const departmentCell = row.insertCell(2);
            departmentCell.textContent = employee.department || 'N/A';
        });
        
        // Populate employee dropdowns
        populateEmployeeDropdowns(employees);
    } catch (error) {
        console.error('Error fetching employees:', error);
    }
}

// Function to view details for a specific asset (rack asset)
async function viewAssetDetails(assetId) {
    document.getElementById('selectedAsset').textContent = `Asset ID: ${assetId}`;
    
    const response = await fetch(`/api/assets/${assetId}/details`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const details = responseData.data || {
            rack_location: 1,
            section_on_rack: 'Top',
            rack_size: 36,
            power_source_type: 'Grid',
            voltage: 240,
            current_rating: 20
        };
        
        const tableBody = document.querySelector('#rackAssetTable tbody');
        tableBody.innerHTML = '';
        
        const row = tableBody.insertRow();
        
        // Create and populate cells
        const locationCell = row.insertCell(0);
        locationCell.textContent = details.rack_location;
        
        const sectionCell = row.insertCell(1);
        sectionCell.textContent = details.section_on_rack;
        
        const sizeCell = row.insertCell(2);
        sizeCell.textContent = details.rack_size;
        
        const typeCell = row.insertCell(3);
        typeCell.textContent = details.power_source_type;
        
        const voltageCell = row.insertCell(4);
        voltageCell.textContent = details.voltage;
        
        const currentCell = row.insertCell(5);
        currentCell.textContent = details.current_rating;
    } catch (error) {
        console.error('Error fetching asset details:', error);
    }
    
    // Also load maintenance records for this asset
    fetchMaintenanceRecords(assetId);
}

// Function to load maintenance records
async function fetchMaintenanceRecords(assetId = null) {
    let url = '/api/maintenance';
    if (assetId) {
        url += `?asset_id=${assetId}`;
    }
    
    const response = await fetch(url, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const records = responseData.data || [
            { record_id: 1, update_specs: 'Replaced power supply', asset_maintained: 'power_supply', employee_id: 1, update_date: '2025-02-10' },
            { record_id: 2, update_specs: 'Updated firmware', asset_maintained: 'firmware', employee_id: 2, update_date: '2025-01-15' }
        ];
        
        const tableBody = document.querySelector('#maintenanceTable tbody');
        tableBody.innerHTML = '';
        
        records.forEach(record => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const recordIdCell = row.insertCell(0);
            recordIdCell.textContent = record.record_id;
            
            const updateSpecsCell = row.insertCell(1);
            updateSpecsCell.textContent = record.update_specs;
            
            const assetMaintainedCell = row.insertCell(2);
            assetMaintainedCell.textContent = record.asset_maintained;
            
            const employeeIdCell = row.insertCell(3);
            employeeIdCell.textContent = record.employee_id;
            
            const updateDateCell = row.insertCell(4);
            updateDateCell.textContent = record.update_date;
        });
    } catch (error) {
        console.error('Error fetching maintenance records:', error);
    }
}

// Function to populate employee dropdowns in forms
function populateEmployeeDropdowns(employees) {
    const employeeDropdown = document.getElementById('maintenanceEmployee');
    
    if (employeeDropdown) {
        employeeDropdown.innerHTML = '<option value="">Select Employee</option>';
        
        employees.forEach(employee => {
            const option = document.createElement('option');
            option.value = employee.employee_id;
            option.textContent = `${employee.employee_id} - ${employee.job_title}`;
            employeeDropdown.appendChild(option);
        });
    }
}

// Add a new branch to the database
async function addBranch(event) {
    event.preventDefault();
    
    const nameValue = document.getElementById('branchName').value;
    const locationValue = document.getElementById('branchLocation').value;
    
    const response = await fetch('/api/branches', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: nameValue,
            location: locationValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addBranchResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Branch added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('branchName').value = '';
        document.getElementById('branchLocation').value = '';
        
        // Refresh branches display
        fetchAndDisplayBranches();
    } else {
        messageElement.textContent = "Error adding branch!";
        messageElement.style.color = 'red';
    }
}

// Add a new asset to the database
async function addAsset(event) {
    event.preventDefault();
    
    const statusValue = document.getElementById('assetStatus').value;
    const lastServiceDateValue = document.getElementById('lastServiceDate').value;
    const installDateValue = document.getElementById('installDate').value;
    const branchIdValue = document.getElementById('assetBranch').value;
    
    const response = await fetch('/api/assets', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            status: statusValue,
            last_service_date: lastServiceDateValue,
            install_date: installDateValue,
            branch_id: branchIdValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addAssetResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Asset added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('assetStatus').value = '';
        document.getElementById('lastServiceDate').value = '';
        document.getElementById('installDate').value = '';
        document.getElementById('assetBranch').value = '';
        
        // If a branch is currently selected, refresh its assets
        const selectedBranchText = document.getElementById('selectedBranch').textContent;
        if (selectedBranchText !== 'No branch selected') {
            const branchName = selectedBranchText.replace('Branch: ', '');
            viewBranchAssets(branchIdValue, branchName);
        }
    } else {
        messageElement.textContent = "Error adding asset!";
        messageElement.style.color = 'red';
    }
}

// Add a new rack to the database
async function addRack(event) {
    event.preventDefault();
    
    const rackSizeValue = document.getElementById('rackSize').value;
    
    const response = await fetch('/api/racks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            rack_size: rackSizeValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addRackResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Rack added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('rackSize').value = '';
    } else {
        messageElement.textContent = "Error adding rack!";
        messageElement.style.color = 'red';
    }
}

// Add a new power source to the database
async function addPowerSource(event) {
    event.preventDefault();
    
    const assetIdValue = document.getElementById('powerSourceAsset').value;
    const currentRatingValue = document.getElementById('currentRating').value;
    const powerSourceTypeValue = document.getElementById('powerSourceType').value;
    const voltageValue = document.getElementById('voltage').value;
    
    const response = await fetch('/api/power-sources', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            asset_id: assetIdValue,
            current_rating: currentRatingValue,
            power_source_type: powerSourceTypeValue,
            voltage: voltageValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addPowerSourceResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Power source added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('powerSourceAsset').value = '';
        document.getElementById('currentRating').value = '';
        document.getElementById('powerSourceType').value = '';
        document.getElementById('voltage').value = '';
    } else {
        messageElement.textContent = "Error adding power source!";
        messageElement.style.color = 'red';
    }
}

// Add a new employee to the database
async function addEmployee(event) {
    event.preventDefault();
    
    const jobTitleValue = document.getElementById('jobTitle').value;
    const branchIdValue = document.getElementById('employeeBranch').value;
    
    const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            job_title: jobTitleValue,
            branch_id: branchIdValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addEmployeeResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Employee added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('jobTitle').value = '';
        document.getElementById('employeeBranch').value = '';
        
        // If a branch is currently selected, refresh its employees
        const selectedBranchText = document.getElementById('selectedBranch').textContent;
        if (selectedBranchText !== 'No branch selected') {
            const branchName = selectedBranchText.replace('Branch: ', '');
            viewBranchEmployees(branchIdValue, branchName);
        }
    } else {
        messageElement.textContent = "Error adding employee!";
        messageElement.style.color = 'red';
    }
}

// Add a new maintenance record to the database
async function addMaintenanceRecord(event) {
    event.preventDefault();
    
    const updateSpecsValue = document.getElementById('updateSpecs').value;
    const assetMaintainedValue = document.getElementById('assetMaintained').value;
    const employeeIdValue = document.getElementById('maintenanceEmployee').value;
    
    const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            update_specs: updateSpecsValue,
            asset_maintained: assetMaintainedValue,
            employee_id: employeeIdValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addMaintenanceResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Maintenance record added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('updateSpecs').value = '';
        document.getElementById('assetMaintained').value = '';
        document.getElementById('maintenanceEmployee').value = '';
        
        // Refresh maintenance records
        fetchMaintenanceRecords();
    } else {
        messageElement.textContent = "Error adding maintenance record!";
        messageElement.style.color = 'red';
    }
}

// Add a new date update record to the database
async function addDateUpdate(event) {
    event.preventDefault();
    
    const updateSpecsValue = document.getElementById('dateUpdateSpecs').value;
    const assetMaintainedValue = document.getElementById('dateUpdateAsset').value;
    const updateDateValue = document.getElementById('updateDate').value;
    
    const response = await fetch('/api/date-updates', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            update_specs: updateSpecsValue,
            asset_maintained: assetMaintainedValue,
            update_date: updateDateValue
        })
    });
    
    const responseData = await response.json();
    const messageElement = document.getElementById('addDateUpdateResultMsg');
    
    if (responseData.success) {
        messageElement.textContent = "Date update record added successfully!";
        messageElement.style.color = 'green';
        
        // Clear form
        document.getElementById('dateUpdateSpecs').value = '';
        document.getElementById('dateUpdateAsset').value = '';
        document.getElementById('updateDate').value = '';
    } else {
        messageElement.textContent = "Error adding date update record!";
        messageElement.style.color = 'red';
    }
}

// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function() {
    // Check database connection on page load
    checkDbConnection();
    
    // Set up periodic checking of the database connection (every 10 seconds)
    setInterval(checkDbConnection, 10000);
    
    fetchAndDisplayBranches();
    
    // Set up form event listeners
    const addBranchForm = document.getElementById('addBranchForm');
    if (addBranchForm) {
        addBranchForm.addEventListener('submit', addBranch);
    }
    
    const addAssetForm = document.getElementById('addAssetForm');
    if (addAssetForm) {
        addAssetForm.addEventListener('submit', addAsset);
    }
    
    const addRackForm = document.getElementById('addRackForm');
    if (addRackForm) {
        addRackForm.addEventListener('submit', addRack);
    }
    
    const addPowerSourceForm = document.getElementById('addPowerSourceForm');
    if (addPowerSourceForm) {
        addPowerSourceForm.addEventListener('submit', addPowerSource);
    }
    
    const addEmployeeForm = document.getElementById('addEmployeeForm');
    if (addEmployeeForm) {
        addEmployeeForm.addEventListener('submit', addEmployee);
    }
    
    const addMaintenanceForm = document.getElementById('addMaintenanceForm');
    if (addMaintenanceForm) {
        addMaintenanceForm.addEventListener('submit', addMaintenanceRecord);
    }
    
    const addDateUpdateForm = document.getElementById('addDateUpdateForm');
    if (addDateUpdateForm) {
        addDateUpdateForm.addEventListener('submit', addDateUpdate);
    }
}; 