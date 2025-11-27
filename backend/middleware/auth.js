let jwt = require('jsonwebtoken');
let JWT_SECRET = 'your_jwt_secret'; // Should be the same secret as in auth.js

module.exports = function(req, res, next) {
    let authHeader = req.header('Authorization');

    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // The token is expected to be in the format "Bearer <token>"
    let tokenParts = authHeader.split(' ');

    if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
        return res.status(401).json({ message: 'Token is not valid' });
    }

    let token = tokenParts[1];

    try {
        let decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ message: 'Token is not valid' });
    }
};
