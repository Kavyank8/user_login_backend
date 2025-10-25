// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');

/**
 * Middleware to authenticate a student using a JWT from the Authorization header.
 * * It verifies the token and attaches the authenticated student's ID (req.studentId)
 * to the request object for use in subsequent controllers.
 */
const authenticateStudent = (req, res, next) => {
  let token;

  // 1. Check for 'Bearer' token format in the Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract the token string (remove 'Bearer ')
      token = req.headers.authorization.split(' ')[1];

      // 2. Verify and decode the token using the secret key
      // The payload (decoded) contains the student's ID
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Attach the student ID to the request object
      req.studentId = decoded.id; 
      
      // Continue to the next middleware or the controller function
      next();
    } catch (error) {
      // Token is invalid, expired, or corrupted
      console.error("JWT Verification Failed:", error.message);
      return res.status(401).json({ message: 'Unauthorized: Token is invalid or expired.' });
    }
  }

  // If no token was found in the header
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: No authentication token provided.' });
  }
};

module.exports = { authenticateStudent };