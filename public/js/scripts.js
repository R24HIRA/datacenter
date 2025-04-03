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
// document.addEventListener('DOMContentLoaded', function() {
//     // Initialize the page
//     initPage();
    
//     // Default to viewing the first tab
//     document.getElementById('viewTab').style.display = 'block';
// });
window.branches = {};

// The searchAssets function (simulated for this example)
async function searchAssets(conditions) {
    // Simulating an async call that would query a database
    // Here you would make the actual database call (withOracleDB, for example)
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const fakeResults = [
                { id: 1, status: 'Operational', install_date: '2023-05-20' },
                { id: 2, status: 'Operational', install_date: '2023-06-15' }
            ];
            resolve(fakeResults);
        }, 1000);
    });
}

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
function populateBranchesTable() {
    const tableBody = document.querySelector('#branchesTable tbody');   

    window.branches.forEach(branch => {
        const row = tableBody.insertRow();
    
        // Create and populate cells with input fields and default values
    
        // Branch ID (read-only)
        const idCell = row.insertCell(0);
        const idInput = document.createElement('input');
        idInput.type = 'text';
        idInput.value = branch.BRANCH_ID;
        idInput.disabled = true;  // Making it read-only (you can remove this line if you want it editable)
        idCell.appendChild(idInput);
    
        // Branch Name (editable)
        const nameCell = row.insertCell(1);
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.value = branch.NAME;
        nameCell.appendChild(nameInput);
    
        // Branch Location (editable)
        const locationCell = row.insertCell(2);
        const locationInput = document.createElement('input');
        locationInput.type = 'text';
        locationInput.value = branch.LOCATION;
        locationCell.appendChild(locationInput);
    
        const actionsCell = row.insertCell(3);
        actionsCell.innerHTML = `
            <button onclick="updateBranchFromInput(${branch.BRANCH_ID}, this)">Update branch</button>
        `;
    });
    
}

async function updateBranchFromInput(branchId, button) {
    const row = button.closest('tr');  // Get the row that contains the clicked button
    
    // Find the input fields in that row
    const nameInput = row.cells[1].querySelector('input');
    const locationInput = row.cells[2].querySelector('input');
    
    const name = nameInput.value;
    const location = locationInput.value;
    const response = await fetch('/api/update-branch', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            branchId: branchId,
            name: name,
            location: location
        })
    });
    
    const responseData = await response.json();
    fetchAllBranches();
        
        if (responseData.success) {
            alert("Branch updated successfully");
        } else {
            alert("Branch updated failed");
    }
}


// Function to view assets for a specific branch
async function viewBranchAssets(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/assets`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const assets = responseData.data;
        
        const tableBody = document.querySelector('#assetsTable tbody');        
        assets.forEach(asset => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const idCell = row.insertCell(0);
            idCell.textContent = asset.ASSET_ID;
            
            const statusCell = row.insertCell(1);
            statusCell.textContent = asset.STATUS;
            
            const lastServiceCell = row.insertCell(2);
            lastServiceCell.textContent = asset.LAST_SERVICE_DATE;
            
            const installDateCell = row.insertCell(3);
            installDateCell.textContent = asset.INSTALL_DATE;

            const branchIdCell = row.insertCell(4);
            branchIdCell.textContent = asset.BRANCH_ID;
            
            const actionsCell = row.insertCell(5);
            actionsCell.innerHTML = `
                <button onclick="viewBranchEmployees(${asset.ASSET_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching assets:', error);
    }
}

