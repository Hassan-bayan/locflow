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

      // Check if vendors table exists
      if (await tableExists('vendors')) {
        const now = new Date();

        // Enhanced vendor data with correct schema
        const vendors = [
          {
            id: 1,
            uuid: '550e8400-e29b-41d4-a716-446655440001',
            userId: null,
            name: 'Ahmed Hassan',
            countryId: 5, // Egypt
            position: 'Legal Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+20123456789',
            note: 'Professional legal translator with 8+ years of experience specializing in contract law and international agreements. Fluent in Arabic, English, and French.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 2,
            uuid: '550e8400-e29b-41d4-a716-446655440002',
            userId: null,
            name: 'Sarah Smith',
            countryId: 6, // UK
            position: 'Medical Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+441234567890',
            note: 'Medical translation specialist with PhD in Medical Sciences. Expert in pharmaceutical documentation and clinical trial translations.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 3,
            uuid: '550e8400-e29b-41d4-a716-446655440003',
            userId: null,
            name: 'Legal Translation Inc.',
            countryId: 5, // USA
            position: 'Translation Company',
            status: 'active',
            type: 'Company',
            contactNumber: '+1234567890',
            note: 'Full-service legal translation company serving Fortune 500 clients. Specializes in international law, patents, and regulatory compliance.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 4,
            uuid: '550e8400-e29b-41d4-a716-446655440004',
            userId: null,
            name: 'Maria Rodriguez',
            countryId: 6, // Spain
            position: 'Technical Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+34123456789',
            note: 'Technical translator with engineering background. Specializes in automotive, aerospace, and manufacturing documentation.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 5,
            uuid: '550e8400-e29b-41d4-a716-446655440005',
            userId: null,
            name: 'Yuki Tanaka',
            countryId: 5, // Japan
            position: 'Business Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+81123456789',
            note: 'Business translator specializing in Japanese-English corporate communications, financial reports, and international business negotiations.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 6,
            uuid: '550e8400-e29b-41d4-a716-446655440006',
            userId: null,
            name: 'Pierre Dubois',
            countryId: 6, // France
            position: 'Literary Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+33123456789',
            note: 'Literary translator with expertise in contemporary and classic literature. Published translator for major French publishing houses.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 7,
            uuid: '550e8400-e29b-41d4-a716-446655440007',
            userId: null,
            name: 'TechLingo Solutions',
            countryId: 5, // Germany
            position: 'Technical Translation Company',
            status: 'active',
            type: 'Company',
            contactNumber: '+49123456789',
            note: 'German technical translation company specializing in automotive, engineering, and software documentation. ISO 17100 certified.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 8,
            uuid: '550e8400-e29b-41d4-a716-446655440008',
            userId: null,
            name: 'Anna Kowalski',
            countryId: 6, // Poland
            position: 'Financial Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+48123456789',
            note: 'Financial translator with banking background. Specializes in financial statements, audit reports, and regulatory compliance documents.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
        ];

        await queryInterface.bulkInsert('vendors', vendors, { transaction });
      }

      await transaction.commit();
      console.log('✅ Core vendor data seeded successfully');
      console.log('📊 Seeded 8 vendors with diverse profiles');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('vendors', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor data:', error);
      throw error;
    }
  },
};
