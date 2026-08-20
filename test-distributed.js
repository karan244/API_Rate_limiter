const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
    console.log("Starting Distributed Rate Limiter Test...\n");
    console.log("We are simulating a user hitting TWO DIFFERENT servers back-to-back.");
    console.log("The limit is 5 requests per user.\n");
    
    for (let i = 1; i <= 8; i++) {
        try {
            // Alternate between Server 1 (Port 3000) and Server 2 (Port 3001)
            const port = i % 2 !== 0 ? 3000 : 3001;
            
            const response = await fetch(`http://127.0.0.1:${port}/api/profile`, {
                headers: { 'X-User-ID': 'sneaky_user_123' }
            });
            
            const data = await response.json();
            
            if (response.ok) {
                console.log(`Req ${i} | SUCCESS | Handled by: ${data.server}`);
            } else {
                console.log(`Req ${i} | REJECTED | Caught by:  Server on port ${port}`);
            }
            
            await sleep(10);
        } catch (error) {
            console.error(`ERROR: Are the docker containers running?`);
        }
    }
}

runTest();
