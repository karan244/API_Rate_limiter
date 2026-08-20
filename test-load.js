/**
 * LOAD TESTING SCRIPT
 * Fires a large number of concurrent requests to test rate limit enforcement.
 */

// You can change this to 50, 100, or 500!
const CONCURRENT_REQUESTS = 100; 

// We are hitting the IP-based endpoint which has a Capacity of 10.
const TARGET_URL = 'http://127.0.0.1:3000/api/data'; 

async function runLoadTest() {
    console.log(`🚀 Firing ${CONCURRENT_REQUESTS} concurrent requests to ${TARGET_URL}...\n`);
    
    const start = Date.now();
    const requests = [];

    // Queue up all requests
    for (let i = 0; i < CONCURRENT_REQUESTS; i++) {
        // We only care about the status code for this test
        requests.push(
            fetch(TARGET_URL).then(res => res.status).catch(err => 'ERROR')
        );
    }

    // Fire them all at the exact same time
    const results = await Promise.all(requests);
    const end = Date.now();

    // Tally the results
    let successes = 0;
    let rejections = 0;
    let errors = 0;

    for (const status of results) {
        if (status === 200) successes++;
        else if (status === 429) rejections++;
        else errors++;
    }

    console.log(`--- Test Results ---`);
    console.log(`Total Requests Sent : ${CONCURRENT_REQUESTS}`);
    console.log(`Successful (200 OK): ${successes}`);
    console.log(`Rejected (HTTP 429): ${rejections}`);
    if (errors > 0) console.log(`Failed/Errors      : ${errors}`);
    console.log(`Total Time Taken    : ${end - start} ms\n`);
    
    // Our route has a capacity of 10. We expect exactly 10 successes.
    if (successes === 10) {
        console.log(`✅ ATOMICITY PROVEN: Rate limit was perfectly enforced!`);
    } else {
        console.log(`❌ SOMETHING WENT WRONG: Allowed ${successes} requests instead of 10.`);
    }
}

runLoadTest();
