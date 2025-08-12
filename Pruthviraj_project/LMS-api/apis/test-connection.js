require('dotenv').config();
const connectDB = require('./apis/config/db');

async function testConnection() {
    try {
        await connectDB();
        console.log('Test connection successful!');
        
        // Print connection details (sanitized)
        const uri = process.env.MONGO_URI || '';
        const maskedUri = uri.replace(/:([^@]+)@/, ':****@');
        console.log('Using connection string:', maskedUri);
        
    } catch (error) {
        console.error('Test connection failed:', error);
    } finally {
        setTimeout(() => process.exit(), 1000);
    }
}

testConnection();