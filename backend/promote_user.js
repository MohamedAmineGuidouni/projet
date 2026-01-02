const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config({ path: './.env' });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const promoteUser = async () => {
    await connectDB();

    const username = process.argv[2];
    const role = process.argv[3] || 'coordinator';

    const validRoles = ['superadmin', 'coordinator', 'auditor'];

    if (!username) {
        console.error('Please provide a username as an argument.');
        console.log('Usage: node promote_user.js <username> [role]');
        console.log('Valid roles:', validRoles.join(', '));
        process.exit(1);
    }

    if (!validRoles.includes(role)) {
        console.error(`Invalid role. Choose from: ${validRoles.join(', ')}`);
        process.exit(1);
    }

    try {
        const user = await User.findOne({ username });

        if (!user) {
            console.error('User not found.');
            process.exit(1);
        }

        user.role = role;
        await user.save();

        console.log(`Success! User "${user.username}" is now a ${role}.`);
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

promoteUser();
