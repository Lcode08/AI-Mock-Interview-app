#!/usr/bin/env node

/**
 * Environment validation script for production deployment
 */

const requiredEnvVars = [
    'MONGO_URI',
    'JWT_SECRET',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'S3_BUCKET_NAME'
];

const optionalEnvVars = [
    'RAZORPAY_KEY_ID',
    'RAZORPAY_SECRET',
    'GOOGLE_CLIENT_ID',
    'PORT',
    'NODE_ENV'
];

console.log('🔍 Checking environment variables...\n');

let missingRequired = [];
let missingOptional = [];

// Check required variables
requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
        missingRequired.push(varName);
    } else {
        console.log(`✅ ${varName}: Set`);
    }
});

// Check optional variables
optionalEnvVars.forEach(varName => {
    if (!process.env[varName]) {
        missingOptional.push(varName);
    } else {
        console.log(`✅ ${varName}: Set`);
    }
});

console.log('\n' + '='.repeat(50));

if (missingRequired.length > 0) {
    console.log('\n❌ Missing REQUIRED environment variables:');
    missingRequired.forEach(varName => {
        console.log(`   - ${varName}`);
    });
    console.log('\n🚨 Application will not start without these variables!');
    process.exit(1);
}

if (missingOptional.length > 0) {
    console.log('\n⚠️  Missing OPTIONAL environment variables:');
    missingOptional.forEach(varName => {
        console.log(`   - ${varName}`);
    });
    console.log('\n💡 These features may not work properly without these variables.');
}

console.log('\n✅ Environment validation passed!');
console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`🚀 Ready to start server on port ${process.env.PORT || 5000}`);