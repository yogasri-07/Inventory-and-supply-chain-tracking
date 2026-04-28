CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

CREATE TABLE IF NOT EXISTS Suppliers (
    supplier_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    category VARCHAR(50),
    lead_time INT,
    rating DECIMAL(3, 1),
    contact_info VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS Products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    price DECIMAL(10, 2),
    stock_quantity INT DEFAULT 0,
    warehouse VARCHAR(100),
    reorder_point INT DEFAULT 0,
    supplier_id INT,
    FOREIGN KEY (supplier_id) REFERENCES Suppliers(supplier_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    supplier_id INT,
    product_id INT,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2),
    order_date DATE,
    status VARCHAR(50) DEFAULT 'Processing',
    FOREIGN KEY (supplier_id) REFERENCES Suppliers(supplier_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
);

-- Insert Dummy Data --
INSERT INTO Suppliers (name, location, category, lead_time, rating, contact_info, status) VALUES
('TechCorp India', 'Chennai, TN', 'Components', 7, 4.5, 'techcorp@mail.in', 'Active'),
('ElectraSupply Co', 'Bangalore, KA', 'Electronics', 10, 4.2, 'electra@supply.in', 'Active'),
('SteelWorks Ltd', 'Raipur, CG', 'Raw Material', 14, 4.0, 'steel@works.in', 'Active');

INSERT INTO Products (sku, name, category, price, stock_quantity, warehouse, reorder_point, supplier_id) VALUES
('PRD-1001', 'Industrial Pump', 'Components', 3200.00, 450, 'North Hub', 100, 1),
('PRD-1002', 'Control Panel', 'Electronics', 8500.00, 85, 'South Hub', 50, 2),
('PRD-1003', 'Steel Rods (50kg)', 'Raw Material', 1800.00, 1200, 'Central WH', 200, 3);

INSERT INTO Orders (supplier_id, product_id, quantity, total_price, order_date, status) VALUES
(1, 1, 100, 320000.00, '2025-11-01', 'Delivered'),
(2, 2, 20, 170000.00, '2025-11-20', 'Processing'),
(3, 3, 500, 900000.00, '2025-11-18', 'In Transit');

INSERT INTO Suppliers (name, contact_info) VALUES 
('ABC Electronics Pvt Ltd', '9876543210'),
('XYZ Traders', '9123456780');

INSERT INTO Products (sku, name, category, price, stock_quantity) VALUES 
('PRD-2001', 'Laptop', 'Electronics', 50000, 10),
('PRD-2002', 'Smartphone', 'Electronics', 20000, 25),
('PRD-2003', 'Headphones', 'Accessories', 2000, 50);
