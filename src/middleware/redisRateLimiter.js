const redisClient = require('../redis');

const CAPACITY = 5;
const REFILL_RATE_PER_SEC = 1;

const redisRateLimiter = async (req, res, next) => {
    try {
        // 1. Identify the client
        const ip = req.ip;
        
        // Define our Redis Key. Example: "rate_limit:::ffff:127.0.0.1"
        const redisKey = `rate_limit:${ip}`;
        const now = Date.now();

        // 2. Retrieve their bucket state from Redis
        const bucketData = await redisClient.get(redisKey);
        
        let bucket;
        if (!bucketData) {
            // First time seeing this IP, initialize a full bucket
            bucket = {
                tokens: CAPACITY,
                lastRefillTime: now
            };
        } else {
            // Parse the JSON string stored in Redis back into a JavaScript Object
            bucket = JSON.parse(bucketData);
        }

        // 3. Calculate token refill
        const elapsedTimeInSeconds = (now - bucket.lastRefillTime) / 1000;
        const tokensToAdd = Math.floor(elapsedTimeInSeconds * REFILL_RATE_PER_SEC);

        if (tokensToAdd > 0) {
            bucket.tokens = Math.min(CAPACITY, bucket.tokens + tokensToAdd);
            bucket.lastRefillTime = now;
        }

        // 4. Determine whether a token is available
        if (bucket.tokens > 0) {
            // 5. Consume one token if allowed
            bucket.tokens -= 1;
            
            // 6. Save the updated state back to Redis
            await redisClient.set(redisKey, JSON.stringify(bucket));
            
            console.log(`[Redis Limiter] IP: ${ip} | Tokens left: ${bucket.tokens}`);
            next(); // Allow request
        } else {
            // 7. Reject the request if no token is available
            await redisClient.set(redisKey, JSON.stringify(bucket));
            
            console.log(`[Redis Limiter] IP: ${ip} | BLOCKED`);
            res.status(429).json({ error: "Too Many Requests" });
        }
    } catch (error) {
        console.error("Rate Limiter Error:", error);
        // If Redis crashes, fail open (allow the request so our app doesn't go down)
        next(); 
    }
};

module.exports = redisRateLimiter;
