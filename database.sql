CREATE TABLE Branch (
    branch_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255),
    location VARCHAR(255),
    UNIQUE (name, location)
);

CREATE TABLE Installer (
    install_date DATE PRIMARY KEY,
    supplier VARCHAR(255)
);

CREATE TABLE Asset (
    asset_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status VARCHAR(50),
    last_service_date DATE,
    install_date DATE,
    branch_id INTEGER NOT NULL,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id) ON DELETE CASCADE,
    FOREIGN KEY (install_date) REFERENCES Installer(install_date) ON DELETE CASCADE
);

CREATE TABLE Employees (
    employee_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_title VARCHAR(255),
    branch_id INTEGER,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id) ON DELETE CASCADE
);

CREATE TABLE WorksIn (
    job_title VARCHAR(255) PRIMARY KEY,
    department VARCHAR(255)
);

CREATE TABLE works_on (
    asset_id INTEGER,
    employee_id INTEGER,
    PRIMARY KEY (asset_id, employee_id),
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES Employees(employee_id) ON DELETE CASCADE
);

CREATE TABLE Power_Source (
    asset_id INTEGER PRIMARY KEY,
    current_rating INTEGER,
    power_source_type VARCHAR(255),
    voltage INTEGER,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id) ON DELETE CASCADE
);

CREATE TABLE Rack (
    rack_location INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rack_size INTEGER
);

CREATE TABLE Rack_Asset (
    asset_id INTEGER PRIMARY KEY,
    rack_location INTEGER NOT NULL,
    section_on_rack VARCHAR(255),
    power_source_id INTEGER NOT NULL,
    FOREIGN KEY (rack_location) REFERENCES Rack(rack_location) ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id) ON DELETE CASCADE,
    FOREIGN KEY (power_source_id) REFERENCES Power_Source(asset_id) ON DELETE CASCADE
);

CREATE TABLE Maintenance_Record (
    record_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    update_specs VARCHAR(255),
    asset_maintained VARCHAR(255),
    employee_id INTEGER NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES Employees(employee_id) ON DELETE CASCADE
);

CREATE TABLE DateUpdated (
    update_specs VARCHAR(255),
    asset_maintained VARCHAR(255),
    update_date DATE,
    PRIMARY KEY (update_specs, asset_maintained)
);

CREATE TABLE Users (
    username VARCHAR(255) PRIMARY KEY,
    password VARCHAR(255),
    access_level INTEGER
);

CREATE TABLE Cabling (
    cable_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    length INTEGER
);

CREATE TABLE Power_Cables (
    cable_id INTEGER PRIMARY KEY,
    current_rating INTEGER,
    p_cable_type VARCHAR(255),
    FOREIGN KEY (cable_id) REFERENCES Cabling(cable_id) ON DELETE CASCADE
);

CREATE TABLE Data_Cables (
    cable_id INTEGER PRIMARY KEY,
    bandwidth INTEGER,
    d_cable_type VARCHAR(255),
    FOREIGN KEY (cable_id) REFERENCES Cabling(cable_id) ON DELETE CASCADE
);

CREATE TABLE has_access (
    username VARCHAR(255), 
    asset_id INTEGER, 
    PRIMARY KEY (username, asset_id),
    FOREIGN KEY (username) REFERENCES Users(username) ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id) ON DELETE CASCADE
);

-- Branch Table
INSERT INTO Branch (name, location) VALUES
('Main Branch', 'Toronto'),
('Lower Mainland', 'Vancouver'),
('East Branch', 'Montreal'),
('Central Branch', 'Calgary'),
('North Branch', 'Edmonton');

-- Employees Table
INSERT INTO Employees (job_title, branch_id) VALUES
('Manager', 1),
('Manager', 2),
('Manager', 3),
('Manager', 4),
('Manager', 5),
('Engineer', 3),
('Engineer', 1),
('Engineer', 2),
('Engineer', 3),
('Technician', 1),
('Technician', 2),
('Technician', 3),
('Technician', 4),
('Technician', 5),
('Recruiter', 1),
('Recruiter', 4),
('Analyst', 5),
('Analyst', 2);

-- Asset Table
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES
('Operational', TO_DATE('2025-01-15', 'YYYY-MM-DD'), TO_DATE('2023-06-10', 'YYYY-MM-DD'), 1),
('Operational', TO_DATE('2024-12-20', 'YYYY-MM-DD'), TO_DATE('2022-09-05', 'YYYY-MM-DD'), 2),
('Operational', TO_DATE('2025-01-30', 'YYYY-MM-DD'), TO_DATE('2023-11-12', 'YYYY-MM-DD'), 3),
('Decommissioned', TO_DATE('2024-12-10', 'YYYY-MM-DD'), TO_DATE('2019-07-22', 'YYYY-MM-DD'), 4),
('Operational', TO_DATE('2024-11-01', 'YYYY-MM-DD'), TO_DATE('2023-05-14', 'YYYY-MM-DD'), 5),
('Operational', TO_DATE('2025-01-15', 'YYYY-MM-DD'), TO_DATE('2023-06-10', 'YYYY-MM-DD'), 1),
('Under Maintenance', TO_DATE('2025-02-20', 'YYYY-MM-DD'), TO_DATE('2022-09-05', 'YYYY-MM-DD'), 2),
('Operational', TO_DATE('2025-01-30', 'YYYY-MM-DD'), TO_DATE('2023-11-12', 'YYYY-MM-DD'), 3),
('Decommissioned', TO_DATE('2024-12-10', 'YYYY-MM-DD'), TO_DATE('2019-07-22', 'YYYY-MM-DD'), 4),
('Operational', TO_DATE('2025-02-01', 'YYYY-MM-DD'), TO_DATE('2023-05-14', 'YYYY-MM-DD'), 5);

