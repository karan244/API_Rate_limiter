// Load environment variables from our .env file
require('dotenv').config();

// Import the express framework
const express = require('express');

// Import the Redis client we created
const redisClient = require('./redis');

// Initialize the express application
const app = express();

// Trust the first proxy (e.g., Nginx, AWS ELB, Heroku) so req.ip is accurate
app.set('trust proxy', 1);

// Import our custom middleware
const logger = require('./middleware/logger');
const rateLimiter = require('./middleware/rateLimiter');

// Get server ID from environment, useful for knowing which instance we hit
const SERVER_ID = process.env.SERVER_ID || 'Local-Server';

// Set the port from environment variables, fallback to 3000
const PORT = process.env.PORT || 3000;

// Register the middleware globally so it runs for ALL incoming requests
app.use(logger);

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is healthy', server: SERVER_ID });
});

/**
 * IP-Based API Endpoint
 * Configured for 10 capacity, 2 tokens/sec
 */
app.get('/api/data', rateLimiter({ capacity: 10, refillRate: 2, keyType: 'ip' }), (req, res) => {
    res.status(200).json({ data: 'IP based protected data!', server: SERVER_ID });
});

/**
 * User-Based API Endpoint
 * Configured for 5 capacity, 1 tokens/sec
 */
app.get('/api/profile', rateLimiter({ capacity: 5, refillRate: 1, keyType: 'user' }), (req, res) => {
    res.status(200).json({ data: 'User based protected data!', server: SERVER_ID });
});

// Connect to Redis BEFORE starting the server
redisClient.connect()
    .then(() => {
        console.log(`✅ [${SERVER_ID}] Redis connected successfully.`);
        // Start the server and listen on the specified port
        app.listen(PORT, () => {
            console.log(`[${SERVER_ID}] Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Failed to connect to Redis', err);
    });
