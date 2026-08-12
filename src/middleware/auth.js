// ==========================================
// Authentication Middleware (JWT & RBAC)
// Protects backend API endpoints by role validation
// ==========================================

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'gec_apex_student_management_secret_key';

// 1. Verify token and assign req.user
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <TOKEN>
    
    if (!token) {
        return res.status(401).json({ error: "Access denied. Token is missing." });
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ error: "Invalid or expired session token. Please login again." });
        }
        req.user = decoded; // Attach user details { id, email, role, name }
        next();
    });
}

// 2. Authorize based on roles array (e.g. ['admin', 'teacher'])
function authorizeRoles(allowedRoles = []) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: `Access denied. Role '${req.user ? req.user.role : 'Guest'}' is unauthorized to perform this operation.` 
            });
        }
        next();
    };
}

module.exports = {
    authenticateToken,
    authorizeRoles,
    JWT_SECRET
};