// Function to view employees for a specific branch
async function viewBranchEmployees(branch) {    
    const branchId = branch.BRANCH_ID;
    const response = await fetch(`/api/branches/${branchId}/employees`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const employees = responseData.data;

        const tableBody = document.querySelector('#employeesTable tbody');        
        employees.forEach(employee => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const idCell = row.insertCell(0);
            idCell.textContent = employee.EMPLOYEE_ID;
            
            const jobTitleCell = row.insertCell(1);
            jobTitleCell.textContent = employee.JOB_TITLE;
            
            const branchIdCell = row.insertCell(2);
            branchIdCell.textContent = branch.BRANCH_ID;
            
            const departmentCell = row.insertCell(3);
            departmentCell.textContent = employee.DEPARTMENT;

            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="deleteEmployee(${employee.EMPLOYEE_ID})">Delete Employee</button>
            `;
        });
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
        const details = responseData.data;
        
        const tableBody = document.querySelector('#rackAssetTable tbody');
        tableBody.innerHTML = '';
        
        const row = tableBody.insertRow();
        
        // Create and populate cells
        const locationCell = row.insertCell(0);
        locationCell.textContent = details.RACK_LOCATION;
        
        const sectionCell = row.insertCell(1);
        sectionCell.textContent = details.SECTION_ON_RACK;
        
        const sizeCell = row.insertCell(2);
        sizeCell.textContent = details.RACK_SIZE;
        
        const typeCell = row.insertCell(3);
        typeCell.textContent = details.POWER_SOURCE_TYPE;
        
        const voltageCell = row.insertCell(4);
        voltageCell.textContent = details.VOLTAGE;
        
        const currentCell = row.insertCell(5);
        currentCell.textContent = details.CURRENT_RATING;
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
        const records = responseData.data;
        
        const tableBody = document.querySelector('#maintenanceTable tbody');
        tableBody.innerHTML = '';
        
        records.forEach(record => {
            const row = tableBody.insertRow();
            
            // Create and populate cells
            const recordIdCell = row.insertCell(0);
            recordIdCell.textContent = record.RECORD_ID;
            
            const updateSpecsCell = row.insertCell(1);
            updateSpecsCell.textContent = record.UPDATE_SPECS;
            
            const assetMaintainedCell = row.insertCell(2);
            assetMaintainedCell.textContent = record.ASSET_MAINTAINED;
            
            const employeeIdCell = row.insertCell(3);
            employeeIdCell.textContent = record.EMPLOYEE_ID;
            
            const updateDateCell = row.insertCell(4);
            updateDateCell.textContent = record.UPDATE_DATE;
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
            option.value = employee.EMPLOYEE_ID;
            option.textContent = `${employee.EMPLOYEE_ID} - ${employee.JOB_TITLE}`;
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
            viewBranchEmployees(branch);
        }
    } else {
        messageElement.textContent = "Error adding employee!";
        messageElement.style.color = 'red';
    }
}

async function deleteEmployee(employee_id) {
    const response = await fetch('/api/deleteEmployee', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            employee_id: employee_id,
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('addEmployeeResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Employee deleted successfully!";
        messageElement.style.color = 'green';
        const tableBody = document.querySelector(`#employeesTable tbody`);
        if (tableBody) {
            tableBody.innerHTML = '';
        }
        window.branches.forEach(branch => {
            viewBranchEmployees(branch)
        });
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

// Toggle fields based on asset type selection
function toggleAssetTypeFields() {
    const assetType = document.getElementById('assetType').value;
    const rackFields = document.getElementById('rackFields');
    const powerFields = document.getElementById('powerFields');
    
    if (assetType === 'Rack') {
        rackFields.style.display = 'block';
        powerFields.style.display = 'none';
        
        // Make rack fields required
        document.getElementById('rackLocation').required = true;
        document.getElementById('sectionOnRack').required = true;
        document.getElementById('powerSourceId').required = true;
        document.getElementById('rackType').required = true;
        
        // Make power fields not required
        document.getElementById('currentRating').required = false;
        document.getElementById('powerSourceType').required = false;
        document.getElementById('voltage').required = false;
        
        // Initialize the rack type fields
        toggleRackAssetTypeFields();
    } 
    else if (assetType === 'Power') {
        rackFields.style.display = 'none';
        powerFields.style.display = 'block';
        
        // Make rack fields not required
        document.getElementById('rackLocation').required = false;
        document.getElementById('sectionOnRack').required = false;
        document.getElementById('powerSourceId').required = false;
        document.getElementById('rackType').required = false;
        
        // Hide any server or storage fields that might be visible
        document.getElementById('serverFields').style.display = 'none';
        document.getElementById('storageFields').style.display = 'none';
        
        // Make power fields required
        document.getElementById('currentRating').required = true;
        document.getElementById('powerSourceType').required = true;
        document.getElementById('voltage').required = true;
    } 
    else {
        rackFields.style.display = 'none';
        powerFields.style.display = 'none';
        
        // Hide any server or storage fields that might be visible
        document.getElementById('serverFields').style.display = 'none';
        document.getElementById('storageFields').style.display = 'none';
        
        // Make all fields not required
        document.getElementById('rackLocation').required = false;
        document.getElementById('sectionOnRack').required = false;
        document.getElementById('powerSourceId').required = false;
        document.getElementById('rackType').required = false;
        document.getElementById('currentRating').required = false;
        document.getElementById('powerSourceType').required = false;
        document.getElementById('voltage').required = false;
    }
}

// Toggle fields based on rack asset type selection
function toggleRackAssetTypeFields() {
    const rackType = document.getElementById('rackType').value;
    const serverFields = document.getElementById('serverFields');
    const storageFields = document.getElementById('storageFields');
    
    if (rackType === 'Server') {
        serverFields.style.display = 'block';
        storageFields.style.display = 'none';
        
        // Make server fields required
        document.getElementById('serverType').required = true;
        document.getElementById('ipAddress').required = true;
        
        // Make storage fields not required
        document.getElementById('capacity').required = false;
        document.getElementById('storageType').required = false;
    } 
    else if (rackType === 'Storage') {
        serverFields.style.display = 'none';
        storageFields.style.display = 'block';
        
        // Make server fields not required
        document.getElementById('serverType').required = false;
        document.getElementById('ipAddress').required = false;
        
        // Make storage fields required
        document.getElementById('capacity').required = true;
        document.getElementById('storageType').required = true;
    } 
    else {
        serverFields.style.display = 'none';
        storageFields.style.display = 'none';
        
        // Make all fields not required
        document.getElementById('serverType').required = false;
        document.getElementById('ipAddress').required = false;
        document.getElementById('capacity').required = false;
        document.getElementById('storageType').required = false;
    }
}

// Toggle fields based on cabling type selection
function toggleCablingTypeFields() {
    const cablingType = document.getElementById('cablingType').value;
    const powerCableFields = document.getElementById('powerCableFields');
    const dataCableFields = document.getElementById('dataCableFields');
    
    if (cablingType === 'Power') {
        powerCableFields.style.display = 'block';
        dataCableFields.style.display = 'none';
        
        // Make power cable fields required
        document.getElementById('cableCurrent').required = true;
        document.getElementById('pCableType').required = true;
        
        // Make data cable fields not required
        document.getElementById('bandwidth').required = false;
        document.getElementById('dCableType').required = false;
    } 
    else if (cablingType === 'Data') {
        powerCableFields.style.display = 'none';
        dataCableFields.style.display = 'block';
        
        // Make power cable fields not required
        document.getElementById('cableCurrent').required = false;
        document.getElementById('pCableType').required = false;
        
        // Make data cable fields required
        document.getElementById('bandwidth').required = true;
        document.getElementById('dCableType').required = true;
    } 
    else {
        powerCableFields.style.display = 'none';
        dataCableFields.style.display = 'none';
        
        // Make all fields not required
        document.getElementById('cableCurrent').required = false;
        document.getElementById('pCableType').required = false;
        document.getElementById('bandwidth').required = false;
        document.getElementById('dCableType').required = false;
    }
}

// Function to handle Employee Works On form submission
function assignEmployeeToAsset(e) {
    e.preventDefault();
    
    const employeeId = document.getElementById('worksOnEmployeeId').value;
    const assetId = document.getElementById('worksOnAssetId').value;
    const resultMsgElement = document.getElementById('employeeWorksOnResultMsg');
    
    if (!employeeId || !assetId) {
        resultMsgElement.textContent = 'Please fill in all fields';
        resultMsgElement.style.color = 'red';
        return;
    }
    
    // Here we would normally send data to the server
    // For now, just show a success message
    console.log(`Assigning Employee ID ${employeeId} to Asset ID ${assetId}`);
    
    resultMsgElement.textContent = `Employee #${employeeId} successfully assigned to Asset #${assetId}`;
    resultMsgElement.style.color = 'green';
    
    // Reset the form
    document.getElementById('employeeWorksOnForm').reset();
}

// Function to handle Employee form submission
function addEmployee(e) {
    e.preventDefault();
    
    const jobTitle = document.getElementById('jobTitle').value;
    const department = document.getElementById('department').value;
    const branchId = document.getElementById('employeeBranch').value;
    const resultMsgElement = document.getElementById('addEmployeeResultMsg');
    
    if (!jobTitle || !department || !branchId) {
        resultMsgElement.textContent = 'Please fill in all fields';
        resultMsgElement.style.color = 'red';
        return;
    }
    
    // Here we would normally send data to the server
    // For now, just show a success message
    console.log(`Adding employee with job title ${jobTitle}, department ${department}, branch ID ${branchId}`);
    
    resultMsgElement.textContent = `Employee with job title "${jobTitle}" in department "${department}" successfully added`;
    resultMsgElement.style.color = 'green';
    
    // Reset the form
    document.getElementById('addEmployeeForm').reset();
}

// Function to handle tab switching
function openTab(evt, tabName) {
    // Hide all tab content
    const tabContent = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabContent.length; i++) {
        tabContent[i].style.display = "none";
    }
    
    // Remove active class from all tab buttons
    const tabButtons = document.getElementsByClassName("tab-button");
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].className = tabButtons[i].className.replace(" active", "");
    }
    
    // Show the specific tab content
    document.getElementById(tabName).style.display = "block";
    
    // Add active class to the button that opened the tab
    evt.currentTarget.className += " active";
}

