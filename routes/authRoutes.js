// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/user'); // Assuming user model is in models/user.js

// --- Validation Function (Moved here for clean modularity) ---
const validateUserData = (data) => {
    const { institutionName, email, contactNumber, address, password } = data;
    const errors = {};

    // Basic required checks
    if (!institutionName) errors.institutionName = 'Institution Name is required.';
    if (!email) errors.email = 'Email is required.';
    if (!contactNumber) errors.contactNumber = 'Contact Number is required.';
    if (!address) errors.address = 'Address is required.';
    if (!password) errors.password = 'Password is required.';

    // Format checks
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) errors.email = 'Invalid email format.';
    if (password && password.length < 8) errors.password = 'Password must be at least 8 characters long.';
    
    return { errors, isValid: Object.keys(errors).length === 0 };
};

// --- POST /register Route (User Creation) ---
router.post('/register', async (req, res) => {
    const { errors, isValid } = validateUserData(req.body);
    if (!isValid) return res.status(400).json({ message: 'Validation failed.', errors });

    try {
        // The User model handles password hashing automatically via its pre-save hook
        const newUser = new User(req.body);
        await newUser.save();

        res.status(201).json({ 
            message: 'User created successfully.',
            user: { id: newUser._id, email: newUser.email, institutionName: newUser.institutionName }
        });
    } catch (err) {
        if (err.code === 11000) { // MongoDB duplicate key error
            return res.status(409).json({ message: 'Email address already registered.' });
        }
        console.error("User registration error:", err);
        res.status(500).json({ message: 'Internal Server Error.' });
    }
});

// CRUCIAL: Exports the router instance to be used by server.js
module.exports = router;