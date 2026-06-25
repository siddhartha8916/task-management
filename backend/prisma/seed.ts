import { PrismaClient, TaskStatus } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env['DATABASE_URL'] ?? '' });
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  console.info('🌱 Seeding database...');

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@taskapp.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@taskapp.com',
      // bcrypt hash of "Demo@1234" (rounds=12)
      passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCkGBvVBxBfkzNJeTbpJDQq',
    },
  });

  console.info(`✅ Created user: ${user.email}`);

  // Create sample tasks
  const taskData = [
    {
      title: 'Set up project repository',
      description: 'Initialize Git, add .gitignore, and push initial commit.',
      status: TaskStatus.COMPLETED,
    },
    {
      title: 'Design database schema',
      description: 'Define user and task models with proper relationships and indexes.',
      status: TaskStatus.COMPLETED,
    },
    {
      title: 'Implement authentication API',
      description: 'Register and login endpoints with JWT and bcrypt.',
      status: TaskStatus.IN_PROGRESS,
    },
    {
      title: 'Build task CRUD endpoints',
      description: 'Create, read, update, and delete tasks with proper authorization.',
      status: TaskStatus.PENDING,
    },
    {
      title: 'Develop frontend UI',
      description: 'Build the React + Vite frontend with TailwindCSS.',
      status: TaskStatus.PENDING,
    },
    {
      title: 'Write integration tests',
      description: 'Cover all API endpoints with Supertest integration tests.',
      status: TaskStatus.PENDING,
    },
  ];

  for (const task of taskData) {
    await prisma.task.create({
      data: {
        ...task,
        userId: user.id,
      },
    });
  }

  console.info(`✅ Created ${taskData.length} sample tasks`);
  console.info('🎉 Seeding complete!');
}

main()
  .catch((error: unknown) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
