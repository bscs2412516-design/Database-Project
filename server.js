require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// Database Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// API Endpoint 1: Sales by Category 
app.get('/api/analytics/sales-by-category', async (req, res) => {
    try {
        const query = `
            SELECT c.name AS category, SUM(oi.quantity * oi.price_at_purchase) AS revenue
            FROM order_items oi
            JOIN products p ON oi.product_id = p.product_id
            JOIN categories c ON p.category_id = c.category_id
            GROUP BY c.name;
        `;
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API Endpoint 2: Order Status Overview 
app.get('/api/analytics/order-status', async (req, res) => {
    try {
        const query = `SELECT status, COUNT(*) as count FROM orders GROUP BY status;`;
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
