import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import * as path from 'path';
import * as fs from 'fs';
import { AppModule } from '../src/app/app.module';

describe('PurchaseOrder Creation (e2e)', () => {
  let app: INestApplication;
  let sequelize: Sequelize;
  let authToken: string;
  let testUser: any;
  let testTenantId: number;
  let testCurrencyId: number;
  let testClientOfficeId: number;
  let testJobId: number;
  let testFilePath: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    sequelize = moduleFixture.get<Sequelize>(Sequelize);
    
    if (!sequelize) {
      throw new Error('Sequelize instance not found');
    }

    try {
      await sequelize.authenticate();
      console.log('Database connection established successfully.');
    } catch (error) {
      console.error('Unable to connect to the database:', error);
      throw error;
    }

    // Setup: Login and get auth token
    try {
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      if (loginResponse.status !== 200) {
        console.error('Login failed:', loginResponse.body);
        throw new Error('Login failed - please ensure test user exists');
      }

      authToken = loginResponse.body.token;
      testUser = loginResponse.body.user;
      testTenantId = testUser.tenantId;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }

    // Create test file
    testFilePath = path.join(__dirname, 'test-attachment.pdf');
    fs.writeFileSync(testFilePath, 'dummy pdf content');
  });

  afterAll(async () => {
    // Cleanup test file
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }

    // Clean up uploaded files
    const uploadsDir = path.join(__dirname, '../uploads');
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      files.forEach(file => {
        try {
          fs.unlinkSync(path.join(uploadsDir, file));
        } catch (err) {
          console.error(`Failed to delete file ${file}:`, err);
        }
      });
    }

    if (sequelize) {
      await sequelize.close();
    }

    if (app) {
      await app.close();
    }
  });

  beforeEach(async () => {
    await setupTestData();
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  async function setupTestData() {
    if (!sequelize) {
      throw new Error('Sequelize is not initialized');
    }

    const transaction = await sequelize.transaction();
    
    try {
      // Create currency
      const currency = await sequelize.models.Currency.create({
        ISOCode: 'USD',
        exchangeRate: 1.0,
        active: true,
      }, { transaction }) as any;
      testCurrencyId = currency.id;

      // Create client office
      const clientOffice = await sequelize.models.ClientOffice.create({
        tenantId: testTenantId,
        name: 'Test Office',
      }, { transaction }) as any;
      testClientOfficeId = clientOffice.id;

      // Create project
      const project = await sequelize.models.Project.create({
        tenantId: testTenantId,
        name: 'Test Project',
        createdById: testUser.userId,
      }, { transaction }) as any;

      // Update user with margin
      await sequelize.models.User.update(
        { margin: 25 },
        { where: { id: testUser.userId }, transaction }
      );

      // Create job with custom price
      const job = await sequelize.models.Job.create({
        tenantId: testTenantId,
        projectId: project.id,
        status: 'InProgress',
        customTotalPrice: {
          price: 15000,
          currencyId: testCurrencyId,
        },
      }, { transaction }) as any;
      testJobId = job.id;

      // Create vendor with price list
      const vendor = await sequelize.models.Vendor.create({
        tenantId: testTenantId,
        name: 'Test Vendor',
      }, { transaction }) as any;

      const priceList = await sequelize.models.PriceList.create({
        vendorId: vendor.id,
        currencyId: testCurrencyId,
        active: true,
      }, { transaction }) as any;

      // Create task with vendor cost
      await sequelize.models.Task.create({
        jobId: testJobId,
        vendorId: vendor.id,
        vendorCost: 5000,
      }, { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async function cleanupTestData() {
    if (!sequelize || !sequelize.models) {
      console.warn('Sequelize not available for cleanup');
      return;
    }

    try {
      await sequelize.models.PurchaseOrderJob.destroy({ where: {}, force: true });
      await sequelize.models.PurchaseOrder.destroy({ where: {}, force: true });
      await sequelize.models.Task.destroy({ where: {}, force: true });
      await sequelize.models.Job.destroy({ where: {}, force: true });
      await sequelize.models.Project.destroy({ where: {}, force: true });
      await sequelize.models.PriceList.destroy({ where: {}, force: true });
      await sequelize.models.Vendor.destroy({ where: {}, force: true });
      await sequelize.models.ClientOffice.destroy({ where: {}, force: true });
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  describe('POST /purchase-orders', () => {
    it('should create a purchase order successfully with valid data', async () => {
      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-TEST-001')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(201);

      expect(response.body).toMatchObject({
        code: 'PO-TEST-001',
        clientOfficeId: testClientOfficeId,
        currencyId: testCurrencyId,
        totalPrice: 12000,
        tenantId: testTenantId,
        createdById: testUser.userId,
      });

      expect(response.body.attachmentUrl).toContain('/uploads/');
      expect(response.body.id).toBeDefined();

      const poJob = await sequelize.models.PurchaseOrderJob.findOne({
        where: { purchaseOrderId: response.body.id },
      }) as any;
      expect(poJob).toBeDefined();
      expect(poJob.jobId).toBe(testJobId);
      expect(poJob.jobPrice).toBe(10000);

      const job = await sequelize.models.Job.findByPk(testJobId) as any;
      expect(job.purchaseOrderStatus).toBeDefined();
    });

    it('should fail when file is not provided', async () => {
      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-TEST-002')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .expect(400);

      expect(response.body.message).toBe('File is required');
    });

    it('should fail when code already exists', async () => {
      await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-DUPLICATE')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(201);

      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-DUPLICATE')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      expect(response.body.message).toBe('This code already exists.');
    });

    it('should fail when PO total price is less than vendor cost', async () => {
      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-LOW-PRICE')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '3000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      expect(response.body.message).toContain(
        'must be greater than the total vendor cost'
      );
    });

    it('should fail when job price is less than vendor cost', async () => {
      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-LOW-JOB-PRICE')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '3000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      expect(response.body.message).toContain(
        'must be greater than total vendor cost'
      );
    });

    it('should fail when vendor cost is not calculated', async () => {
      await sequelize.models.Task.create({
        jobId: testJobId,
        vendorCost: null,
      });

      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-NO-VENDOR-COST')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      expect(response.body.message).toContain('Vendor cost for task ID');
      expect(response.body.message).toContain('is not calculated yet');
    });

    it('should fail when job does not exist', async () => {
      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-INVALID-JOB')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '12000')
        .field('jobId', '99999')
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      expect(response.body.message).toContain('Job with ID 99999 not found');
    });

    it('should rollback transaction on failure', async () => {
      const initialPoCount = await sequelize.models.PurchaseOrder.count();

      await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-ROLLBACK-TEST')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '3000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '10000')
        .attach('attachmentUrl', testFilePath)
        .expect(400);

      const finalPoCount = await sequelize.models.PurchaseOrder.count();
      expect(finalPoCount).toBe(initialPoCount);
    });

    it('should update job PO status to Confirmed when profit margin is sufficient', async () => {
      await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-CONFIRMED-STATUS')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', testCurrencyId.toString())
        .field('totalPrice', '16000')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '15000')
        .attach('attachmentUrl', testFilePath)
        .expect(201);

      const job = await sequelize.models.Job.findByPk(testJobId) as any;
      expect(job.purchaseOrderStatus).toBe('Confirmed');
    });

    it('should handle currency conversion correctly', async () => {
      const eurCurrency = await sequelize.models.Currency.create({
        ISOCode: 'EUR',
        exchangeRate: 0.85,
        active: true,
      }) as any;

      const response = await request(app.getHttpServer())
        .post('/purchase-orders')
        .set('Authorization', `Bearer ${authToken}`)
        .field('code', 'PO-EUR')
        .field('clientOfficeId', testClientOfficeId.toString())
        .field('currencyId', eurCurrency.id.toString())
        .field('totalPrice', '10200')
        .field('jobId', testJobId.toString())
        .field('jobPrice', '8500')
        .attach('attachmentUrl', testFilePath)
        .expect(201);

      expect(response.body.currencyId).toBe(eurCurrency.id);
    });
  });
});