// Load environment variables from our .env file
require('dotenv').config();

// Import the express framework
const express = require('express');

// Import the Redis client we created
const redisClient = require('./redis');

// Initialize the express application
const app = express();

// Import our custom middleware
const logger = require('./middleware/logger');
const redisRateLimiter = require('./middleware/redisRateLimiter');

// Set the port from environment variables, fallback to 3000
const PORT = process.env.PORT || 3000;

// Register the middleware globally so it runs for ALL incoming requests
app.use(logger);

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is healthy' });
});

/**
 * Sample API Endpoint
 * Protected by our REDIS-backed Token Bucket rate limiter!
 */
app.get('/api/data', redisRateLimiter, (req, res) => {
    res.status(200).json({ data: 'Here is your protected data!' });
});

// Connect to Redis BEFORE starting the server
redisClient.connect()
    .then(() => {
        console.log('✅ Redis connected successfully.');
        // Start the server and listen on the specified port
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Failed to connect to Redis', err);
    });