// Functions to handle UI interaction stubs - to be implemented later
function editBranch(branchId) {
    alert(`Update branch with ID ${branchId}`);
}

function deleteBranch(branchId) {
    alert(`Delete branch with ID ${branchId}`);
}

function editUser(userId) {
    alert(`Update user with ID ${userId}`);
}

function deleteUser(userId) {
    alert(`Delete user with ID ${userId}`);
}

async function viewBranchMaintenance(branch) {
    const branchId = branch.BRANCH_ID;
    const response = await fetch(`/api/branches/${branchId}/maintenance`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const maintenanceRecords = responseData.data;
        
        const tableBody = document.querySelector('#maintenanceTable tbody');        
        maintenanceRecords.forEach(record => {
            const row = tableBody.insertRow();
            
            const recordIdCell = row.insertCell(0);
            recordIdCell.textContent = record.RECORD_ID;
            
            const updateSpecsCell = row.insertCell(1);
            updateSpecsCell.textContent = record.UPDATE_SPECS;
            
            const assetMaintainedCell = row.insertCell(2);
            assetMaintainedCell.textContent = record.ASSET_MAINTAINED;
            
            const employeeIdCell = row.insertCell(3);
            employeeIdCell.textContent = record.EMPLOYEE_ID;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewMaintenanceDetails(${record.RECORD_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching maintenance records:', error);
    }
}

async function viewBranchRackAssets(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/rack-assets`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const rackAssets = responseData.data;
        
        const tableBody = document.querySelector('#rackAssetTable tbody');        
        rackAssets.forEach(asset => {
            const row = tableBody.insertRow();
            
            const assetIdCell = row.insertCell(0);
            assetIdCell.textContent = asset.ASSET_ID;
            
            const rackLocationCell = row.insertCell(1);
            rackLocationCell.textContent = asset.RACK_LOCATION;
            
            const sectionCell = row.insertCell(2);
            sectionCell.textContent = asset.SECTION_ON_RACK;
            
            const powerSourceCell = row.insertCell(3);
            powerSourceCell.textContent = asset.POWER_SOURCE_ID;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewRackAssetDetails(${asset.ASSET_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching rack assets:', error);
    }
}


// Function to view power sources for a specific branch
async function viewBranchPowerSources(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/power-sources`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const powerSources = responseData.data;
        const tableBody = document.querySelector('#powerSourcesTable tbody');        
        powerSources.forEach(source => {
            const row = tableBody.insertRow();
            
            const assetIdCell = row.insertCell(0);
            assetIdCell.textContent = source.ASSET_ID;
            
            const currentRatingCell = row.insertCell(1);
            currentRatingCell.textContent = source.CURRENT_RATING;
            
            const typeCell = row.insertCell(2);
            typeCell.textContent = source.POWER_SOURCE_TYPE;
            
            const voltageCell = row.insertCell(3);
            voltageCell.textContent = source.VOLTAGE;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewPowerSourceDetails(${source.ASSET_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching power sources:', error);
    }
}


// Function to view cabling for a specific branch
async function viewBranchCabling(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/cabling`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const cabling = responseData.data;
        const tableBody = document.querySelector('#cablingTable tbody');        
        cabling.forEach(cable => {
            const row = tableBody.insertRow();
            
            const cableIdCell = row.insertCell(0);
            cableIdCell.textContent = cable.CABLE_ID;
            
            const lengthCell = row.insertCell(1);
            lengthCell.textContent = cable.LENGTH;
            
            const typeCell = row.insertCell(2);
            typeCell.textContent = cable.CABLE_TYPE;
            
            const actionsCell = row.insertCell(3);
            actionsCell.innerHTML = `
                <button onclick="viewCablingDetails(${cable.CABLE_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching cabling details:', error);
    }
}


// Function to view power cabling for a specific branch
async function viewBranchPowerCabling(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/power-cabling`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const powerCabling = responseData.data;
        
        const tableBody = document.querySelector('#powerCablingTable tbody');        
        powerCabling.forEach(cable => {
            const row = tableBody.insertRow();
            
            const cableIdCell = row.insertCell(0);
            cableIdCell.textContent = cable.CABLE_ID;
            
            const lengthCell = row.insertCell(1);
            lengthCell.textContent = cable.LENGTH;
            
            const ratingCell = row.insertCell(2);
            ratingCell.textContent = cable.CURRENT_RATING;
            
            const typeCell = row.insertCell(3);
            typeCell.textContent = cable.CABLE_TYPE;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewPowerCablingDetails(${cable.CABLE_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching power cabling details:', error);
    }
}


// Function to view data cabling for a specific branch
async function viewBranchDataCabling(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/data-cabling`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const dataCabling = responseData.data;
        
        const tableBody = document.querySelector('#dataCablingTable tbody');        
        dataCabling.forEach(cable => {
            const row = tableBody.insertRow();
            
            const cableIdCell = row.insertCell(0);
            cableIdCell.textContent = cable.CABLE_ID;
            
            const lengthCell = row.insertCell(1);
            lengthCell.textContent = cable.LENGTH;
            
            const bandwidthCell = row.insertCell(2);
            bandwidthCell.textContent = cable.BANDWIDTH;
            
            const typeCell = row.insertCell(3);
            typeCell.textContent = cable.CABLE_TYPE;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewDataCablingDetails(${cable.CABLE_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching data cabling details:', error);
    }
}


// Function to view servers for a specific branch
async function viewBranchServers(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/servers`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const servers = responseData.data;
        
        const tableBody = document.querySelector('#serversTable tbody');        
        servers.forEach(server => {
            const row = tableBody.insertRow();
            
            const assetIdCell = row.insertCell(0);
            assetIdCell.textContent = server.ASSET_ID;
            
            const typeCell = row.insertCell(1);
            typeCell.textContent = server.SERVER_TYPE;
            
            const ipCell = row.insertCell(2);
            ipCell.textContent = server.IP_ADDRESS;
            
            const rackLocationCell = row.insertCell(3);
            rackLocationCell.textContent = server.RACK_LOCATION;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewServerDetails(${server.ASSET_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching server details:', error);
    }
}


// Function to view storage for a specific branch
async function viewBranchStorage(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/storage`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const storage = responseData.data;
        
        const tableBody = document.querySelector('#storageTable tbody');        
        storage.forEach(storageItem => {
            const row = tableBody.insertRow();
            
            const assetIdCell = row.insertCell(0);
            assetIdCell.textContent = storageItem.ASSET_ID;
            
            const capacityCell = row.insertCell(1);
            capacityCell.textContent = storageItem.CAPACITY;
            
            const typeCell = row.insertCell(2);
            typeCell.textContent = storageItem.STORAGE_TYPE;
            
            const rackLocationCell = row.insertCell(3);
            rackLocationCell.textContent = storageItem.RACK_LOCATION;
            
            const actionsCell = row.insertCell(4);
            actionsCell.innerHTML = `
                <button onclick="viewStorageDetails(${storageItem.ASSET_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching storage details:', error);
    }
}


// Function to view racks for a specific branch
async function viewBranchRacks(branch) {
    const branchId = branch.BRANCH_ID;
    
    const response = await fetch(`/api/branches/${branchId}/racks`, {
        method: 'GET'
    });
    
    try {
        const responseData = await response.json();
        const racks = responseData.data;
        
        const tableBody = document.querySelector('#racksTable tbody');        
        racks.forEach(rack => {
            const row = tableBody.insertRow();
            
            const rackIdCell = row.insertCell(0);
            rackIdCell.textContent = rack.RACK_ID;
            
            const sizeCell = row.insertCell(1);
            sizeCell.textContent = rack.RACK_SIZE;
            
            const locationCell = row.insertCell(2);
            locationCell.textContent = rack.RACK_LOCATION;
            
            const actionsCell = row.insertCell(3);
            actionsCell.innerHTML = `
                <button onclick="viewRackDetails(${rack.RACK_ID})">View Details</button>
            `;
        });
    } catch (error) {
        console.error('Error fetching rack details:', error);
    }
}


// Function to view data for a specific branch
function viewBranchData() {
    window.branches.forEach(selectedBranch => {
        // Fetch and display data for the selected branch
        viewBranchAssets(selectedBranch);
        viewBranchEmployees(selectedBranch);
        viewBranchMaintenance(selectedBranch);
        viewBranchRackAssets(selectedBranch);
        viewBranchPowerSources(selectedBranch);
        viewBranchCabling(selectedBranch);
        viewBranchPowerCabling(selectedBranch);
        viewBranchDataCabling(selectedBranch);
        viewBranchServers(selectedBranch);
        viewBranchStorage(selectedBranch);
        viewBranchRacks(selectedBranch);
    });
}

// Function to clear all tables
function clearAllTables() {
    const tablesToClear = [
        '#branchesTable',
        '#assetsTable', 
        '#employeesTable', 
        '#maintenanceTable', 
        '#rackAssetTable',
        '#powerSourcesTable',
        '#cablingTable',
        '#powerCablingTable',
        '#dataCablingTable',
        '#serversTable',
        '#storageTable',
        '#racksTable'
    ];
    
    tablesToClear.forEach(tableId => {
        const tableBody = document.querySelector(`${tableId} tbody`);
        if (tableBody) {
            tableBody.innerHTML = '';
        }
    });
}

async function fetchAllBranches() {

    const response = await fetch('/api/branches', {
        method: 'GET'
    });

    try {
        const responseData = await response.json();
        window.branches = responseData.data;

    } catch (error) {
        console.error('Error fetching branches:', error);
    }
}

// Function to populate all tables with initial data
function populateAllTables() {
    updateTables();
    fetchAndDisplayUsers();
}

// Function to fetch and display users
function fetchAndDisplayUsers() {
    // In a real application, this would be an API call to fetch users
    const users = [];
    
    const tableBody = document.querySelector('#usersTable tbody');
    tableBody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.user_id}</td>
            <td>${user.username}</td>
            <td>${user.access_level}</td>
            <td>
                <button onclick="editUser(${user.user_id})">Update</button>
                <button onclick="deleteUser(${user.user_id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Function to update all tables
function updateTables() {
    clearAllTables();
    populateBranchesTable();
    viewBranchData();
    showAllSections();
}

function showAllSections() {
    document.getElementById('assetsSection').style.display = 'block';
    document.getElementById('employeesSection').style.display = 'block';
    document.getElementById('maintenanceSection').style.display = 'block';
    document.getElementById('rackAssetsSection').style.display = 'block';
    document.getElementById('powerSourcesSection').style.display = 'block';
    document.getElementById('cablingSection').style.display = 'block';
    document.getElementById('powerCablingSection').style.display = 'block';
    document.getElementById('dataCablingSection').style.display = 'block';
    document.getElementById('serversSection').style.display = 'block';
    document.getElementById('storageSection').style.display = 'block';
    document.getElementById('racksSection').style.display = 'block';
    document.getElementById('usersSection').style.display = 'block';
}

// Function to apply projection on Assets table
function applyAssetProjection() {
    // Get all checkboxes
    const checkboxes = document.querySelectorAll('.projection-controls input[type="checkbox"]');
    
    // Create an object to track which columns should be visible
    const columnVisibility = {};
    
    // Update the visibility object based on checkbox state
    checkboxes.forEach(checkbox => {
        const column = checkbox.getAttribute('data-column');
        columnVisibility[column] = checkbox.checked;
    });
    
    // Apply to table headers
    const headers = document.querySelectorAll('#assetsTable th[data-column]');
    headers.forEach(header => {
        const column = header.getAttribute('data-column');
        if (columnVisibility[column]) {
            header.classList.remove('column-hidden');
        } else {
            header.classList.add('column-hidden');
        }
    });
    
    // Apply to table cells
    const rows = document.querySelectorAll('#assetsTable tbody tr');
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        let columnIndex = 0;
        
        // Skip the first 5 cells (the actual data cells, not including Actions)
        for (let i = 0; i < 5; i++) {
            const cell = cells[i];
            const header = headers[i];
            const column = header.getAttribute('data-column');
            
            if (columnVisibility[column]) {
                cell.classList.remove('column-hidden');
            } else {
                cell.classList.add('column-hidden');
            }
        }
    });
}

// BRANCH SELECTION FUNCTIONS

// Add a condition row with the specified logical operator (AND/OR)
function addCondition(operator) {
    const conditionsContainer = document.getElementById('branchConditions');
    
    // Add a separator to show the logical operator
    if (conditionsContainer.children.length > 0) {
        const separator = document.createElement('div');
        separator.className = 'condition-separator';
        separator.textContent = operator;
        separator.setAttribute('data-operator', operator);
        conditionsContainer.appendChild(separator);
    }
    
    // Create a new condition row
    const newRow = document.createElement('div');
    newRow.className = 'condition-row';
    newRow.innerHTML = `
        <select class="condition-attribute" onchange="updateOperatorOptions(this)">
            <option value="branch_id">Branch ID</option>
            <option value="name">Name</option>
            <option value="location">Location</option>
        </select>
        
        <select class="condition-operator">
            <option value="=">=</option>
            <option value="<">&lt;</option>
            <option value=">">&gt;</option>
            <option value="<=">≤</option>
            <option value=">=">≥</option>
            <option value="LIKE">LIKE</option>
        </select>
        
        <input type="text" class="condition-value" placeholder="Value">
        
        <button type="button" class="remove-condition" onclick="removeCondition(this)">-</button>
    `;
    
    // Add the new row to the container
    conditionsContainer.appendChild(newRow);
    
    // Update operators based on the selected attribute
    updateOperatorOptions(newRow.querySelector('.condition-attribute'));
    
    // Enable all remove buttons except the first one if there are multiple conditions
    updateRemoveButtons();
}

// Update operator options based on the selected attribute
function updateOperatorOptions(attributeSelect) {
    const operatorSelect = attributeSelect.closest('.condition-row').querySelector('.condition-operator');
    const attribute = attributeSelect.value;
    
    // Clear existing options
    operatorSelect.innerHTML = '';
    
    // Add appropriate operators based on the attribute type
    if (attribute === 'branch_id') {
        // Numeric field can use all operators
        const operators = [
            { value: '=', text: '=' },
            { value: '<', text: '<' },
            { value: '>', text: '>' },
            { value: '<=', text: '≤' },
            { value: '>=', text: '≥' },
            { value: 'LIKE', text: 'LIKE' }
        ];
        
        operators.forEach(op => {
            const option = document.createElement('option');
            option.value = op.value;
            option.textContent = op.text;
            operatorSelect.appendChild(option);
        });
    } else {
        // Name and location (text fields) can only use = and LIKE
        const operators = [
            { value: '=', text: '=' },
            { value: 'LIKE', text: 'LIKE' }
        ];
        
        operators.forEach(op => {
            const option = document.createElement('option');
            option.value = op.value;
            option.textContent = op.text;
            operatorSelect.appendChild(option);
        });
    }
}

// Remove a condition row and its preceding separator
function removeCondition(button) {
    const row = button.closest('.condition-row');
    const separator = row.previousElementSibling;
    
    // Remove the separator if it exists (it should be a separator)
    if (separator && separator.classList.contains('condition-separator')) {
        separator.remove();
    }
    
    // Remove the row
    row.remove();
    
    // Update remove buttons
    updateRemoveButtons();
}

// Update the disabled state of remove buttons
function updateRemoveButtons() {
    const conditionRows = document.querySelectorAll('.condition-row');
    const removeButtons = document.querySelectorAll('.remove-condition');
    
    // Disable the remove button for the first condition if there's only one
    removeButtons.forEach((button, index) => {
        button.disabled = (conditionRows.length === 1 && index === 0);
    });
}

// Apply the selection to filter branches
async function applyBranchSelection() {
    // Get all condition rows and separators
    const conditionRows = document.querySelectorAll('.condition-row');
    const separators = document.querySelectorAll('.condition-separator');
    
    // Build the query
    const conditions = [];
    conditionRows.forEach((row, index) => {
        const attribute = row.querySelector('.condition-attribute').value;
        const operator = row.querySelector('.condition-operator').value;
        const value = row.querySelector('.condition-value').value.trim();
        
        // Skip empty conditions
        if (!value) return;
        // Get the logical operator from the previous separator (if any)
        const logicalOperator = index > 0 ? separators[index - 1].getAttribute('data-operator') : "AND";
        conditions.push({
            attribute,
            operator,
            value,
            logicalOperator
        });
    });

    const response = await fetch('/api/filter-branches', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            conditions: conditions
        })
    });


    try {
        const responseData = await response.json();
        window.branches = responseData.branches;
        updateTables();

    } catch (error) {
        console.error('Error fetching branches:', error);
        }
}


function addEventListeners() {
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
    
    // Add change event for asset type dropdown to show/hide relevant fields
    const assetTypeSelect = document.getElementById('assetType');
    if (assetTypeSelect) {
        assetTypeSelect.addEventListener('change', toggleAssetTypeFields);
    }
    
    // Add change event for rack type dropdown to show/hide relevant fields
    const rackTypeSelect = document.getElementById('rackType');
    if (rackTypeSelect) {
        rackTypeSelect.addEventListener('change', toggleRackAssetTypeFields);
    }
    
    // Add change event for cabling type dropdown to show/hide relevant fields
    const cablingTypeSelect = document.getElementById('cablingType');
    if (cablingTypeSelect) {
        cablingTypeSelect.addEventListener('change', toggleCablingTypeFields);
    }
    
    // Add the employee works on form submission handler
    const employeeWorksOnForm = document.getElementById('employeeWorksOnForm');
    if (employeeWorksOnForm) {
        employeeWorksOnForm.addEventListener('submit', assignEmployeeToAsset);
    }
}

// Function to populate branch dropdowns in forms
async function populateBranchDropdowns() {
    try {
        // We don't need to fetch branches again since fetchAllBranches already loaded them
        // Just use the existing window.branches data
        
        // Get all branch dropdown elements
        const assetBranchDropdown = document.getElementById('assetBranch');
        const employeeBranchDropdown = document.getElementById('employeeBranch');
        
        // Clear and populate asset branch dropdown
        if (assetBranchDropdown) {
            assetBranchDropdown.innerHTML = '<option value="">Select Branch</option>';
            
            window.branches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.BRANCH_ID;
                option.textContent = `${branch.NAME} - ${branch.LOCATION}`;
                assetBranchDropdown.appendChild(option);
            });
        }
        
        // Clear and populate employee branch dropdown
        if (employeeBranchDropdown) {
            employeeBranchDropdown.innerHTML = '<option value="">Select Branch</option>';
            
            window.branches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.BRANCH_ID;
                option.textContent = `${branch.NAME} - ${branch.LOCATION}`;
                employeeBranchDropdown.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error populating branch dropdowns:', error);
    }
}

// Function to populate asset dropdown in the maintenance form
async function populateAssetDropdown() {
    try {
        // We already have the branches data from fetchAllBranches
        
        // Get all assets across all branches
        let allAssets = [];
        
        for (const branch of window.branches) {
            const response = await fetch(`/api/branches/${branch.BRANCH_ID}/assets`, {
                method: 'GET'
            });
            
            const responseData = await response.json();
            const branchAssets = responseData.data;
            
            // Add branch info to each asset for better display
            branchAssets.forEach(asset => {
                asset.branchName = branch.NAME;
            });
            
            allAssets = [...allAssets, ...branchAssets];
        }
        
        // Populate the asset dropdown
        const assetDropdown = document.getElementById('assetMaintained');
        
        if (assetDropdown) {
            assetDropdown.innerHTML = '<option value="">Select Asset</option>';
            
            allAssets.forEach(asset => {
                const option = document.createElement('option');
                option.value = asset.ASSET_ID;
                option.textContent = `Asset ${asset.ASSET_ID} (${asset.STATUS}) - ${asset.branchName}`;
                assetDropdown.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error populating asset dropdown:', error);
    }
}

// Function to populate employee dropdown in the maintenance form
async function populateEmployeeDropdown() {
    try {
        // We already have the branches data from fetchAllBranches
        
        // Get all employees across all branches
        let allEmployees = [];
        
        for (const branch of window.branches) {
            const response = await fetch(`/api/branches/${branch.BRANCH_ID}/employees`, {
                method: 'GET'
            });
            
            const responseData = await response.json();
            const branchEmployees = responseData.data;
            
            // Add branch info to each employee for better display
            branchEmployees.forEach(employee => {
                employee.branchName = branch.NAME;
            });
            
            allEmployees = [...allEmployees, ...branchEmployees];
        }
        
        // Populate the employee dropdown
        const employeeDropdown = document.getElementById('maintenanceEmployee');
        
        if (employeeDropdown) {
            employeeDropdown.innerHTML = '<option value="">Select Employee</option>';
            
            allEmployees.forEach(employee => {
                const option = document.createElement('option');
                option.value = employee.EMPLOYEE_ID;
                option.textContent = `${employee.EMPLOYEE_ID} - ${employee.JOB_TITLE} (${employee.branchName})`;
                employeeDropdown.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error populating employee dropdown:', error);
    }
}

// Function to get max voltage for each power source type (GroupBy aggregation)
async function maxVoltPowerSource() {
    console.log('maxVoltPowerSource function called');
    try {
        const response = await fetch('/api/stats/max-voltage', {
            method: 'GET'
        });
        
        const responseData = await response.json();
        const results = responseData.data;
        
        // Show the results in a modal
        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = '<h3>Maximum Voltage by Power Source Type</h3>';
        
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Power Source Type</th>
                    <th>Maximum Voltage</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tableBody = table.querySelector('tbody');
        results.forEach(result => {
            const row = tableBody.insertRow();
            
            const typeCell = row.insertCell(0);
            typeCell.textContent = result.POWER_SOURCE_TYPE;
            typeCell.style.color = 'black';
            
            const voltageCell = row.insertCell(1);
            voltageCell.textContent = result.MAX_VOLTAGE;
            voltageCell.style.color = 'black';
        });
        
        modalContent.appendChild(table);
        
        // Show the modal
        document.getElementById('resultModal').style.display = 'block';
    } catch (error) {
        console.error('Error fetching max voltage data:', error);
        alert('Error fetching max voltage data. See console for details.');
    }
}

// Function to get valid branches with at least 2 employees (GroupBy with HAVING)
async function validBranch() {
    console.log('validBranch function called');
    try {
        const response = await fetch('/api/stats/valid-branches', {
            method: 'GET'
        });
        
        const responseData = await response.json();
        const results = responseData.data;
        
        // Show the results in a modal
        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = '<h3>Branches with 2 or More Employees</h3>';
        
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Branch ID</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tableBody = table.querySelector('tbody');
        results.forEach(result => {
            const row = tableBody.insertRow();
            
            const branchCell = row.insertCell(0);
            branchCell.textContent = result.VALID_BRANCH;
            branchCell.style.color = 'black';
        });
        
        modalContent.appendChild(table);
        
        // Show the modal
        document.getElementById('resultModal').style.display = 'block';
    } catch (error) {
        console.error('Error fetching valid branch data:', error);
        alert('Error fetching valid branch data. See console for details.');
    }
}

// Function to get power source type with highest average voltage (Nested Aggregation)
async function maxAverageVoltagePowerSource() {
    console.log('maxAverageVoltagePowerSource function called');
    try {
        const response = await fetch('/api/stats/max-average-voltage', {
            method: 'GET'
        });
        
        const responseData = await response.json();
        const results = responseData.data;
        
        // Show the results in a modal
        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = '<h3>Power Source Type with Highest Average Voltage</h3>';
        
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Power Source Type</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tableBody = table.querySelector('tbody');
        results.forEach(result => {
            const row = tableBody.insertRow();
            
            const typeCell = row.insertCell(0);
            typeCell.textContent = result.POWER_SOURCE_TYPE;
            typeCell.style.color = 'black';
        });
        
        modalContent.appendChild(table);
        
        // Show the modal
        document.getElementById('resultModal').style.display = 'block';
    } catch (error) {
        console.error('Error fetching max average voltage data:', error);
        alert('Error fetching max average voltage data. See console for details.');
    }
}

// Function to get all employees who have worked on all rack assets (Division)
async function allRackAssetEmployees() {
    console.log('allRackAssetEmployees function called');
    try {
        const response = await fetch('/api/stats/rack-asset-workers', {
            method: 'GET'
        });
        
        const responseData = await response.json();
        const results = responseData.data;
        
        // Show the results in a modal
        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = '<h3>Employees Who Have Worked on All Rack Assets</h3>';
        
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Employee ID</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tableBody = table.querySelector('tbody');
        results.forEach(result => {
            const row = tableBody.insertRow();
            
            const idCell = row.insertCell(0);
            idCell.textContent = result.EMPLOYEE_ID;
            idCell.style.color = 'black';
        });
        
        modalContent.appendChild(table);
        
        // Show the modal
        document.getElementById('resultModal').style.display = 'block';
    } catch (error) {
        console.error('Error fetching employees data:', error);
        alert('Error fetching employees data. See console for details.');
    }
}

// Function to close the modal
function closeModal() {
    document.getElementById('resultModal').style.display = 'none';
}

// Add event listeners for the new buttons
function addCustomButtonListeners() {
    // Add button event listeners if elements exist
    const maxVoltPowerButton = document.getElementById('maxVoltPowerButton');
    if (maxVoltPowerButton) {
        maxVoltPowerButton.addEventListener('click', maxVoltPowerSource);
    }
    
    const validBranchButton = document.getElementById('validBranchButton');
    if (validBranchButton) {
        validBranchButton.addEventListener('click', validBranch);
    }
    
    const maxAverageVoltageButton = document.getElementById('maxAverageVoltageButton');
    if (maxAverageVoltageButton) {
        maxAverageVoltageButton.addEventListener('click', maxAverageVoltagePowerSource);
    }
    
    const allRackAssetEmployeesButton = document.getElementById('allRackAssetEmployeesButton');
    if (allRackAssetEmployeesButton) {
        allRackAssetEmployeesButton.addEventListener('click', allRackAssetEmployees);
    }

    const closeModalButton = document.getElementById('closeModalButton');
    if (closeModalButton) {
        closeModalButton.addEventListener('click', closeModal);
    }
}

// Modify the existing initPage function to call our populate functions
async function initPage() {
    // Check database connection on page load
    checkDbConnection();
    
    // Set up periodic checking of the database connection (every 10 seconds)
    setInterval(checkDbConnection, 10000);
    
    // Fetch branches data first
    await fetchAllBranches();
    
    // Populate all tables with data
    populateAllTables();
    
    // Now populate dropdowns using the already loaded branches data
    await populateBranchDropdowns();
    await populateAssetDropdown();
    await populateEmployeeDropdown();
    
    // Add event listeners for forms
    addEventListeners();    
    
    // Add our custom button listeners
    addCustomButtonListeners();
}

// Call initPage when the document is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the page
    initPage();
    
    // Default to viewing the first tab
    document.getElementById('viewTab').style.display = 'block';
}); 