#!/usr/bin/env node

/**
 * Deployment health check script
 * Verifies that both frontend and backend are accessible
 */

const https = require('https');
const http = require('http');

const FRONTEND_URL = 'https://learncomplexity.com';
const BACKEND_URL = 'https://api.learncomplexity.com/test';

function checkUrl(url, name) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        
        const req = client.get(url, (res) => {
            if (res.statusCode === 200) {
                console.log(`✅ ${name}: OK (${res.statusCode})`);
                resolve(true);
            } else {
                console.log(`❌ ${name}: Failed (${res.statusCode})`);
                resolve(false);
            }
        });

        req.on('error', (err) => {
            console.log(`❌ ${name}: Error - ${err.message}`);
            resolve(false);
        });

        req.setTimeout(10000, () => {
            console.log(`❌ ${name}: Timeout`);
            req.destroy();
            resolve(false);
        });
    });
}

async function main() {
    console.log('🔍 Checking deployment status...\n');
    
    const frontendOk = await checkUrl(FRONTEND_URL, 'Frontend');
    const backendOk = await checkUrl(BACKEND_URL, 'Backend API');
    
    console.log('\n' + '='.repeat(40));
    
    if (frontendOk && backendOk) {
        console.log('🎉 Deployment is healthy!');
        console.log(`Frontend: ${FRONTEND_URL}`);
        console.log(`Backend: ${BACKEND_URL}`);
        process.exit(0);
    } else {
        console.log('🚨 Deployment has issues!');
        if (!frontendOk) console.log('- Frontend is not accessible');
        if (!backendOk) console.log('- Backend API is not responding');
        process.exit(1);
    }
}

main().catch(console.error);