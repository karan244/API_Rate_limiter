const redisClient = require('../redis');

/**
 * Configurable Rate Limiter Middleware Factory
 * 
 * Instead of hardcoding the limits, this function accepts an options object
 * and RETURNS the actual Express middleware function.
 */
const rateLimiter = (options) => {
    // Extract configuration, with sensible defaults if not provided
    const capacity = options.capacity || 10;
    const refillRate = options.refillRate || 1;
    const keyType = options.keyType || 'ip'; // Supports 'ip' or 'user'

    // 1. The Lua Script
    // This script runs completely inside Redis. Redis is single-threaded,
    // so it guarantees that no two requests can run this code at the exact same time!
    const LUA_SCRIPT = `
        local key = KEYS[1]
        local capacity = tonumber(ARGV[1])
        local refillRate = tonumber(ARGV[2])
        local now = tonumber(ARGV[3])

        -- Read existing data
        local bucketData = redis.call("GET", key)
        local bucket

        if not bucketData then
            bucket = { tokens = capacity, lastRefillTime = now }
        else
            bucket = cjson.decode(bucketData)
        end

        -- Calculate refill
        local elapsedTimeInSeconds = (now - bucket.lastRefillTime) / 1000
        local tokensToAdd = math.floor(elapsedTimeInSeconds * refillRate)

        if tokensToAdd > 0 then
            bucket.tokens = math.min(capacity, bucket.tokens + tokensToAdd)
            bucket.lastRefillTime = now
        end

        -- Consume token if available
        local allowed = 0
        if bucket.tokens > 0 then
            bucket.tokens = bucket.tokens - 1
            allowed = 1
        end

        -- Save updated state
        redis.call("SET", key, cjson.encode(bucket))
        
        -- Return multiple values: [was_allowed, tokens_left]
        return { allowed, bucket.tokens }
    `;

    return async (req, res, next) => {
        try {
            let identifier;
            if (keyType === 'user') {
                identifier = req.headers['x-user-id'];
                if (!identifier) return res.status(400).json({ error: "Missing X-User-ID" });
            } else {
                identifier = req.ip;
            }

            const redisKey = `rate_limit:${keyType}:${identifier}`;
            const now = Date.now();

            // 2. Execute the Lua script atomically inside Redis
            const [allowed, tokensLeft] = await redisClient.eval(LUA_SCRIPT, {
                keys: [redisKey],
                arguments: [capacity.toString(), refillRate.toString(), now.toString()]
            });

            res.setHeader('X-RateLimit-Limit', capacity);
            res.setHeader('X-RateLimit-Remaining', tokensLeft);

            if (allowed === 1) {
                next();
            } else {
                res.status(429).json({ error: "Too Many Requests" });
            }
        } catch (error) {
            console.error("Rate Limiter Error:", error);
            next();
        }
    };
};

module.exports = rateLimiter;
