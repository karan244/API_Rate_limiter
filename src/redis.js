const redis = require('redis');

// Create the Redis client
const redisClient = redis.createClient({ 
    url: 'redis://127.0.0.1:6379' 
});

// Log any errors so we know if Redis goes down
redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
});

module.exports = redisClient;
