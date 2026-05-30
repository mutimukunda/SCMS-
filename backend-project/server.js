const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const session = require("express-session");

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

app.use(session({
    secret: "mysessionsecret",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 3600000 }
}));

const db = mysql.createConnection({ host: "localhost", user: "root", password: "", database: "scms" });

// LOGIN
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    db.query("SELECT * FROM users WHERE username=? AND password=?", [username, password], (err, result) => {
        if (err) return res.status(500).json({ message: "Server Error" });
        if (result.length > 0) {
            req.session.user = result[0];
            res.json({ message: "Login Successful", user: result[0] });
        } else {
            res.status(401).json({ message: "Invalid Credentials" });
        }
    });
});

app.post('/api/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    const query = "INSERT INTO users (username, password) VALUES (?, ?)";
    
    db.query(query, [username, password], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error: " + err.message });
        }
        res.status(201).json({ message: "User registered successfully!" });
    });
});


// This route is dynamic
app.get('/:table', (req, res) => {
    // SECURITY WARNING: Ensure the table name is sanitized before running this query 
    // to prevent SQL Injection
    db.query(`SELECT * FROM ${req.params.table}`, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});
// CRUD ROUTES (Ensure these match your DB schema)
app.post('/suppliers', (req, res) => {
    const { suppliercode, suppliername, telephone, address, email } = req.body;
    db.query("INSERT INTO supplier VALUES (?,?,?,?,?)", [suppliercode, suppliername, telephone, address, email], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Supplier added' });
    });
});

app.post('/shipments', (req, res) => {
    const { shipmentnumber, shipmentdate, shipmentstatus, destination, suppliercode } = req.body;
    db.query("INSERT INTO shipment VALUES (?,?,?,?,?)", [shipmentnumber, shipmentdate, shipmentstatus, destination, suppliercode], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Shipment added' });
    });
});

app.post('/deliveries', (req, res) => {
    const { deliverycode, deliverydate, quantitydelivered, deliverystatus, shipmentnumber } = req.body;
    db.query("INSERT INTO delivery VALUES (?,?,?,?,?)", [deliverycode, deliverydate, quantitydelivered, deliverystatus, shipmentnumber], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Delivery added' });
    });
});

// GET endpoints for Reports
app.get('/:table', (req, res) => {
    db.query(`SELECT * FROM ${req.params.table}`, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(5000, () => console.log("Server Running On Port 5000"));