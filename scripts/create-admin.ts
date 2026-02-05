#!/usr/bin/env node

/**
 * Script to create the first admin user
 * Usage: npx ts-node scripts/create-admin.ts <email> <password> <name>
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(process.cwd(), '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricket_auction';
const SALT_ROUNDS = 12;

async function createAdmin(): Promise<void> {
  const args = process.argv.slice(2);
  
  if (args.length < 3) {
    console.error('Usage: npx ts-node scripts/create-admin.ts <email> <password> <name>');
    process.exit(1);
  }

  const [email, password, ...nameParts] = args;
  const fullName = nameParts.join(' ');

  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if user already exists
    const existingUser = await mongoose.connection.db.collection('users').findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      console.error(`User with email ${email} already exists`);
      process.exit(1);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create admin user
    const result = await mongoose.connection.db.collection('users').insertOne({
      email: email.toLowerCase(),
      passwordHash,
      role: 'ADMIN',
      fullName,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log(`✅ Admin user created successfully!`);
    console.log(`   ID: ${result.insertedId}`);
    console.log(`   Email: ${email}`);
    console.log(`   Name: ${fullName}`);
    console.log(`   Role: ADMIN`);

  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
