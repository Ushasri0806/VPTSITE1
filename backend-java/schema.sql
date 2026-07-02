-- =====================================================================
-- VPA Internal Request Management System - Database Design (MySQL)
-- Production-Ready Schema Design with Seeding
-- =====================================================================

CREATE DATABASE IF NOT EXISTS vpa_request_db;
USE vpa_request_db;

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    category_id VARCHAR(50) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive'))
);

-- 2. Users Table (Employees & Admins)
CREATE TABLE IF NOT EXISTS users (
    emp_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- BCrypt hashed passwords
    role VARCHAR(30) NOT NULL CHECK (role IN ('Admin', 'Employee')),
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    department VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_department (department)
);

-- 3. Requests Table
CREATE TABLE IF NOT EXISTS requests (
    request_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
    status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Assigned', 'In Progress', 'Approved', 'Rejected', 'Completed', 'Returned for Changes')),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    remarks TEXT NULL,
    attachment VARCHAR(255) NULL,
    FOREIGN KEY (employee_id) REFERENCES users(emp_id) ON DELETE CASCADE,
    INDEX idx_request_employee (employee_id),
    INDEX idx_request_status (status),
    INDEX idx_request_priority (priority)
);

-- 4. Request Comments Table
CREATE TABLE IF NOT EXISTS request_comments (
    comment_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id VARCHAR(50) NOT NULL,
    author_id VARCHAR(50) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(emp_id) ON DELETE CASCADE
);

-- 5. Request Timeline Table (Workflow Auditing)
CREATE TABLE IF NOT EXISTS request_timeline (
    timeline_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    updated_by VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT NULL,
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE CASCADE
);

-- 6. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    action VARCHAR(255) NOT NULL,
    performed_by VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45) NOT NULL,
    browser VARCHAR(255) NOT NULL,
    INDEX idx_log_employee (employee_id),
    INDEX idx_log_timestamp (timestamp)
);

-- 7. Sessions Table (Active Session Audits)
CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_time TIMESTAMP NULL,
    device VARCHAR(50) NOT NULL,
    ip VARCHAR(45) NOT NULL,
    browser VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Logged Out', 'Terminated')),
    FOREIGN KEY (employee_id) REFERENCES users(emp_id) ON DELETE CASCADE,
    INDEX idx_session_status (status)
);

-- =====================================================================
-- Core Seed Data (Pre-hashed Passwords default 'admin123' / 'emp123')
-- =====================================================================

-- Seed Categories
INSERT INTO categories (category_id, category_name, status) VALUES
('CAT001', 'Email Creation', 'Active'),
('CAT002', 'Website Update', 'Active'),
('CAT003', 'Personal Details Update', 'Active'),
('CAT004', 'E-Office Access', 'Active'),
('CAT005', 'ID Card Request', 'Active'),
('CAT006', 'Laptop Allocation', 'Active'),
('CAT007', 'Leave Request', 'Active'),
('CAT008', 'Software Installation', 'Active'),
('CAT009', 'Access Request', 'Active'),
('CAT010', 'Other Systems Support', 'Active');

-- Seed Users (Passwords BCrypt hashes: admin123 -> $2a$12$Z... etc.)
INSERT INTO users (emp_id, name, email, password, role, status, department, phone) VALUES
('EMP1001', 'Swaroop Reddy Admin', 'admin@vpa.com', '$2a$12$h3D/rY61Mof0B/uY30iLwO7bCshP1Vb3e6wY8Xw7h26aG8.G7zQO2', 'Admin', 'Active', 'IT Administration', '+1 (555) 019-2831'),
('EMP2014', 'Rahul Sharma', 'employee@vpa.com', '$2a$12$RIn7.B9b67f1hA0o68V2.uD1gP0g0WzZg0p7zP1y2wT0vO8zVqQO2', 'Employee', 'Active', 'E-Office Engineering', '+1 (555) 014-9922'),
('EMP2015', 'Priya Patel', 'priya@vpa.com', '$2a$12$RIn7.B9b67f1hA0o68V2.uD1gP0g0WzZg0p7zP1y2wT0vO8zVqQO2', 'Employee', 'Active', 'Human Resources', '+1 (555) 018-4821'),
('EMP2016', 'Amit Kumar', 'amit@vpa.com', '$2a$12$RIn7.B9b67f1hA0o68V2.uD1gP0g0WzZg0p7zP1y2wT0vO8zVqQO2', 'Employee', 'Active', 'Corporate Marketing', '+1 (555) 017-3811');

