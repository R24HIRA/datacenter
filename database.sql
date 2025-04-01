BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE has_access CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Data_Cables CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Power_Cables CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Cabling CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Users CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE WorksIn CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE DateUpdated CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Maintenance_Record CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Employees CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Rack_Asset CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Rack CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Power_Source CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE works_on CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Installer CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Asset CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Branch CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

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
    length INTEGER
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
    power_source_id INTEGER NOT NULL,
    FOREIGN KEY (rack_location) REFERENCES Rack(rack_location)
        ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id)
        ON DELETE CASCADE,
    FOREIGN KEY (power_source_id) REFERENCES Power_Source(asset_id)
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

-- Insert data in the correct order to maintain referential integrity

-- First, insert into tables with no foreign key dependencies
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2024-01-01', 'YYYY-MM-DD'), 'Dell');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2024-02-01', 'YYYY-MM-DD'), 'HP');
INSERT INTO Installer (install_date, supplier) VALUES (TO_DATE('2024-03-01', 'YYYY-MM-DD'), 'Lenovo');

INSERT INTO Rack (rack_size) VALUES (42);
INSERT INTO Rack (rack_size) VALUES (48);
INSERT INTO Rack (rack_size) VALUES (36);
INSERT INTO Rack (rack_size) VALUES (42);
INSERT INTO Rack (rack_size) VALUES (48);

INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Firmware Update', 'Server', TO_DATE('2024-01-15', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Hardware Maintenance', 'Storage', TO_DATE('2024-02-15', 'YYYY-MM-DD'));
INSERT INTO DateUpdated (update_specs, asset_maintained, update_date) VALUES ('Power Supply Check', 'Power Unit', TO_DATE('2024-03-15', 'YYYY-MM-DD'));

INSERT INTO WorksIn (job_title, department) VALUES ('System Administrator', 'IT');
INSERT INTO WorksIn (job_title, department) VALUES ('Network Engineer', 'IT');
INSERT INTO WorksIn (job_title, department) VALUES ('Data Center Manager', 'Operations');

INSERT INTO Users (username, password, access_level) VALUES ('admin', 'secure_password_hash', 1);
INSERT INTO Users (username, password, access_level) VALUES ('engineer', 'secure_password_hash', 2);
INSERT INTO Users (username, password, access_level) VALUES ('viewer', 'secure_password_hash', 3);

-- Insert branches
INSERT INTO Branch (name, location) VALUES ('Vancouver DC', 'Vancouver');
INSERT INTO Branch (name, location) VALUES ('Toronto DC', 'Toronto');
INSERT INTO Branch (name, location) VALUES ('Montreal DC', 'Montreal');

-- Insert cabling
INSERT INTO Cabling (length) VALUES (10);
INSERT INTO Cabling (length) VALUES (15);
INSERT INTO Cabling (length) VALUES (20);
INSERT INTO Cabling (length) VALUES (25);
INSERT INTO Cabling (length) VALUES (30);

-- Insert power cables
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (1, 15, 'AC Power');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (2, 20, 'DC Power');
INSERT INTO Power_Cables (cable_id, current_rating, p_cable_type) VALUES (3, 25, 'PDU Cable');

-- Insert data cables
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (4, 1000, 'Cat6');
INSERT INTO Data_Cables (cable_id, bandwidth, d_cable_type) VALUES (5, 10000, 'Fiber Optic');

-- Insert assets
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Active', TO_DATE('2024-01-15', 'YYYY-MM-DD'), TO_DATE('2024-01-01', 'YYYY-MM-DD'), 1);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Active', TO_DATE('2024-02-15', 'YYYY-MM-DD'), TO_DATE('2024-02-01', 'YYYY-MM-DD'), 2);
INSERT INTO Asset (status, last_service_date, install_date, branch_id) VALUES ('Maintenance', TO_DATE('2024-03-15', 'YYYY-MM-DD'), TO_DATE('2024-03-01', 'YYYY-MM-DD'), 3);

-- Insert employees
INSERT INTO Employees (job_title, branch_id) VALUES ('System Administrator', 1);
INSERT INTO Employees (job_title, branch_id) VALUES ('Network Engineer', 2);
INSERT INTO Employees (job_title, branch_id) VALUES ('Data Center Manager', 3);

-- Insert works_on relationships
INSERT INTO works_on (asset_id, employee_id) VALUES (1, 1);
INSERT INTO works_on (asset_id, employee_id) VALUES (2, 2);
INSERT INTO works_on (asset_id, employee_id) VALUES (3, 3);

-- Insert power sources
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (1, 30, 'UPS', 220);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (2, 40, 'Generator', 220);
INSERT INTO Power_Source (asset_id, current_rating, power_source_type, voltage) VALUES (3, 35, 'UPS', 220);

-- Insert rack assets
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, power_source_id) VALUES (1, 1, 'Top', 1);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, power_source_id) VALUES (2, 2, 'Middle', 2);
INSERT INTO Rack_Asset (asset_id, rack_location, section_on_rack, power_source_id) VALUES (3, 3, 'Bottom', 3);

-- Insert maintenance records
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Firmware Update', 'Server', 1);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Hardware Maintenance', 'Storage', 2);
INSERT INTO Maintenance_Record (update_specs, asset_maintained, employee_id) VALUES ('Power Supply Check', 'Power Unit', 3);

-- Insert has_access relationships
INSERT INTO has_access (username, asset_id) VALUES ('admin', 1);
INSERT INTO has_access (username, asset_id) VALUES ('engineer', 2);
INSERT INTO has_access (username, asset_id) VALUES ('viewer', 3);