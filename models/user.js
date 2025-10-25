// models/user.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    institutionName: { type: String, required: true, trim: true },
    email: { 
        type: String, 
        required: true, 
        unique: true, // Ensures no duplicate emails
        lowercase: true,
        trim: true 
    },
    contactNumber: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    password: { type: String, required: true }, // Stores the HASHED password
}, { timestamps: true });

// --- Pre-save Hook for Password Hashing ---
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

module.exports = mongoose.model('User', userSchema);