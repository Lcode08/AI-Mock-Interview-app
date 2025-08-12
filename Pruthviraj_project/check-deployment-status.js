#!/usr/bin/env node

/**
 * Comprehensive deployment status checker
 * Checks GitHub Actions, frontend, backend, and provides detailed diagnostics
 */

const https = require('https');
const http = require('http');

// Configuration
const CONFIG = {
    frontend: 'https://learncomplexity.com',
    backend: 'https://api.learncomplexity.com',
    github: {
        owner: 'Lcode08', // Replace with your GitHub username
        repo: 'your-repo-name', // Replace with your repository name
        token: process.env.GITHUB_TOKEN // Optional: for private repos
    }
};

function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        
        const req = client.request(url, {
            method: options.method || 'GET',
            headers: {
                'User-Agent': 'Deployment-Checker/1.0',
                'Accept': 'application/json',
                ...options.headers
            },
            timeout: 10000
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = data ? JSON.parse(data) : {};
                    resolve({ 
                        status: res.statusCode, 
                        data: parsed,
                        headers: res.headers 
                    });
                } catch (e) {
                    resolve({ 
                        status: res.statusCode, 
                        data: data,
                        headers: res.headers 
                    });
                }
            });
        });

        req.on('error', (error) => {
            reject(new Error(`Request failed: ${error.message}`));
        });
        
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });
        
        if (options.body) {
            req.write(JSON.stringify(options.body));
        }
        
        req.end();
    });
}

async function checkGitHubActions() {
    console.log('🔍 Checking GitHub Actions status...');
    
    try {
        const url = `https://api.github.com/repos/${CONFIG.github.owner}/${CONFIG.github.repo}/actions/runs?per_page=5`;
        const headers = CONFIG.github.token ? 
            { 'Authorization': `token ${CONFIG.github.token}` } : {};
        
        const result = await makeRequest(url, { headers });
        
        if (result.status === 200 && result.data.workflow_runs) {
            const runs = result.data.workflow_runs;
            
            console.log(`✅ Found ${runs.length} recent workflow runs:`);
            
            runs.forEach((run, index) => {
                const status = run.status === 'completed' ? 
                    (run.conclusion === 'success' ? '✅' : '❌') : '🔄';
                
                console.log(`   ${index + 1}. ${status} ${run.name}`);
                console.log(`      Status: ${run.status} | Conclusion: ${run.conclusion || 'N/A'}`);
                console.log(`      Branch: ${run.head_branch} | Commit: ${run.head_sha.substring(0, 7)}`);
                console.log(`      Started: ${new Date(run.created_at).toLocaleString()}`);
                console.log(`      URL: ${run.html_url}`);
                console.log('');
            });
            
            return runs[0]; // Return latest run
        } else if (result.status === 404) {
            console.log('❌ Repository not found or no access');
            console.log('💡 Make sure the repository name is correct in CONFIG');
            return null;
        } else {
            console.log(`❌ GitHub API error: ${result.status}`);
            return null;
        }
    } catch (error) {
        console.log(`❌ GitHub Actions check failed: ${error.message}`);
        console.log('💡 This might be due to:');
        console.log('   - Incorrect repository name');
        console.log('   - Private repository without token');
        console.log('   - Network issues');
        return null;
    }
}

async function checkFrontend() {
    console.log('🎨 Checking Frontend status...');
    
    try {
        const result = await makeRequest(CONFIG.frontend);
        
        if (result.status === 200) {
            console.log('✅ Frontend is accessible');
            
            // Check if it's actually the Angular app
            if (typeof result.data === 'string' && result.data.includes('ng-version')) {
                console.log('✅ Angular application detected');
            } else {
                console.log('⚠️ Response received but might not be the Angular app');
            }
            
            return true;
        } else {
            console.log(`❌ Frontend returned status: ${result.status}`);
            return false;
        }
    } catch (error) {
        console.log(`❌ Frontend check failed: ${error.message}`);
        return false;
    }
}

