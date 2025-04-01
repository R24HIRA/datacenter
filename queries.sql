-- Query to list all users with their access levels and the assets they have access to
SELECT u.username, u.access_level, a.status AS asset_status, a.install_date AS asset_install_date
FROM Users u
JOIN has_access ha ON u.username = ha.username
JOIN Asset a ON ha.asset_id = a.asset_id;

-- Query to list the details of employees working on assets with their job titles and branch locations
SELECT e.job_title, e.branch_id, b.name AS branch_name, a.asset_id, a.status AS asset_status
FROM Employees e
JOIN works_on wo ON e.employee_id = wo.employee_id
JOIN Asset a ON wo.asset_id = a.asset_id
JOIN Branch b ON e.branch_id = b.branch_id;

-- Query to list the power cables and their associated data cables:
SELECT pc.cable_id AS power_cable_id, pc.current_rating, dc.cable_id AS data_cable_id, dc.bandwidth
FROM Power_Cables pc
LEFT JOIN Data_Cables dc ON pc.cable_id = dc.cable_id;

-- Query to find all assets under maintenance along with the maintenance records:
SELECT a.asset_id, a.status AS asset_status, mr.update_specs, mr.asset_maintained, e.job_title AS maintainer
FROM Asset a
JOIN Maintenance_Record mr ON a.asset_id = mr.asset_maintained
JOIN Employees e ON mr.employee_id = e.employee_id
WHERE a.status = 'Under Maintenance';

-- Query to list the racks and the assets associated with each rack, including the power source:
SELECT r.rack_location, r.rack_size, ra.section_on_rack, a.asset_id, ps.power_source_type
FROM Rack r
JOIN Rack_Asset ra ON r.rack_location = ra.rack_location
JOIN Asset a ON ra.asset_id = a.asset_id
JOIN Power_Source ps ON ra.power_source_id = ps.asset_id