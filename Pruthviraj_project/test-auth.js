#!/usr/bin/env node

/**
 * Authentication testing script
 * Tests various authentication endpoints and configurations
 */

const https = require('https');
const http = require('http');

const BASE_URL = process.env.API_URL || 'https://api.learncomplexity.com';

function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        
        const req = client.request(url, {
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ status: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', reject);
        
        if (options.body) {
            req.write(JSON.stringify(options.body));
        }
        
        req.end();
    });
}

async function testEndpoint(name, url, options = {}) {
    try {
        console.log(`🧪 Testing ${name}...`);
        const result = await makeRequest(url, options);
        
        if (options.expectedStatus && result.status === options.expectedStatus) {
            console.log(`✅ ${name}: OK (${result.status})`);
            return true;
        } else if (!options.expectedStatus && result.status >= 200 && result.status < 300) {
            console.log(`✅ ${name}: OK (${result.status})`);
            return true;
        } else {
            console.log(`❌ ${name}: Failed (${result.status})`);
            if (result.data) {
                console.log(`   Response: ${JSON.stringify(result.data).substring(0, 100)}...`);
            }
            return false;
        }
    } catch (error) {
        console.log(`❌ ${name}: Error - ${error.message}`);
        return false;
    }
}

async function main() {
    console.log('🔐 Testing Authentication System\n');
    console.log(`Base URL: ${BASE_URL}\n`);
    
    const tests = [
        {
            name: 'Backend Health',
            url: `${BASE_URL}/test`
        },
        {
            name: 'Google Login Endpoint (no credential)',
            url: `${BASE_URL}/api/auth/google-login`,
            options: {
                method: 'POST',
                body: {},
                expectedStatus: 400
            }
        },
        {
            name: 'Regular Login Endpoint (no data)',
            url: `${BASE_URL}/api/auth/login`,
            options: {
                method: 'POST',
                body: {},
                expectedStatus: 400
            }
        },
        {
            name: 'Register Endpoint (no data)',
            url: `${BASE_URL}/api/auth/register`,
            options: {
                method: 'POST',
                body: {},
                expectedStatus: 400
            }
        },
        {
            name: 'Token Validation (no token)',
            url: `${BASE_URL}/api/auth/validate-token`,
            options: {
                expectedStatus: 401
            }
        }
    ];
    
    let passed = 0;
    let total = tests.length;
    
    for (const test of tests) {
        const success = await testEndpoint(test.name, test.url, test.options);
        if (success) passed++;
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }
    
    console.log('\n' + '='.repeat(50));
    console.log(`📊 Test Results: ${passed}/${total} passed`);
    
    if (passed === total) {
        console.log('🎉 All authentication endpoints are working correctly!');
        process.exit(0);
    } else {
        console.log('🚨 Some authentication tests failed. Check the logs above.');
        process.exit(1);
    }
}

// Handle command line arguments
if (process.argv.includes('--local')) {
    process.env.API_URL = 'http://localhost:5000';
}

main().catch(console.error);