async function checkBackend() {
    console.log('🔧 Checking Backend status...');
    
    try {
        // Check health endpoint
        const healthResult = await makeRequest(`${CONFIG.backend}/test`);
        
        if (healthResult.status === 200) {
            console.log('✅ Backend health check passed');
            
            // Check auth endpoints
            const authResult = await makeRequest(`${CONFIG.backend}/api/auth/google-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: {}
            });
            
            if (authResult.status === 400) {
                console.log('✅ Auth endpoints are responding correctly');
            } else {
                console.log(`⚠️ Auth endpoint returned unexpected status: ${authResult.status}`);
            }
            
            return true;
        } else {
            console.log(`❌ Backend health check failed: ${healthResult.status}`);
            return false;
        }
    } catch (error) {
        console.log(`❌ Backend check failed: ${error.message}`);
        return false;
    }
}

async function checkEnvironmentConfiguration() {
    console.log('⚙️ Checking Environment Configuration...');
    
    try {
        // Try to detect which environment the frontend is using
        const result = await makeRequest(`${CONFIG.frontend}/main.js`);
        
        if (result.status === 200 && typeof result.data === 'string') {
            if (result.data.includes('localhost:5000')) {
                console.log('❌ Frontend is using localhost API URL (development environment)');
                console.log('💡 This means the production build is not using environment.prod.ts');
                return false;
            } else if (result.data.includes('api.learncomplexity.com')) {
                console.log('✅ Frontend is using production API URL');
                return true;
            } else {
                console.log('⚠️ Could not determine API URL from frontend bundle');
                return null;
            }
        } else {
            console.log('⚠️ Could not fetch frontend bundle for analysis');
            return null;
        }
    } catch (error) {
        console.log(`⚠️ Environment check failed: ${error.message}`);
        return null;
    }
}

async function provideTroubleshootingSteps(frontendOk, backendOk, envConfigOk, latestRun) {
    console.log('\n' + '='.repeat(60));
    console.log('🔧 TROUBLESHOOTING GUIDE');
    console.log('='.repeat(60));
    
    if (!latestRun) {
        console.log('\n❌ GITHUB ACTIONS ISSUES:');
        console.log('1. Check if you have pushed your code to GitHub');
        console.log('2. Verify the repository name in the CONFIG above');
        console.log('3. Make sure .github/workflows/deploy.yml exists');
        console.log('4. Check GitHub repository settings > Actions');
        console.log('\n📝 Commands to fix:');
        console.log('   git add .');
        console.log('   git commit -m "Initial deployment setup"');
        console.log('   git push origin main');
    } else if (latestRun.status !== 'completed' || latestRun.conclusion !== 'success') {
        console.log('\n❌ DEPLOYMENT FAILED:');
        console.log(`   Latest run: ${latestRun.status} (${latestRun.conclusion})`);
        console.log(`   Check logs: ${latestRun.html_url}`);
        console.log('\n🔍 Common issues:');
        console.log('   - Missing GitHub Secrets');
        console.log('   - AWS credentials invalid');
        console.log('   - SSH connection failed');
        console.log('   - Docker build errors');
    }
    
    if (envConfigOk === false) {
        console.log('\n❌ ENVIRONMENT CONFIGURATION ISSUE:');
        console.log('   Frontend is using localhost instead of production API');
        console.log('\n📝 Fix:');
        console.log('   1. Ensure angular.json has fileReplacements for production');
        console.log('   2. Verify environment.prod.ts has correct apiUrl');
        console.log('   3. Build with: npm run build -- --configuration=production');
        console.log('   4. Redeploy the application');
    }
    
    if (!frontendOk) {
        console.log('\n❌ FRONTEND ISSUES:');
        console.log('   - Check S3 bucket deployment');
        console.log('   - Verify CloudFront distribution');
        console.log('   - Check DNS settings');
    }
    
    if (!backendOk) {
        console.log('\n❌ BACKEND ISSUES:');
        console.log('   - Check EC2 instance status');
        console.log('   - Verify Docker containers are running');
        console.log('   - Check environment variables');
        console.log('   - Review server logs');
    }
    
    console.log('\n🚀 QUICK FIXES:');
    console.log('1. Redeploy: git push origin main');
    console.log('2. Check logs: GitHub Actions > Latest workflow run');
    console.log('3. Test locally: npm run build -- --configuration=production');
    console.log('4. Verify secrets: GitHub repo > Settings > Secrets');
}

async function main() {
    console.log('🚀 DEPLOYMENT STATUS CHECKER');
    console.log('='.repeat(60));
    console.log(`Frontend: ${CONFIG.frontend}`);
    console.log(`Backend: ${CONFIG.backend}`);
    console.log(`Repository: ${CONFIG.github.owner}/${CONFIG.github.repo}`);
    console.log('='.repeat(60));
    console.log('');
    
    // Run all checks
    const latestRun = await checkGitHubActions();
    console.log('');
    
    const frontendOk = await checkFrontend();
    console.log('');
    
    const backendOk = await checkBackend();
    console.log('');
    
    const envConfigOk = await checkEnvironmentConfiguration();
    console.log('');
    
    // Summary
    console.log('📊 SUMMARY:');
    console.log(`   GitHub Actions: ${latestRun ? (latestRun.conclusion === 'success' ? '✅' : '❌') : '❓'}`);
    console.log(`   Frontend: ${frontendOk ? '✅' : '❌'}`);
    console.log(`   Backend: ${backendOk ? '✅' : '❌'}`);
    console.log(`   Environment Config: ${envConfigOk === true ? '✅' : envConfigOk === false ? '❌' : '❓'}`);
    
    // Provide troubleshooting
    await provideTroubleshootingSteps(frontendOk, backendOk, envConfigOk, latestRun);
    
    console.log('\n' + '='.repeat(60));
    
    const allGood = frontendOk && backendOk && envConfigOk && 
                   latestRun && latestRun.conclusion === 'success';
    
    if (allGood) {
        console.log('🎉 ALL SYSTEMS OPERATIONAL!');
        process.exit(0);
    } else {
        console.log('🚨 ISSUES DETECTED - See troubleshooting guide above');
        process.exit(1);
    }
}

// Update CONFIG with command line arguments
if (process.argv.includes('--repo')) {
    const repoIndex = process.argv.indexOf('--repo');
    if (process.argv[repoIndex + 1]) {
        const [owner, repo] = process.argv[repoIndex + 1].split('/');
        CONFIG.github.owner = owner;
        CONFIG.github.repo = repo;
    }
}

main().catch(console.error);