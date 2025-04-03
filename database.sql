DROP TABLE has_access CASCADE CONSTRAINTS;
DROP TABLE Data_Cables CASCADE CONSTRAINTS;
DROP TABLE Power_Cables CASCADE CONSTRAINTS;
DROP TABLE Cabling CASCADE CONSTRAINTS;
DROP TABLE Users CASCADE CONSTRAINTS;
DROP TABLE WorksIn CASCADE CONSTRAINTS;
DROP TABLE DateUpdated CASCADE CONSTRAINTS;
DROP TABLE Maintenance_Record CASCADE CONSTRAINTS;
DROP TABLE Employees CASCADE CONSTRAINTS;
DROP TABLE Rack_Asset CASCADE CONSTRAINTS;
DROP TABLE Rack CASCADE CONSTRAINTS;
DROP TABLE Power_Source CASCADE CONSTRAINTS;
DROP TABLE works_on CASCADE CONSTRAINTS;
DROP TABLE Installer CASCADE CONSTRAINTS;
DROP TABLE Asset CASCADE CONSTRAINTS;
DROP TABLE Branch CASCADE CONSTRAINTS;
DROP TABLE Storage CASCADE CONSTRAINTS;
DROP TABLE Dserver CASCADE CONSTRAINTS;


CREATE TABLE Installer (
    install_date DATE PRIMARY KEY,
    supplier VARCHAR(255)
);

CREATE TABLE Rack (
    rack_location INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rack_size INTEGER
);

CREATE TABLE DateUpdated (
    update_specs VARCHAR(255),
    asset_maintained VARCHAR(255),
    update_date DATE,
    PRIMARY KEY (update_specs, asset_maintained)
);

CREATE TABLE WorksIn (
    job_title VARCHAR(255) PRIMARY KEY,
    department VARCHAR(255)
);

CREATE TABLE Users (
    username VARCHAR(255) PRIMARY KEY,
    password VARCHAR(255),
    access_level INTEGER
);

CREATE TABLE has_access (
  username VARCHAR(255), 
  asset_id INTEGER, 
  PRIMARY KEY (username, asset_id)
);

CREATE TABLE Cabling (
    cable_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    length INTEGER,
    branch_id INTEGER,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
        ON DELETE CASCADE
);

CREATE TABLE Branch (
    branch_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255),
    location VARCHAR(255),
    UNIQUE (name, location)
);

CREATE TABLE Power_Cables (
    cable_id INTEGER PRIMARY KEY,
    current_rating INTEGER,
    p_cable_type VARCHAR(255),
    FOREIGN KEY (cable_id) REFERENCES Cabling(cable_id)
        ON DELETE CASCADE
);

CREATE TABLE Data_Cables (
    cable_id INTEGER PRIMARY KEY,
    bandwidth INTEGER,
    d_cable_type VARCHAR(255),
    FOREIGN KEY (cable_id) REFERENCES Cabling(cable_id)
        ON DELETE CASCADE
);

CREATE TABLE Asset (
    asset_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status VARCHAR(50),
    last_service_date DATE,
    install_date DATE,
    branch_id INTEGER NOT NULL,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
        ON DELETE CASCADE,
    FOREIGN KEY (install_date) REFERENCES Installer(install_date)
        ON DELETE CASCADE
);

CREATE TABLE Employees (
    employee_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_title VARCHAR(255),
    branch_id INTEGER,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
        ON DELETE CASCADE,
    FOREIGN KEY (job_title) REFERENCES WorksIn(job_title)
        ON DELETE CASCADE
);

CREATE TABLE works_on (
    asset_id INTEGER,
    employee_id INTEGER,
    PRIMARY KEY (asset_id, employee_id),
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id)
        ON DELETE SET NULL,
    FOREIGN KEY (employee_id) REFERENCES Employees(employee_id)
        ON DELETE SET NULL
);

CREATE TABLE Power_Source (
    asset_id INTEGER PRIMARY KEY,
    current_rating INTEGER,
    power_source_type VARCHAR(255),
    voltage INTEGER,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id)
        ON DELETE CASCADE
);

