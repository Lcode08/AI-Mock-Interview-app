#!/usr/bin/env node

/**
 * Quick fix script for production build issues
 * Ensures Angular uses production environment correctly
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing production build configuration...\n');

// Check if we're in the right directory
const frontendDir = path.join(__dirname, 'LMS-Frontend');
if (!fs.existsSync(frontendDir)) {
    console.log('❌ Error: LMS-Frontend directory not found');
    console.log('Please run this script from the project root directory');
    process.exit(1);
}

// Check environment files
const envProdPath = path.join(frontendDir, 'src', 'environments', 'environment.prod.ts');
const envDevPath = path.join(frontendDir, 'src', 'environments', 'environment.ts');

console.log('📁 Checking environment files...');

if (!fs.existsSync(envProdPath)) {
    console.log('❌ environment.prod.ts not found');
    process.exit(1);
}

if (!fs.existsSync(envDevPath)) {
    console.log('❌ environment.ts not found');
    process.exit(1);
}

// Read environment files
const envProd = fs.readFileSync(envProdPath, 'utf8');
const envDev = fs.readFileSync(envDevPath, 'utf8');

console.log('✅ Environment files found');

// Check if production environment has correct API URL
if (envProd.includes('localhost')) {
    console.log('❌ Production environment still contains localhost!');
    
    // Fix production environment
    const fixedEnvProd = `export const environment = {
  production: true,
  apiUrl: 'https://api.learncomplexity.com/',
  googleClientId: '359637331140-n3aiidmmm43k00t4ug26chr3ons9nbbb.apps.googleusercontent.com'
};`;
    
    fs.writeFileSync(envProdPath, fixedEnvProd);
    console.log('✅ Fixed production environment file');
} else if (envProd.includes('api.learncomplexity.com')) {
    console.log('✅ Production environment has correct API URL');
} else {
    console.log('⚠️ Production environment API URL is unclear');
}

// Check development environment
if (envDev.includes('api.learncomplexity.com') && !envDev.includes('localhost')) {
    console.log('⚠️ Development environment is using production API URL');
    
    // Fix development environment
    const fixedEnvDev = `
export const environment = {
  production: false,
  apiUrl: "http://localhost:5000/",
  // apiUrl: 'https://api.learncomplexity.com/',
  googleClientId: '359637331140-n3aiidmmm43k00t4ug26chr3ons9nbbb.apps.googleusercontent.com'
};
`;
    
    fs.writeFileSync(envDevPath, fixedEnvDev);
    console.log('✅ Fixed development environment file');
} else {
    console.log('✅ Development environment looks correct');
}

// Check angular.json configuration
const angularJsonPath = path.join(frontendDir, 'angular.json');
if (fs.existsSync(angularJsonPath)) {
    const angularJson = JSON.parse(fs.readFileSync(angularJsonPath, 'utf8'));
    
    // Check if fileReplacements is configured
    const buildConfig = angularJson.projects?.Dreamlms?.architect?.build?.configurations?.production;
    
    if (buildConfig && buildConfig.fileReplacements) {
        console.log('✅ Angular.json has fileReplacements configured');
    } else {
        console.log('❌ Angular.json missing fileReplacements configuration');
        
        // Add fileReplacements
        if (buildConfig) {
            buildConfig.fileReplacements = [
                {
                    "replace": "src/environments/environment.ts",
                    "with": "src/environments/environment.prod.ts"
                }
            ];
            
            fs.writeFileSync(angularJsonPath, JSON.stringify(angularJson, null, 2));
            console.log('✅ Added fileReplacements to angular.json');
        }
    }
} else {
    console.log('❌ angular.json not found');
}

console.log('\n🧪 Testing production build...');

const { exec } = require('child_process');

// Change to frontend directory and build
process.chdir(frontendDir);

exec('npm run build -- --configuration=production', (error, stdout, stderr) => {
    if (error) {
        console.log('❌ Production build failed:');
        console.log(error.message);
        return;
    }
    
    if (stderr) {
        console.log('⚠️ Build warnings:');
        console.log(stderr);
    }
    
    console.log('✅ Production build completed successfully!');
    
    // Check if build output exists
    const distPath = path.join(process.cwd(), 'dist', 'dreamlms');
    if (fs.existsSync(distPath)) {
        console.log('✅ Build output found in dist/dreamlms');
        
        // Check if main.js contains localhost (it shouldn't in production)
        const files = fs.readdirSync(distPath);
        const mainJs = files.find(file => file.startsWith('main.') && file.endsWith('.js'));
        
        if (mainJs) {
            const mainJsContent = fs.readFileSync(path.join(distPath, mainJs), 'utf8');
            
            if (mainJsContent.includes('localhost:5000')) {
                console.log('❌ Production build still contains localhost!');
                console.log('💡 This indicates the environment replacement is not working');
            } else if (mainJsContent.includes('api.learncomplexity.com')) {
                console.log('✅ Production build is using correct API URL');
            } else {
                console.log('⚠️ Could not verify API URL in build output');
            }
        }
    } else {
        console.log('❌ Build output not found');
    }
    
    console.log('\n🎉 Production build fix completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Commit and push the changes:');
    console.log('   git add .');
    console.log('   git commit -m "Fix production environment configuration"');
    console.log('   git push origin main');
    console.log('');
    console.log('2. Monitor the deployment:');
    console.log('   node ../check-deployment-status.js');
    console.log('');
    console.log('3. Test the live site after deployment');
});