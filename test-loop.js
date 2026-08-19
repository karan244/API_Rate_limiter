// A simple script to fire 10 requests at our server rapidly.
// This completely avoids any Windows/PowerShell 'curl' issues!

async function runTest() {
    console.log("Starting 10 rapid requests...\n");
    
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (let i = 1; i <= 10; i++) {
        try {
            const response = await fetch('http://127.0.0.1:3000/api/data');
            const data = await response.json();
            
            if (response.ok) {
                console.log(`Request ${i} | SUCCESS:`, data);
            } else {
                console.log(`Request ${i} | REJECTED (${response.status}):`, data);
            }
            
            // Wait 10 milliseconds before the next request.
            // This prevents the Race Condition we will fix in Phase 9!
            await sleep(10);
        } catch (error) {
            console.error(`Request ${i} | ERROR: Is the server running?`);
        }
    }
}

runTest();
