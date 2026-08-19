/**
 * IN-MEMORY RATE LIMITER (For Learning Purposes Only)
 * 
 * We use a JavaScript object as our "database" to store token buckets.
 * Key: IP Address
 * Value: { tokens: number, lastRefillTime: timestamp }
 */
const buckets = {};

// Configuration
const CAPACITY = 5; // Maximum tokens a bucket can hold
const REFILL_RATE_PER_SEC = 1; // Tokens added per second

const memoryRateLimiter = (req, res, next) => {
    // 1. Identify the client (using their IP address)
    const ip = req.ip;
    const now = Date.now();

    // 2. Initialize the bucket if this is the client's first visit
    if (!buckets[ip]) {
        buckets[ip] = {
            tokens: CAPACITY, // Start with a full bucket
            lastRefillTime: now
        };
    }

    const bucket = buckets[ip];

    // 3. Calculate how much time has passed since the last refill
    const elapsedTimeInSeconds = (now - bucket.lastRefillTime) / 1000;

    // 4. Calculate how many tokens to add based on the refill rate
    const tokensToAdd = Math.floor(elapsedTimeInSeconds * REFILL_RATE_PER_SEC);

    if (tokensToAdd > 0) {
        // Add tokens, but don't exceed the max CAPACITY
        bucket.tokens = Math.min(CAPACITY, bucket.tokens + tokensToAdd);
        // Reset the refill timer to "now"
        bucket.lastRefillTime = now;
    }

    // 5. Check if we have enough tokens to allow the request
    if (bucket.tokens > 0) {
        // Consume 1 token
        bucket.tokens -= 1;
        console.log(`[Rate Limiter] IP: ${ip} | Tokens left: ${bucket.tokens}`);
        // Allow the request to proceed
        next();
    } else {
        // No tokens left! Reject the request.
        console.log(`[Rate Limiter] IP: ${ip} | BLOCKED (0 tokens)`);
        res.status(429).json({ error: "Too Many Requests - Please wait." });
    }
};

module.exports = memoryRateLimiter;
