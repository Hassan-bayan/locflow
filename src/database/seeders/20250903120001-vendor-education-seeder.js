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

      // Check if education table exists
      if (await tableExists('education')) {
        const now = new Date();

        const education = [
          // Ahmed Hassan - Legal Translator (vendor_id: 1)
          {
            id: 1,
            uuid: '750e8400-e29b-41d4-a716-446655440001',
            vendorId: 1,
            degree: 'Bachelor',
            fieldOfStudy: 'Law',
            organization: 'Cairo University',
            from: '2011-09-01',
            to: '2015-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 2,
            uuid: '750e8400-e29b-41d4-a716-446655440002',
            vendorId: 1,
            degree: 'Master',
            fieldOfStudy: 'Translation Studies',
            organization: 'American University in Cairo',
            from: '2015-09-01',
            to: '2017-06-15',
            grade: 'Very-good',
            createdAt: now,
            updatedAt: now,
          },
          // Sarah Smith - Medical Translator (vendor_id: 2)
          {
            id: 3,
            uuid: '750e8400-e29b-41d4-a716-446655440003',
            vendorId: 2,
            degree: 'Bachelor',
            fieldOfStudy: 'Biology',
            organization: 'University of Cambridge',
            from: '2008-09-01',
            to: '2011-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 4,
            uuid: '750e8400-e29b-41d4-a716-446655440004',
            vendorId: 2,
            degree: 'PHD',
            fieldOfStudy: 'Medical Sciences',
            organization: 'University of Oxford',
            from: '2015-09-01',
            to: '2018-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          // Maria Rodriguez - Technical Translator (vendor_id: 4)
          {
            id: 5,
            uuid: '750e8400-e29b-41d4-a716-446655440005',
            vendorId: 4,
            degree: 'Bachelor',
            fieldOfStudy: 'Mechanical Engineering',
            organization: 'Universidad Politécnica de Madrid',
            from: '2010-09-01',
            to: '2014-06-15',
            grade: 'Very-good',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 6,
            uuid: '750e8400-e29b-41d4-a716-446655440006',
            vendorId: 4,
            degree: 'Master',
            fieldOfStudy: 'Translation and Interpreting',
            organization: 'Universidad de Granada',
            from: '2014-09-01',
            to: '2016-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          // Yuki Tanaka - Business Translator (vendor_id: 5)
          {
            id: 7,
            uuid: '750e8400-e29b-41d4-a716-446655440007',
            vendorId: 5,
            degree: 'Bachelor',
            fieldOfStudy: 'International Business',
            organization: 'Waseda University',
            from: '2012-04-01',
            to: '2016-03-31',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 8,
            uuid: '750e8400-e29b-41d4-a716-446655440008',
            vendorId: 5,
            degree: 'Master',
            fieldOfStudy: 'Applied Linguistics',
            organization: 'University of Tokyo',
            from: '2016-04-01',
            to: '2018-03-31',
            grade: 'Very-good',
            createdAt: now,
            updatedAt: now,
          },
          // Pierre Dubois - Literary Translator (vendor_id: 6)
          {
            id: 9,
            uuid: '750e8400-e29b-41d4-a716-446655440009',
            vendorId: 6,
            degree: 'Bachelor',
            fieldOfStudy: 'French Literature',
            organization: 'Sorbonne University',
            from: '2005-09-01',
            to: '2008-06-15',
            grade: 'Very-good',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 10,
            uuid: '750e8400-e29b-41d4-a716-446655440010',
            vendorId: 6,
            degree: 'Master',
            fieldOfStudy: 'Comparative Literature',
            organization: 'École Normale Supérieure',
            from: '2008-09-01',
            to: '2010-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          // Anna Kowalski - Financial Translator (vendor_id: 8)
          {
            id: 11,
            uuid: '750e8400-e29b-41d4-a716-446655440011',
            vendorId: 8,
            degree: 'Bachelor',
            fieldOfStudy: 'Economics',
            organization: 'Warsaw School of Economics',
            from: '2009-09-01',
            to: '2013-06-15',
            grade: 'Excellent',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 12,
            uuid: '750e8400-e29b-41d4-a716-446655440012',
            vendorId: 8,
            degree: 'Master',
            fieldOfStudy: 'Finance and Banking',
            organization: 'University of Warsaw',
            from: '2013-09-01',
            to: '2015-06-15',
            grade: 'Very-good',
            createdAt: now,
            updatedAt: now,
          },
        ];

        await queryInterface.bulkInsert('education', education, {
          transaction,
        });
      }

      await transaction.commit();
      console.log('✅ Vendor education data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor education data:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('education', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor education data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor education data:', error);
      throw error;
    }
  },
};
