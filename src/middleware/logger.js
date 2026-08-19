/**
 * Simple Logging Middleware
 * Logs the HTTP method, the URL, and the time the request was made.
 */
const logger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} request to ${req.originalUrl}`);

    // Pass control to the next middleware or route handler in the chain
    next();
};

module.exports = logger;