-- Seed Initial Requests
INSERT INTO requests (request_id, employee_id, category, subject, description, priority, status, remarks, attachment) VALUES
('REQ5001', 'EMP2014', 'E-Office Access', 'Access to Production Deployment Server', 'Need SSH access keys to push current E-Office updates to production deployment environment.', 'Urgent', 'Completed', 'Access granted via LDAP group membership.', 'production_access_form.pdf'),
('REQ5002', 'EMP2014', 'Laptop Allocation', 'MacBook Pro M3 Pro Replacement', 'My current local MacBook Pro development machine has severe battery inflation.', 'High', 'In Progress', 'Replacement ordered and waiting in IT warehouse.', 'battery_issue_screenshot.jpg'),
('REQ5003', 'EMP2015', 'Leave Request', 'Maternity Leave Extension Request', 'Requesting a 2-week extension to my approved leave timeline due to medical recovery advice.', 'Medium', 'Approved', 'Leave extended successfully in HRM roster.', 'medical_report.pdf'),
('REQ5004', 'EMP2016', 'Website Update', 'Q3 Campaign Banner Integration', 'Please upload the campaign assets on the corporate landing site homepage.', 'Medium', 'Pending', '', 'campaign_banner_assets.zip'),
('REQ5005', 'EMP2015', 'Software Installation', 'Adobe Acrobat DC Pro Installation', 'Need Acrobat Pro license allocated to edit legal offer letters.', 'Low', 'Returned for Changes', 'Needs corporate purchasing code justification.', NULL);

-- Seed request timelines
INSERT INTO request_timeline (request_id, status, updated_by, notes) VALUES
('REQ5001', 'Pending', 'Rahul Sharma', 'Request submitted successfully'),
('REQ5001', 'Assigned', 'Swaroop Reddy Admin', 'Assigned to Security Operations Team'),
('REQ5001', 'In Progress', 'Swaroop Reddy Admin', 'Verifying approval requirements'),
('REQ5001', 'Completed', 'Swaroop Reddy Admin', 'Access granted via LDAP group membership.'),
('REQ5002', 'Pending', 'Rahul Sharma', 'Request submitted'),
('REQ5002', 'In Progress', 'Swaroop Reddy Admin', 'Verified swelling issue, device catalog allocated.'),
('REQ5003', 'Pending', 'Priya Patel', 'Extension requested'),
('REQ5003', 'Approved', 'Swaroop Reddy Admin', 'Approved based on valid medical practitioner note.'),
('REQ5004', 'Pending', 'Amit Kumar', 'Created request with asset payload'),
('REQ5005', 'Pending', 'Priya Patel', 'Installation request raised'),
('REQ5005', 'Returned for Changes', 'Swaroop Reddy Admin', 'Returned. Standard license depleted, provide department cost center code.');

-- Seed request comments
INSERT INTO request_comments (request_id, author_id, author_name, content) VALUES
('REQ5001', 'EMP1001', 'Swaroop Reddy Admin', 'Please upload the authorization mail from your engineering lead.'),
('REQ5001', 'EMP2014', 'Rahul Sharma', 'I have attached the authorization email in the attachment section.'),
('REQ5002', 'EMP1001', 'Swaroop Reddy Admin', 'We have prioritized this. Please bring your swollen device to IT wing.');
