import { Sequelize } from 'sequelize-typescript';
import * as bcrypt from 'bcrypt';

export async function setupTestDatabase(sequelize: Sequelize) {
  // Sync database (drop and recreate tables)
  await sequelize.sync({ force: true });

  // Create test tenant
  const tenant = await sequelize.models.Tenant.create({
    name: 'Test Tenant',
    active: true,
  }) as any;

  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  await sequelize.models.User.create({
    email: 'test@example.com',
    password: hashedPassword,
    tenantId: tenant.id,
    firstName: 'Test',
    lastName: 'User',
    active: true,
    margin: 25,
  });

  console.log('Test database setup complete');
}

export async function teardownTestDatabase(sequelize: Sequelize) {
  await sequelize.drop();
  console.log('Test database teardown complete');
}

beforeAll(() => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  console.log('Starting E2E tests...');
});

afterAll(() => {
  console.log('E2E tests completed');
});
