const redis = require('redis');

// Get the Redis URL from the environment, fallback to localhost for local testing
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

// Create the Redis client
const redisClient = redis.createClient({ 
    url: REDIS_URL 
});

// Log any errors so we know if Redis goes down
redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
});

module.exports = redisClient;
