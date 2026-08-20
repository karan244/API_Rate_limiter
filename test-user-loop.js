const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
    console.log("Starting requests for User A and User B concurrently...\n");
    console.log("Rule: 5 requests max per user.\n");
    
    const reqsA = [];
    const reqsB = [];

    for (let i = 1; i <= 8; i++) {
        // User A (user123)
        reqsA.push(
            fetch('http://127.0.0.1:3000/api/profile', { headers: { 'X-User-ID': 'user123' } })
            .then(res => console.log(`User A (req ${i}) -> ${res.status === 200 ? 'SUCCESS' : 'REJECTED'}`))
        );
        
        // User B (user456)
        reqsB.push(
            fetch('http://127.0.0.1:3000/api/profile', { headers: { 'X-User-ID': 'user456' } })
            .then(res => console.log(`User B (req ${i}) -> ${res.status === 200 ? 'SUCCESS' : 'REJECTED'}`))
        );
    }

    // Fire all 16 requests simultaneously!
    await Promise.all([...reqsA, ...reqsB]);
}

runTest();