CREATE TABLE Rack_Asset (
    asset_id INTEGER PRIMARY KEY,
    rack_location INTEGER NOT NULL,
    section_on_rack VARCHAR(255),
    rack_unit_size INTEGER,
    power_source_id INTEGER NOT NULL,
    FOREIGN KEY (rack_location) REFERENCES Rack(rack_location)
        ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id)
        ON DELETE CASCADE,
    FOREIGN KEY (power_source_id) REFERENCES Power_Source(asset_id)
);

CREATE TABLE Dserver (
    asset_id INTEGER PRIMARY KEY,
    server_type VARCHAR(255),
    ip_address VARCHAR(255),
    FOREIGN KEY (asset_id) REFERENCES Rack_Asset(asset_id)
        ON DELETE CASCADE
);

CREATE TABLE Storage (
    asset_id INTEGER PRIMARY KEY,
    capacity INTEGER,
    storage_type VARCHAR(255),
    FOREIGN KEY (asset_id) REFERENCES Rack_Asset(asset_id)
        ON DELETE CASCADE
);

CREATE TABLE Maintenance_Record (
    record_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    update_specs VARCHAR(255),
    asset_maintained VARCHAR(255),
    employee_id INTEGER NOT NULL,
    FOREIGN KEY (update_specs, asset_maintained) REFERENCES DateUpdated(update_specs, asset_maintained)
        ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES Employees(employee_id)
        ON DELETE CASCADE
);

INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2023-06-10', 'YYYY-MM-DD'), 'Amazon');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2022-09-05', 'YYYY-MM-DD'), 'Microsoft');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2023-11-12', 'YYYY-MM-DD'), 'Apple');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2019-07-22', 'YYYY-MM-DD'), 'Dell');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2023-05-14', 'YYYY-MM-DD'), 'Acer');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2022-06-10', 'YYYY-MM-DD'), 'Amazon');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2021-09-05', 'YYYY-MM-DD'), 'Microsoft');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2022-11-12', 'YYYY-MM-DD'), 'Apple');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2018-07-22', 'YYYY-MM-DD'), 'Dell');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2022-05-14', 'YYYY-MM-DD'), 'Acer');

INSERT INTO Rack (rack_size) VALUES (36);
INSERT INTO Rack (rack_size) VALUES (48);
INSERT INTO Rack (rack_size) VALUES (24);
INSERT INTO Rack (rack_size) VALUES (60);
INSERT INTO Rack (rack_size) VALUES (60);
INSERT INTO Rack (rack_size) VALUES (48);
INSERT INTO Rack (rack_size) VALUES (48);
INSERT INTO Rack (rack_size) VALUES (60);
INSERT INTO Rack (rack_size) VALUES (24);
INSERT INTO Rack (rack_size) VALUES (48);

INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Replaced power supply', 'power_supply', TO_DATE('2025-02-10', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Updated firmware', 'firmware', TO_DATE('2025-01-15', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Cleaned and tested', 'firmware', TO_DATE('2024-11-18', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Replaced cooling fan', 'cooling fan', TO_DATE('2024-12-30', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Installed new storage drive', 'storage drive', TO_DATE('2023-12-20', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Routine check and firmware update', 'firmware', TO_DATE('2024-06-13', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Replaced power supply unit', 'power supply', TO_DATE('2022-10-14', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Updated network configurations', 'network', TO_DATE('2024-12-25', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Decommissioned and removed', 'storage drive', TO_DATE('2024-07-30', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Cleaned and tested hardware', 'hardware', TO_DATE('2025-02-01', 'YYYY-MM-DD'));

INSERT INTO WorksIn (job_title, department) VALUES ('Main Branch Manager', 'Operations');
INSERT INTO WorksIn (job_title, department) VALUES ('Main Branch Engineer', 'Engineering');
INSERT INTO WorksIn (job_title, department) VALUES ('Lower Mainland Engineer', 'Engineering');
INSERT INTO WorksIn (job_title, department) VALUES ('Lower Mainland Supervisor', 'HR');
INSERT INTO WorksIn (job_title, department) VALUES ('East Branch Supervisor', 'HR');
INSERT INTO WorksIn (job_title, department) VALUES ('East Branch Engineer', 'Engineering');
INSERT INTO WorksIn (job_title, department) VALUES ('Central Branch Engineer', 'Engineering');
INSERT INTO WorksIn (job_title, department) VALUES ('North Branch Engineer', 'Engineering');
INSERT INTO WorksIn (job_title, department) VALUES ('Main Branch Technician', 'Technical');
INSERT INTO WorksIn (job_title, department) VALUES ('Lower Mainland Technician', 'Technical');
INSERT INTO WorksIn (job_title, department) VALUES ('East Branch Technician', 'Technical');
INSERT INTO WorksIn (job_title, department) VALUES ('Central Branch Technician', 'Technical');
INSERT INTO WorksIn (job_title, department) VALUES ('North Branch Technician', 'Technical');
INSERT INTO WorksIn (job_title, department) VALUES ('Main Branch Recruiter', 'HR');
INSERT INTO WorksIn (job_title, department) VALUES ('Central Branch Recruiter', 'HR');
INSERT INTO WorksIn (job_title, department) VALUES ('North Branch Analyst', 'Analytics');
INSERT INTO WorksIn (job_title, department) VALUES ('Lower Mainland Analyst', 'Analytics');

INSERT INTO Users (username, password, access_level) VALUES ('admin', 'secure123', 1);
INSERT INTO Users (username, password, access_level) VALUES ('techmaster', 'password1', 2);
INSERT INTO Users (username, password, access_level) VALUES ('manager', 'managerpass', 3);
INSERT INTO Users (username, password, access_level) VALUES ('engineer1', 'engpass', 2);
INSERT INTO Users (username, password, access_level) VALUES ('engineer2', 'password_a', 2);
INSERT INTO Users (username, password, access_level) VALUES ('engineer3', 'imengineer', 2);
INSERT INTO Users (username, password, access_level) VALUES ('analyst', 'analystpass', 3);

INSERT INTO has_access (username, asset_id) VALUES ('admin', 1);
INSERT INTO has_access (username, asset_id) VALUES ('techmaster', 2);
INSERT INTO has_access (username, asset_id) VALUES ('manager', 3);
INSERT INTO has_access (username, asset_id) VALUES ('engineer1', 4);
INSERT INTO has_access (username, asset_id) VALUES ('engineer1', 1);
INSERT INTO has_access (username, asset_id) VALUES ('engineer1', 2);
INSERT INTO has_access (username, asset_id) VALUES ('engineer2', 3);
INSERT INTO has_access (username, asset_id) VALUES ('engineer3', 5);
INSERT INTO has_access (username, asset_id) VALUES ('engineer1', 8);

INSERT INTO Cabling (length, branch_id) VALUES (10, 1);
INSERT INTO Cabling (length, branch_id) VALUES (15, 2);
INSERT INTO Cabling (length, branch_id) VALUES (20, 3);
INSERT INTO Cabling (length, branch_id) VALUES (25, 4);
INSERT INTO Cabling (length, branch_id) VALUES (30, 5);
INSERT INTO Cabling (length, branch_id) VALUES (30, 1);
INSERT INTO Cabling (length, branch_id) VALUES (60, 2);
INSERT INTO Cabling (length, branch_id) VALUES (20, 3);
INSERT INTO Cabling (length, branch_id) VALUES (10, 4);
INSERT INTO Cabling (length, branch_id) VALUES (30, 5);

INSERT INTO Branch (name, location) VALUES ('Main Branch', 'Toronto');
INSERT INTO Branch (name, location) VALUES ('Lower Mainland', 'Vancouver');
INSERT INTO Branch (name, location) VALUES ('East Branch', 'Montreal');
INSERT INTO Branch (name, location) VALUES ('Central Branch', 'Calgary');
INSERT INTO Branch (name, location) VALUES ('North Branch', 'Edmonton');

INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (1, 10, 'AC');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (2, 15, 'DC');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (3, 20, 'AC');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (4, 25, 'DC');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (5, 30, 'AC');

INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (6, 1000, 'Ethernet');
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (7, 10000, 'Fiber');
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (8, 1000, 'Ethernet');
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (9, 10000, 'Fiber');
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (10, 1000, 'Ethernet');

INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2025-01-15', 'YYYY-MM-DD'), TO_DATE('2023-06-10', 'YYYY-MM-DD'), 1);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-12-20', 'YYYY-MM-DD'), TO_DATE('2022-09-05', 'YYYY-MM-DD'), 2);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2025-01-30', 'YYYY-MM-DD'), TO_DATE('2023-11-12', 'YYYY-MM-DD'), 3);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Decommissioned', TO_DATE('2024-12-10', 'YYYY-MM-DD'), TO_DATE('2019-07-22', 'YYYY-MM-DD'), 4);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-11-01', 'YYYY-MM-DD'), TO_DATE('2023-05-14', 'YYYY-MM-DD'), 5);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2025-01-15', 'YYYY-MM-DD'), TO_DATE('2023-06-10', 'YYYY-MM-DD'), 1);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Under Maintenance', TO_DATE('2025-02-20', 'YYYY-MM-DD'), TO_DATE('2022-09-05', 'YYYY-MM-DD'), 2);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2025-01-30', 'YYYY-MM-DD'), TO_DATE('2023-11-12', 'YYYY-MM-DD'), 3);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Decommissioned', TO_DATE('2024-12-10', 'YYYY-MM-DD'), TO_DATE('2019-07-22', 'YYYY-MM-DD'), 4);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2025-02-01', 'YYYY-MM-DD'), TO_DATE('2023-05-14', 'YYYY-MM-DD'), 5);

INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-01-15', 'YYYY-MM-DD'), TO_DATE('2022-06-10', 'YYYY-MM-DD'), 1);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2023-12-20', 'YYYY-MM-DD'), TO_DATE('2021-09-05', 'YYYY-MM-DD'), 2);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-01-30', 'YYYY-MM-DD'), TO_DATE('2022-11-12', 'YYYY-MM-DD'), 3);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Decommissioned', TO_DATE('2023-12-10', 'YYYY-MM-DD'), TO_DATE('2018-07-22', 'YYYY-MM-DD'), 4);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2023-11-01', 'YYYY-MM-DD'), TO_DATE('2022-05-14', 'YYYY-MM-DD'), 5);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-01-15', 'YYYY-MM-DD'), TO_DATE('2022-06-10', 'YYYY-MM-DD'), 1);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Under Maintenance', TO_DATE('2024-02-20', 'YYYY-MM-DD'), TO_DATE('2021-09-05', 'YYYY-MM-DD'), 2);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-01-30', 'YYYY-MM-DD'), TO_DATE('2022-11-12', 'YYYY-MM-DD'), 3);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Decommissioned', TO_DATE('2023-12-10', 'YYYY-MM-DD'), TO_DATE('2018-07-22', 'YYYY-MM-DD'), 4);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Operational', TO_DATE('2024-02-01', 'YYYY-MM-DD'), TO_DATE('2022-05-14', 'YYYY-MM-DD'), 5);

