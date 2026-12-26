/**
 * Creates the bootstrap SUPER_ADMINs. SEED_ADMIN_EMAIL may be a comma-separated
 * list. Safe to re-run — existing users are never overwritten.
 */
import * as argon2 from 'argon2';
import * as dotenv from 'dotenv';
import mongoose from 'mongoose';
import { UserSchema } from '../database/schemas';

dotenv.config();

async function main() {
  const emails = (process.env.SEED_ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME || 'Super Admin';

  if (!emails.length || !password) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env');
  }
  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters');
  }

  await mongoose.connect(process.env.MONGODB_URI!);
  const User = mongoose.model('User', UserSchema);

  for (const email of emails) {
    if (await User.exists({ email })) {
      console.log(`User ${email} already exists — nothing to do.`);
      continue;
    }
    await User.create({
      email,
      passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
      name,
      role: 'SUPER_ADMIN',
      isActive: true,
      mustChangePassword: true,
    });
    console.log(`Created SUPER_ADMIN ${email}`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
