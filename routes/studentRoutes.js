// routes/studentRoutes.js
const express = require('express');
const router = express.Router();

// Temporary test route to prove the router is functional
router.get('/', (req, res) => {
    res.send("Student routes are active but intentionally minimal.");
});

// CRUCIAL: Exports the router instance to be used by server.js
module.exports = router;