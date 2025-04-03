# Group 119
# Members: Raj Hira, Andy Chen, Christopher Ede
# TA: Mike Feng
# Data Center Infrastructure Management System
This project aims to create a database for data center infrastructure management, enabling efficient tracking of physical assets like servers, storage, racks, power sources, and cabling. It also facilitates user access control, maintenance logging, and employee task assignments, ensuring optimized resource allocation and compliance with industry regulations. Querying asset locations, tracking maintenance history, and managing access permissions is important in helping businesses like internal IT departments or large-scale cloud providers streamline operations, reduce downtime, and enhance security.

# NEW
The actual implemented project allows for insertions of branches, assets (and subtypes), employees, racks, cabling (and subtypes), maintenance records, and new employee asset assignments. We can query for assets (and all subtypes), employees and racks by branches (by join queries). We can select on Branch attributes, project and update on Asset attributes, and delete Employees. The hardcoded queries include finding the max voltage a type of power source has (GROUP BY aggregation), finding the employees that work at valid branches (with >= 2 employees using GROUP BY aggregation with HAVING), finding the power source type with the largest average voltage (nested GROUP BY aggregation), and finding employees who have worked on all rack assets (division).

All milestones are in the Milestone Folder!!
#t
