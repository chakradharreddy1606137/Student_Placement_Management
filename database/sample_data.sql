-- Exact Production Dataset matching MySQL Workbench

-- 1. Users (Total 10 Authorized Accounts)
-- Locked until the backend starts with ADMIN_PASSWORD and DEMO_PASSWORD set
INSERT INTO users (id, name, email, password, role) VALUES
(1, 'Chakri (Admin)', 'chakri@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'ADMIN'),
(2, 'Ram', 'ram_214@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'COMPANY'),
(3, 'Venki', 'venki_387@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'COMPANY'),
(4, 'Prasanna', 'prasanna_562@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'COMPANY'),
(5, 'Nitya', 'nitya_123@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'STUDENT'),
(6, 'Swati Rajput', 'swatirajput@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'STUDENT'),
(7, 'Abhinav', 'abhinav_789@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'STUDENT'),
(8, 'Praval', 'praval_635@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'STUDENT'),
(9, 'Srita', 'srita_842@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'STUDENT'),
(10, 'Chakri (Admin)', 'kcr1606137@gmail.com', '$2a$10$RDObsb7gldTjIcBo0MeDpOjfzDzk/5IgjTs6/XOg.1X/xsMXA7Iwa', 'ADMIN')
ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), role=VALUES(role);

-- 2. Students
INSERT INTO students (id, user_id, college, degree, branch, graduation_year, cgpa, phone, resume_url) VALUES
(1, 6, 'Neelakurinji Institute of Technology', 'B.Tech', 'CSE', 2027, 7.80, '9000000001', 'https://example.com/resume'),
(2, 8, 'Vennelapuram Engineering College', 'B.Tech', 'ECE', 2027, 7.15, '9000000002', 'https://example.com/resume'),
(3, 7, 'Suryatara College of Engineering', 'B.Tech', 'ECE', 2027, 8.29, '9000000003', 'https://example.com/resume'),
(4, 9, 'Chandravanka Institute of Engineering', 'B.Tech', 'CSE', 2027, 7.50, '9000000004', 'https://example.com/resume'),
(5, 5, 'Neelakurinji Institute of Technology', 'B.Tech', 'CSE', 2027, 9.00, '9000000005', 'https://example.com/resume')
ON DUPLICATE KEY UPDATE college=VALUES(college), degree=VALUES(degree), graduation_year=VALUES(graduation_year), phone=VALUES(phone), cgpa=VALUES(cgpa), resume_url=VALUES(resume_url);

-- 3. Companies
INSERT INTO companies (id, user_id, company_name, description, website, location) VALUES
(1, 2, 'Quillbanyan', 'Software development company', 'https://example.com', 'Hyderabad'),
(2, 3, 'Tamarind Orbit', 'Associate Technical Consultant', 'https://example.com', 'Nagpur'),
(3, 4, 'Monsoonbyte', 'AI Engineer', 'https://example.com', 'Bangalore')
ON DUPLICATE KEY UPDATE company_name=VALUES(company_name), location=VALUES(location);

-- 4. Jobs (All 15 Jobs from MySQL Workbench)
INSERT INTO jobs (id, company_id, title, description, location, salary, job_type, minimum_cgpa, experience_required, deadline) VALUES
(1, 1, 'Java Backend Developer', 'Design and develop scalable microservices, REST APIs, and distributed architectures.', 'Hyderabad', 1450000.00, 'FULL_TIME', 7.50, '0-2 years', CURDATE() + INTERVAL 60 DAY),
(2, 1, 'React Frontend Developer', 'Build modern, responsive, and high-performance UI components with React.', 'Hyderabad', 1300000.00, 'FULL_TIME', 7.00, '0-2 years', CURDATE() + INTERVAL 40 DAY),
(3, 1, 'Full Stack Developer', 'Develop end-to-end web applications combining Spring Boot backends and React frontends.', 'Hyderabad', 1600000.00, 'FULL_TIME', 8.00, '0-2 years', CURDATE() + INTERVAL 40 DAY),
(4, 1, 'Python Developer', 'Create data-driven backends, automation pipelines, and scalable microservices.', 'Hyderabad', 1350000.00, 'FULL_TIME', 7.50, '0-2 years', CURDATE() + INTERVAL 20 DAY),
(5, 1, 'Software Development Engineer (SDE)', 'Write clean, efficient, and maintainable software for high-scale enterprise systems.', 'Hyderabad', 1500000.00, 'FULL_TIME', 8.00, '0-2 years', CURDATE() + INTERVAL 40 DAY),
(6, 1, 'Forward Deployed Engineer (FDE)', 'Work directly with customers to build, connect and launch our software in their own systems.', 'Hyderabad', 1150000.00, 'FULL_TIME', 7.00, '0-2 years', CURDATE() + INTERVAL 20 DAY),
(7, 1, 'Machine Learning Engineer', 'Design, train, and deploy predictive ML models and neural architectures.', 'Hyderabad', 2100000.00, 'FULL_TIME', 8.50, '0-2 years', CURDATE() + INTERVAL 40 DAY),
(8, 1, 'DevOps Engineer', 'Manage CI/CD pipelines, container orchestration with Docker/K8s, and cloud infra.', 'Bengaluru', 1750000.00, 'FULL_TIME', 7.50, '0-2 years', CURDATE() + INTERVAL 20 DAY),
(9, 1, 'Cloud Engineer', 'Architect, deploy, and maintain secure, highly available Azure cloud infrastructure.', 'Hyderabad', 1800000.00, 'FULL_TIME', 8.00, '0-2 years', CURDATE() + INTERVAL 40 DAY),
(10, 2, 'Database Administrator', 'Optimize relational database performance, manage high-availability clusters and backups.', 'Hyd', 1200000.00, 'FULL_TIME', 7.00, '0', CURDATE() + INTERVAL 46 DAY),
(11, 3, 'QA Automation Engineer', 'Develop automated testing frameworks using Selenium, JUnit, and Cypress.', 'Hyd', 1050000.00, 'FULL_TIME', 6.50, '0', CURDATE() + INTERVAL 46 DAY),
(12, 3, 'Cybersecurity Analyst', 'Perform vulnerability assessments, network security audits, and penetration testing.', 'Hyd', 1900000.00, 'FULL_TIME', 8.00, '0', CURDATE() + INTERVAL 24 DAY),
(13, 3, 'Mobile App Developer', 'Build native and cross-platform mobile applications using Flutter and React Native.', 'Hyd', 1400000.00, 'FULL_TIME', 7.50, '0', CURDATE() + INTERVAL 46 DAY),
(14, 3, 'UI/UX Designer', 'Create wireframes, user journeys, interactive prototypes, and design systems in Figma.', 'Hyd', 1100000.00, 'FULL_TIME', 6.50, '0', CURDATE() + INTERVAL 46 DAY),
(15, 3, 'System Engineer', 'Configure, maintain, and monitor enterprise server infrastructure and networks.', 'Hyd', 1250000.00, 'FULL_TIME', 7.00, '0', CURDATE() + INTERVAL 46 DAY)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 5. Applications
INSERT INTO applications (id, student_id, job_id, status) VALUES
(1, 1, 13, 'PENDING'),
(2, 1, 10, 'SHORTLISTED'),
(3, 2, 6, 'SELECTED'),
(4, 3, 4, 'PENDING'),
(5, 4, 14, 'SHORTLISTED'),
(6, 5, 1, 'PENDING')
ON DUPLICATE KEY UPDATE status=VALUES(status);