-- Rack Table
INSERT INTO Rack (rack_size) VALUES
(36),
(48),
(24),
(60),
(60),
(48),
(48),
(60),
(24),
(48);

-- Power_Source Table
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES
(1, 20, 'Grid', 240),
(2, 30, 'Generator', 220),
(3, 25, 'Battery', 120),
(4, 40, 'Solar', 48),
(5, 15, 'Grid', 240),
(6, 20, 'Grid', 240),
(7, 50, 'Generator', 220),
(8, 18, 'Grid', 48),
(9, 22, 'Grid', 240),
(10, 28, 'Solar', 48);

-- Rack_Asset Table
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, power_source_id) VALUES
(1, 1, 'Top', 1),
(2, 2, 'Middle', 2),
(3, 3, 'Bottom', 3),
(4, 4, 'Middle', 4),
(5, 5, 'Top', 5),
(6, 6, 'Bottom', 6),
(7, 7, 'Middle', 7),
(8, 8, 'Top', 8),
(9, 9, 'Middle', 9),
(10, 10, 'Bottom', 10);

-- Maintenance_Record Table
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES
('Replaced power supply', 'power supply', 1), 
('Updated firmware', 'firmware', 2),                  
('Cleaned and tested', 'hardware', 3),                
('Replaced cooling fan', 'cooling fan', 4),                  
('Installed new storage drive', 'storage drive', 5),           
('Routine check and firmware update', 'firmware', 1),     
('Replaced power supply unit', 'power supply', 2),             
('Updated network configurations', 'network', 3),        
('Decommissioned and removed', 'storage drive', 4),             
('Cleaned and tested hardware', 'hardware', 5);

-- DateUpdated Table
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES
('Replaced power supply', 'power supply', TO_DATE('2025-02-10', 'YYYY-MM-DD')),        
('Updated firmware', 'firmware', TO_DATE('2025-01-15', 'YYYY-MM-DD')),              
('Cleaned and tested', 'hardware', TO_DATE('2024-11-18', 'YYYY-MM-DD')),            
('Replaced cooling fan', 'cooling fan', TO_DATE('2024-12-30', 'YYYY-MM-DD')),          
('Installed new storage drive', 'storage drive', TO_DATE('2025-01-25', 'YYYY-MM-DD'));

-- Users Table
INSERT INTO Users (username, password, access_level) VALUES
('admin', 'secure123', 1),
('techmaster', 'password1', 2),
('manager', 'managerpass', 3),
('engineer1', 'engpass', 2),
('engineer2', 'password_a', 2),
('engineer3', 'imengineer', 2),
('analyst', 'analystpass', 3);

-- Cabling Table
INSERT INTO Cabling (length) VALUES
(10),
(15),
(20),
(25),
(30),
(30),
(60),
(20),
(10),
(30);

-- Power_Cables Table
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES
(1, 10, 'AC'),
(2, 15, 'DC'),
(3, 20, 'AC'),
(4, 25, 'DC'),
(5, 30, 'AC');

-- Data_Cables Table
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES
(6, 1000, 'Ethernet'),
(7, 10000, 'Fiber'),
(8, 1000, 'Ethernet'),
(9, 10000, 'Fiber'),
(10, 1000, 'Ethernet');

-- WorksIn Table
INSERT INTO WorksIn (job_title, department) VALUES
('Manager', 'Operations'),
('Engineer', 'Engineering'),
('Supervisor', 'HR');

-- has_access Table
INSERT INTO has_access (username, asset_id) VALUES
('admin', 1),
('techmaster', 2),
('manager', 3),
('engineer1', 4),
('engineer1', 1),
('engineer1', 2),
('engineer2', 3),
('engineer3', 5),
('engineer1', 8);

-- Installer Table
INSERT INTO Installer (install_date, supplier) VALUES
(TO_DATE('2025-02-10', 'YYYY-MM-DD'), 'Amazon'),       
(TO_DATE('2025-01-15', 'YYYY-MM-DD'), 'Microsoft'),              
(TO_DATE('2024-11-18', 'YYYY-MM-DD'), 'Apple'),            
(TO_DATE('2024-12-30', 'YYYY-MM-DD'), 'Dell'),          
(TO_DATE('2025-01-25', 'YYYY-MM-DD'), 'Acer');

-- works_on Table
INSERT INTO works_on (asset_id, employee_id) VALUES
(1, 1),
(2, 2),
(4, 5),
(3, 6),
(5, 8);