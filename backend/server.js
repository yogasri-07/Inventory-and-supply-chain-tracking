const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../frontend')));

// --- DATABASE CONNECTION ---
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',   // Update with your MySQL password
    database: process.env.DB_NAME || 'inventory_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database Connection Failed:', err);
    } else {
        console.log('Connected to MySQL Database: inventory_db');
    }
});

// --- API ENDPOINTS ---

// 1. PRODUCTS API
// Get all products (Join with suppliers to get supplier name)
app.get('/api/products', (req, res) => {
    const query = `
        SELECT p.*, s.name as supplier_name 
        FROM Products p 
        LEFT JOIN Suppliers s ON p.supplier_id = s.supplier_id
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Add new product
app.post('/api/products', (req, res) => {
    const { sku, name, category, price, stock_quantity, warehouse, reorder_point, supplier_id } = req.body;
    const query = `INSERT INTO Products (sku, name, category, price, stock_quantity, warehouse, reorder_point, supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(query, [sku, name, category, price, stock_quantity, warehouse, reorder_point, supplier_id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Product added successfully!', product_id: result.insertId });
    });
});

// Update product quantity (Stock management)
app.put('/api/products/:id', (req, res) => {
    const { stock_quantity } = req.body;
    const product_id = req.params.id;
    const query = `UPDATE Products SET stock_quantity = ? WHERE product_id = ?`;
    db.query(query, [stock_quantity, product_id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Stock updated successfully!' });
    });
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
    const product_id = req.params.id;
    const query = `DELETE FROM Products WHERE product_id = ?`;
    db.query(query, [product_id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Product deleted successfully!' });
    });
});

// 2. SUPPLIERS API
// Get all suppliers
app.get('/api/suppliers', (req, res) => {
    db.query('SELECT * FROM Suppliers', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Add supplier
app.post('/api/suppliers', (req, res) => {
    const { name, location, category, lead_time, rating, contact_info } = req.body;
    const query = `INSERT INTO Suppliers (name, location, category, lead_time, rating, contact_info) VALUES (?, ?, ?, ?, ?, ?)`;
    db.query(query, [name, location, category, lead_time, rating, contact_info], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Supplier added successfully!', supplier_id: result.insertId });
    });
});

// Delete supplier
app.delete('/api/suppliers/:id', (req, res) => {
    const supplier_id = req.params.id;
    const query = `DELETE FROM Suppliers WHERE supplier_id = ?`;
    db.query(query, [supplier_id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Supplier deleted successfully!' });
    });
});

// 3. ORDERS API
// Get all purchase orders
app.get('/api/orders', (req, res) => {
    const query = `
        SELECT o.*, s.name as supplier_name, p.name as product_name
        FROM Orders o
        LEFT JOIN Suppliers s ON o.supplier_id = s.supplier_id
        LEFT JOIN Products p ON o.product_id = p.product_id
        ORDER BY o.order_date DESC
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Create new purchase order and update stock
app.post('/api/orders', (req, res) => {
    const { supplier_id, product_id, quantity, total_price } = req.body;
    const order_date = new Date().toISOString().split('T')[0]; // Current date
    const query = `INSERT INTO Orders (supplier_id, product_id, quantity, total_price, order_date, status) VALUES (?, ?, ?, ?, ?, 'Processing')`;
    
    db.query(query, [supplier_id, product_id, quantity, total_price, order_date], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Bonus: Auto-increase product stock directly if required, but usually it updates after being 'Delivered'.
        res.json({ message: 'Purchase order created successfully!', order_id: result.insertId });
    });
});

// Cycle/Update order status
app.put('/api/orders/:id/status', (req, res) => {
    const order_id = req.params.id;
    const { status } = req.body;
    
    const query = `UPDATE Orders SET status = ? WHERE order_id = ?`;
    db.query(query, [status, order_id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        // If delivered, we can update stock
        if (status === 'Delivered') {
            const getOrder = `SELECT product_id, quantity FROM Orders WHERE order_id = ?`;
            db.query(getOrder, [order_id], (err, orderResult) => {
                if (!err && orderResult.length > 0) {
                    const { product_id, quantity } = orderResult[0];
                    const updateStock = `UPDATE Products SET stock_quantity = stock_quantity + ? WHERE product_id = ?`;
                    db.query(updateStock, [quantity, product_id], () => {});
                }
            });
        }
        res.json({ message: `Order status updated to ${status}!` });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
