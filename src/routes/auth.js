// ==========================================
// Authentication Routes (/api/auth)
// Handles JWT-based logins and token validation
// ==========================================

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { dbRepo } = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

router.get('/status', (req, res) => {
    res.json({
        databaseMode: dbRepo.getMode(),
        oracleEnabled: dbRepo.getMode() === 'oracle'
    });
});

// 1. User Login (Multi-Role selector)
router.post('/login', async (req, res) => {
    const { email, password, role } = req.body;
    
    if (!email || !password || !role) {
        return res.status(400).json({ error: "Missing required fields (email, password, role)." });
    }
    
    try {
        const user = await dbRepo.getUserByEmail(email.toLowerCase().trim(), role);
        if (!user) {
            return res.status(401).json({ error: "Invalid email or unauthorized access role." });
        }
        
        // Verify Hashed password
        const passwordMatch = bcrypt.compareSync(password, user.PASSWORD || user.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: "Incorrect password. Please try again." });
        }
        
        const userName = user.FULL_NAME || user.full_name;
        const userId = user.id;
        
        // Create JWT Token
        const token = jwt.sign(
            { id: userId, email: user.EMAIL || user.email, role, name: userName },
            JWT_SECRET,
            { expiresIn: '2h' }
        );
        
        res.json({
            message: "Login successful!",
            token,
            user: {
                id: userId,
                name: userName,
                email: user.EMAIL || user.email,
                role
            }
        });
    } catch (err) {
        console.error("Login route error:", err);
        res.status(500).json({ error: "An error occurred during verification. Please contact support." });
    }
});

// 2. Fetch authenticated profile
router.get('/profile', authenticateToken, (req, res) => {
    res.json({ user: req.user });
});

module.exports = router;
