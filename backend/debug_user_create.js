const mongoose = require('mongoose');
const User = require('./models/User'); // Adjust path if needed
require('dotenv').config();

const debugCreate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const userData = {
            username: 'debugValidationUser',
            email: 'debugValidation@test.com',
            password: 'password123',
            // role is omitted to test default
            specialty: 'pedagogique',
            grade: 'A'
        };

        console.log('Attempting to create user:', userData);

        const user = await User.create(userData);
        console.log('✅ User created successfully:', user);

    } catch (error) {
        console.error('❌ Creation Failed!');
        console.error('Error Name:', error.name);
        console.error('Error Message:', error.message);
        if (error.errors) {
            console.error('Validation Errors:', JSON.stringify(error.errors, null, 2));
        }
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

debugCreate();
