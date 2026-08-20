# Distributed API Rate Limiter

A configurable, distributed API rate-limiting middleware built with Node.js, Express, and Redis. It uses the **Token Bucket** algorithm to regulate API traffic, prevent abuse, and protect backend services.

## 📌 Features
- **Token Bucket Algorithm:** Smoothly limits request rates while allowing for temporary traffic bursts.
- **Distributed by Design:** Uses a centralized Redis datastore, allowing the rate limiter to work seamlessly across multiple Load-Balanced Node.js instances.
- **Atomic Operations:** Uses Redis Lua scripts to guarantee thread-safe token consumption under high concurrency.
- **Configurable Strategies:** Supports both **IP-Based** and **User-Based** (Header) rate limiting.
- **Dockerized:** Fully containerized with Docker Compose for single-command orchestration.

## 🏗️ Architecture

```text
               Redis (Centralized Token Store)
              /     \
             /       \
      Express 1    Express 2
           \         /
            \       /
          Load Balancer (Or direct API requests)
                |
              Client
```

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)
You can launch two Express instances and a Redis database instantly:

```bash
# Start the entire infrastructure
docker compose up --build
```
* Server 1 will be available on `http://localhost:3000`
* Server 2 will be available on `http://localhost:3001`

### Option 2: Local Node.js
If you prefer running it locally without Docker Compose, you need a local Redis instance running.

```bash
# 1. Install dependencies
npm install

# 2. Copy the example environment file
cp .env.example .env

# 3. Start Redis (using Docker)
docker run --name my-redis -p 6379:6379 -d redis

# 4. Start the Express server
npm start
```

## 💻 API Usage Examples

The server exposes endpoints protected by our custom middleware.

### IP-Based Limiting (`/api/data`)
Configured to allow **10 requests**, refilling at **2 tokens/sec**.
```bash
curl -i http://localhost:3000/api/data
```
**Response:**
```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
Content-Type: application/json

{"data":"IP based protected data!","server":"Server-1"}
```

### User-Based Limiting (`/api/profile`)
Configured to allow **5 requests**, refilling at **1 token/sec**. Requires the `X-User-ID` header.
```bash
curl -i -H "X-User-ID: user123" http://localhost:3000/api/profile
```

### Exceeding the Limit
If a client exhausts their bucket, the server immediately rejects the request:
```http
HTTP/1.1 429 Too Many Requests
X-RateLimit-Remaining: 0
Content-Type: application/json

{"error":"Too Many Requests"}
```

## 🧪 Testing the Implementation

The repository includes test scripts to prove the reliability of the system.

### 1. Concurrency & Atomicity Test
Proves that the Redis Lua script correctly handles simultaneous requests without race conditions.
```bash
node test-load.js
```
*Fires 100 concurrent requests at an endpoint with a capacity of 10. You will see exactly 10 successes and 90 rejections.*

### 2. Distributed Test
Proves that multiple server instances share the same Rate Limiter state.
```bash
node test-distributed.js
```
*Alternates requests between Server 1 and Server 2. The user will still be strictly cut off at 5 requests.*