INSERT INTO Employees (job_title, branch_id) VALUES ('Main Branch Manager', 1);
INSERT INTO Employees (job_title, branch_id) VALUES ('Main Branch Engineer', 1);
INSERT INTO Employees (job_title, branch_id) VALUES ('Lower Mainland Engineer', 2);
INSERT INTO Employees (job_title, branch_id) VALUES ('Lower Mainland Supervisor', 2);
INSERT INTO Employees (job_title, branch_id) VALUES ('East Branch Supervisor', 3);
INSERT INTO Employees (job_title, branch_id) VALUES ('East Branch Engineer', 3);
INSERT INTO Employees (job_title, branch_id) VALUES ('Central Branch Engineer', 4);
INSERT INTO Employees (job_title, branch_id) VALUES ('North Branch Engineer', 5);
INSERT INTO Employees (job_title, branch_id) VALUES ('Main Branch Technician', 1);
INSERT INTO Employees (job_title, branch_id) VALUES ('Lower Mainland Technician', 2);
INSERT INTO Employees (job_title, branch_id) VALUES ('East Branch Technician', 3);
INSERT INTO Employees (job_title, branch_id) VALUES ('Central Branch Technician', 4);
INSERT INTO Employees (job_title, branch_id) VALUES ('North Branch Technician', 5);
INSERT INTO Employees (job_title, branch_id) VALUES ('Main Branch Recruiter', 1);
INSERT INTO Employees (job_title, branch_id) VALUES ('Central Branch Recruiter', 4);
INSERT INTO Employees (job_title, branch_id) VALUES ('North Branch Analyst', 5);
INSERT INTO Employees (job_title, branch_id) VALUES ('Lower Mainland Analyst', 2);

INSERT INTO works_on (asset_id, employee_id) VALUES (1, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (2, 3);
INSERT INTO works_on (asset_id, employee_id) VALUES (4, 7);
INSERT INTO works_on (asset_id, employee_id) VALUES (3, 5);
INSERT INTO works_on (asset_id, employee_id) VALUES (5, 8);
INSERT INTO works_on (asset_id, employee_id) VALUES (2, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (3, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (4, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (5, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (6, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (7, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (8, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (9, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (10, 1);


INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (11, 20, 'Grid', 240);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (12, 30, 'Generator', 220);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (13, 25, 'Battery', 120);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (14, 40, 'Solar', 48);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (15, 15, 'Grid', 240);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (16, 20, 'Grid', 240);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (17, 50, 'Generator', 220);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (18, 18, 'Grid', 48);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (19, 22, 'Grid', 240);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (20, 28, 'Solar', 48);

INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (1, 1, 'Top', 5, 11);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (2, 2, 'Middle', 6, 12);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (3, 3, 'Bottom', 10, 13);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (4, 4, 'Middle', 12, 14);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (5, 5, 'Top', 12, 15);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (6, 6, 'Bottom', 10, 16);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (7, 7, 'Middle', 5, 17);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (8, 8, 'Top', 11, 18);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (9, 9, 'Middle', 15, 19);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, rack_unit_size, power_source_id) VALUES (10, 10, 'Bottom', 5, 20);

INSERT INTO Dserver (asset_id, server_type, ip_address) VALUES (1, 'cloud', 'i1');
INSERT INTO Dserver (asset_id, server_type, ip_address) VALUES (2, 'application', 'i2');
INSERT INTO Dserver (asset_id, server_type, ip_address) VALUES (3, 'DNS', 'i3');
INSERT INTO Dserver (asset_id, server_type, ip_address) VALUES (4, 'communications', 'i4');
INSERT INTO Dserver (asset_id, server_type, ip_address) VALUES (5, 'web', 'i5');

INSERT INTO Storage (asset_id, capacity, storage_type) VALUES (6, 1000, 'cloud');
INSERT INTO Storage (asset_id, capacity, storage_type) VALUES (7, 128, 'disk');
INSERT INTO Storage (asset_id, capacity, storage_type) VALUES (8, 256, 'object');
INSERT INTO Storage (asset_id, capacity, storage_type) VALUES (9, 256, 'cpu');
INSERT INTO Storage (asset_id, capacity, storage_type) VALUES (10, 512, 'network');

INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Replaced power supply', 'power_supply', 1);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Updated firmware', 'firmware', 2);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Cleaned and tested', 'firmware', 3);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Replaced cooling fan', 'cooling fan', 4);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Installed new storage drive', 'storage drive', 5);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Routine check and firmware update', 'firmware', 1);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Replaced power supply unit', 'power supply', 2);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Updated network configurations', 'network', 3);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Decommissioned and removed', 'storage drive', 4);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Cleaned and tested hardware', 'hardware', 5);