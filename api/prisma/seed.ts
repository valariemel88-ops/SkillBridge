
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { hash } from 'bcryptjs';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_NAME || 'SkillBridge Administrator';

  if (!connectionString || !email || !password) {
    throw new Error(
      'DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD must be configured.',
    );
  }

  if (password.length < 12) {
    throw new Error('Admin password must be at least 12 characters.');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new Error(
        'This email already exists. Choose a new email for the admin account.',
      );
    }

    const hashedPassword = await hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      },
    });

    console.log('Administrator account created successfully!');
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Admin seeding failed:', error);
  process.exit(1);
});
