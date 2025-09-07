'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      // Helper function to check if table exists
      const tableExists = async (tableName) => {
        try {
          await queryInterface.sequelize.query(
            `SELECT 1 FROM ${tableName} LIMIT 1`,
            { type: Sequelize.QueryTypes.SELECT, transaction },
          );
          return true;
        } catch (error) {
          return false;
        }
      };

      // Check if fields table exists
      if (await tableExists('fields')) {
        const now = new Date();

        const fields = [
          {
            id: 1,
            uuid: '650e8400-e29b-41d4-a716-446655440001',
            vendorId: 1,
            yearOfExperience: 8,
            specializationId: 1, // Legal
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '500000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 2,
            uuid: '650e8400-e29b-41d4-a716-446655440002',
            vendorId: 2,
            yearOfExperience: 12,
            specializationId: 2, // Medical
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '750000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 3,
            uuid: '650e8400-e29b-41d4-a716-446655440003',
            vendorId: 3,
            yearOfExperience: 15,
            specializationId: 1, // Legal
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '1000000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 4,
            uuid: '650e8400-e29b-41d4-a716-446655440004',
            vendorId: 4,
            yearOfExperience: 7,
            specializationId: 3, // Technical
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '400000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 5,
            uuid: '650e8400-e29b-41d4-a716-446655440005',
            vendorId: 5,
            yearOfExperience: 6,
            specializationId: 4, // Business
            accountId: 1,
            experienceLevel: 'Intermediate',
            wordCount: '300000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 6,
            uuid: '650e8400-e29b-41d4-a716-446655440006',
            vendorId: 6,
            yearOfExperience: 18,
            specializationId: 5, // Literary
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '600000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 7,
            uuid: '650e8400-e29b-41d4-a716-446655440007',
            vendorId: 7,
            yearOfExperience: 10,
            specializationId: 3, // Technical
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '800000+',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 8,
            uuid: '650e8400-e29b-41d4-a716-446655440008',
            vendorId: 8,
            yearOfExperience: 9,
            specializationId: 6, // Financial
            accountId: 1,
            experienceLevel: 'Experienced',
            wordCount: '450000+',
            createdAt: now,
            updatedAt: now,
          },
        ];

        await queryInterface.bulkInsert('fields', fields, {
          transaction,
        });
      }

      await transaction.commit();
      console.log('✅ Vendor fields data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor fields data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('fields', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor fields data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor fields data:', error);
      throw error;
    }
  },
};
