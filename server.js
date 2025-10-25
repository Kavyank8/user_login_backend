// server.js
require('dotenv').config({ path: './config-test.env' });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Use this middleware to prevent frontend connection issues

// --- Route Imports (Must load correctly) ---
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes'); 

const app = express();
const PORT = process.env.PORT || 3000;
const DB_URI = process.env.MONGODB_URI; 

// --- Database Connection ---
mongoose.connect(DB_URI)
    .then(() => console.log('✅ MongoDB connected successfully.'))
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1); 
    });

// --- Middleware ---
app.use(express.json()); // To parse incoming JSON bodies
app.use(cors());         // Allows connections from a frontend (necessary for development)

// --- Routes Integration (The previous failure point) ---
// These files MUST export an Express Router object.
app.use('/api', authRoutes);         
app.use('/student', studentRoutes); 

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`Test Registration Endpoint: POST http://localhost:${PORT}/api/register`);
});