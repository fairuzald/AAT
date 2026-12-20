import bcrypt from 'bcryptjs';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { users } from '../schema';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://REDACTED@localhost:5433/auth_db';

async function seed() {
  console.log('Starting database seeding...');

  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);

  try {
    const adminPassword = await bcrypt.hash('Admin123!', 12);
    const officerPassword = await bcrypt.hash('Officer123!', 12);
    const citizenPassword = await bcrypt.hash('Citizen123!', 12);

    console.log('Creating admin user...');
    await db
      .insert(users)
      .values({
        email: 'admin@laporku.id',
        passwordHash: adminPassword,
        fullName: 'Administrator',
        phone: '+6281234567890',
        role: 'admin',
        isVerified: true,
        isActive: true,
      })
      .onConflictDoNothing();

    console.log('Creating officer user...');
    await db
      .insert(users)
      .values({
        email: 'officer@laporku.id',
        passwordHash: officerPassword,
        fullName: 'Officer User',
        phone: '+6281234567891',
        role: 'officer',
        isVerified: true,
        isActive: true,
      })
      .onConflictDoNothing();

    console.log('Creating citizen user...');
    await db
      .insert(users)
      .values({
        email: 'citizen@laporku.id',
        passwordHash: citizenPassword,
        fullName: 'Citizen User',
        phone: '+6281234567892',
        role: 'citizen',
        isVerified: true,
        isActive: true,
      })
      .onConflictDoNothing();

    console.log('Seeding completed successfully!');
    console.log('');
    console.log('Test accounts:');
    console.log('  Admin:   admin@laporku.id / Admin123!');
    console.log('  Officer: officer@laporku.id / Officer123!');
    console.log('  Citizen: citizen@laporku.id / Citizen123!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
