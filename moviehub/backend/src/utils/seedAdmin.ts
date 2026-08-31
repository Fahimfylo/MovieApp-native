import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { connectDB } from '../config/db';
import { env } from '../config/env';

async function seedAdmin(): Promise<void> {
  await connectDB();

  if (!env.ADMIN_SEED_EMAIL) {
    console.error('ADMIN_SEED_EMAIL not set in environment');
    process.exit(1);
  }

  const existing = await User.findOne({ email: env.ADMIN_SEED_EMAIL });
  if (existing) {
    if (existing.role !== 'admin') {
      await User.findByIdAndUpdate(existing._id, { role: 'admin' });
      console.log(`✅ User ${env.ADMIN_SEED_EMAIL} promoted to admin`);
    } else {
      console.log(`ℹ️  User ${env.ADMIN_SEED_EMAIL} is already an admin`);
    }
  } else {
    const passwordHash = await bcrypt.hash('Admin123!', 12);
    await User.create({
      name: 'Admin',
      email: env.ADMIN_SEED_EMAIL,
      passwordHash,
      role: 'admin',
      emailVerified: true,
    });
    console.log(`✅ Admin user created: ${env.ADMIN_SEED_EMAIL} / Admin123!`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
