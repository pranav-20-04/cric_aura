#!/usr/bin/env node

/**
 * Script to seed sample data for development/testing
 * Usage: npx ts-node scripts/seed-data.ts
 */

import mongoose, { Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(process.cwd(), '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricket_auction';
const SALT_ROUNDS = 12;

async function seedData(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;

    // Clear existing data (in development only)
    console.log('Clearing existing data...');
    await db.collection('users').deleteMany({});
    await db.collection('players').deleteMany({});
    await db.collection('teams').deleteMany({});
    
    // Create users
    console.log('Creating users...');
    const adminPasswordHash = await bcrypt.hash('admin123', SALT_ROUNDS);
    const dqPasswordHash = await bcrypt.hash('dq123456', SALT_ROUNDS);

    const adminResult = await db.collection('users').insertOne({
      email: 'admin@cricket.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      fullName: 'System Admin',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dqResult = await db.collection('users').insertOne({
      email: 'dq@cricket.com',
      passwordHash: dqPasswordHash,
      role: 'DQ',
      fullName: 'Data Quality Operator',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log(`  ✅ Created admin user: admin@cricket.com / admin123`);
    console.log(`  ✅ Created DQ user: dq@cricket.com / dq123456`);

    // Create sample players
    console.log('Creating sample players...');
    const players = [
      {
        fullName: 'Virat Kohli',
        dateOfBirth: new Date('1988-11-05'),
        playerType: 'BATTER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'MEDIUM',
        registeredAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      {
        fullName: 'Jasprit Bumrah',
        dateOfBirth: new Date('1993-12-06'),
        playerType: 'BOWLER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'PACE',
        registeredAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      {
        fullName: 'Hardik Pandya',
        dateOfBirth: new Date('1993-10-11'),
        playerType: 'ALL_ROUNDER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'MEDIUM',
        registeredAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      {
        fullName: 'Rishabh Pant',
        dateOfBirth: new Date('1997-10-04'),
        playerType: 'WICKET_KEEPER',
        battingStyle: 'LEFT_HAND',
        bowlingStyle: 'NONE',
        registeredAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      {
        fullName: 'Ravindra Jadeja',
        dateOfBirth: new Date('1988-12-06'),
        playerType: 'ALL_ROUNDER',
        battingStyle: 'LEFT_HAND',
        bowlingStyle: 'SPIN',
        registeredAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
    ];

    const playerResult = await db.collection('players').insertMany(players);
    console.log(`  ✅ Created ${playerResult.insertedCount} sample players`);

    // Create sample teams
    console.log('Creating sample teams...');
    const teams = [
      {
        name: 'Mumbai Indians',
        budgetTotal: 1000000,
        budgetRemaining: 1000000,
        ownerUserId: adminResult.insertedId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Chennai Super Kings',
        budgetTotal: 1000000,
        budgetRemaining: 1000000,
        ownerUserId: adminResult.insertedId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Royal Challengers',
        budgetTotal: 1000000,
        budgetRemaining: 1000000,
        ownerUserId: adminResult.insertedId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const teamResult = await db.collection('teams').insertMany(teams);
    console.log(`  ✅ Created ${teamResult.insertedCount} sample teams`);

    console.log('\n✅ Seed data created successfully!');
    console.log('\nYou can now login with:');
    console.log('  Admin: admin@cricket.com / admin123');
    console.log('  DQ: dq@cricket.com / dq123456');

  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
