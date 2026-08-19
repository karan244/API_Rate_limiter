const redis = require('redis');

async function testRedis() {
    // 1. Initialize the client (defaults to localhost:6379)
    const client = redis.createClient({ url: 'redis://127.0.0.1:6379' });
    
    client.on('error', (err) => console.error('Redis Error:', err));
    
    // 2. Connect to the Redis server
    await client.connect();
    console.log("✅ Successfully connected to Redis!");

    // 3. SET: Write a value to Redis
    await client.set('project', 'Distributed Rate Limiter');
    console.log("📝 Saved 'project' to Redis.");

    // 4. GET: Read the value back
    const value = await client.get('project');
    console.log("🔍 Read from Redis -> project:", value);

    // 5. TTL: Set a key that self-destructs after 5 seconds
    // 'setEx' stands for Set with Expiration
    await client.setEx('temp_key', 5, 'I will disappear soon!');
    console.log("⏳ Saved 'temp_key' with a 5-second TTL.");

    // Close the connection
    await client.disconnect();
}

testRedis();
