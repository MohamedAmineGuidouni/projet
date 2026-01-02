const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
    try {
        console.log('Attempting to connect to:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log('✅ Success: Connected to MongoDB!');
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error: Could not connect to MongoDB.');
        console.error('Details:', error.message);
        process.exit(1);
    }
};

testConnection();
