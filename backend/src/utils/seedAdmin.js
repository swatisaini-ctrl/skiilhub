import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';

const seedAdmin = async () => {
  const mongoURI =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/skillhub';

  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongoURI);

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(`ℹ️ Admin account already exists: ${existingAdmin.email}`);
      process.exit(0);
    }

    const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@sdiet.ac.in';
    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'AdminPassword@123';
    const adminName = 'SDIET System Administrator';

    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });

    console.log('==============================================');
    console.log('✅ Initial Admin Account Created Successfully!');
    console.log('==============================================');
    console.log(`Email:    ${admin.email}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`Role:     ${admin.role}`);
    console.log('⚠️ Please change this password upon your first login.');
    console.log('==============================================');

    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to seed admin account:', error.message);
    process.exit(1);
  }
};

seedAdmin();
