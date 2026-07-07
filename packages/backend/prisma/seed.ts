import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Seed roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Administrator with full access',
      permissions: JSON.stringify([
        'users:read',
        'users:write',
        'users:delete',
        'content:moderate',
        'system:manage',
      ]),
    },
  });

  const moderatorRole = await prisma.role.upsert({
    where: { name: 'MODERATOR' },
    update: {},
    create: {
      name: 'MODERATOR',
      description: 'Content moderator',
      permissions: JSON.stringify(['content:moderate', 'users:read']),
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Regular user',
      permissions: JSON.stringify(['profile:read', 'profile:write', 'content:create']),
    },
  });

  console.log('✅ Roles seeded successfully');
  console.log(`   - Admin Role: ${adminRole.id}`);
  console.log(`   - Moderator Role: ${moderatorRole.id}`);
  console.log(`   - User Role: ${userRole.id}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
