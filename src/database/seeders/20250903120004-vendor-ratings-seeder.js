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

      // Check if vendor_ratings table exists
      if (await tableExists('vendor_ratings')) {
        const now = new Date();

        const vendorRatings = [
          // Vendor 1 - Legal Translator
          {
            id: 1,
            vendorId: 1,
            ratedBy: 'super@admin.com', // Admin user
            rating: 5,
            comment:
              'Excellent legal translation services with great attention to detail',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 2,
            vendorId: 1,
            ratedBy: 'admin@laoret.com', // Another user
            rating: 4,
            comment: 'Professional and reliable translator',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 2 - Medical Translator
          {
            id: 3,
            vendorId: 2,
            ratedBy: 'super@admin.com',
            rating: 5,
            comment: 'Outstanding medical translation expertise',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 4,
            vendorId: 2,
            ratedBy: 'admin@laoret.com',
            rating: 5,
            comment: 'Highly accurate and professional work',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 3 - Legal Specialist
          {
            id: 5,
            vendorId: 3,
            ratedBy: 'super@admin.com',
            rating: 4,
            comment: 'Good legal translation skills',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 6,
            vendorId: 3,
            ratedBy: 'admin@laoret.com',
            rating: 4,
            comment: 'Reliable and timely delivery',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 4 - Technical Translator
          {
            id: 7,
            vendorId: 4,
            ratedBy: 'super@admin.com',
            rating: 5,
            comment: 'Exceptional technical translation quality',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 8,
            vendorId: 4,
            ratedBy: 'admin@laoret.com',
            rating: 4,
            comment: 'Great understanding of technical terminology',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 5 - Business Translator
          {
            id: 9,
            vendorId: 5,
            ratedBy: 'super@admin.com',
            rating: 4,
            comment: 'Professional business translation services',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 10,
            vendorId: 5,
            ratedBy: 'admin@laoret.com',
            rating: 5,
            comment: 'Excellent communication and quality work',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 6 - Literary Translator
          {
            id: 11,
            vendorId: 6,
            ratedBy: 'super@admin.com',
            rating: 5,
            comment: 'Beautiful literary translation with great style',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 12,
            vendorId: 6,
            ratedBy: 'admin@laoret.com',
            rating: 4,
            comment: 'Creative and faithful to original text',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 7 - Technical Specialist
          {
            id: 13,
            vendorId: 7,
            ratedBy: 'super@admin.com',
            rating: 4,
            comment: 'Solid technical translation capabilities',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 14,
            vendorId: 7,
            ratedBy: 'admin@laoret.com',
            rating: 4,
            comment: 'Good attention to technical details',
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 8 - Financial Translator
          {
            id: 15,
            vendorId: 8,
            ratedBy: 'super@admin.com',
            rating: 5,
            comment: 'Outstanding financial translation expertise',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 16,
            vendorId: 8,
            ratedBy: 'admin@laoret.com',
            rating: 5,
            comment: 'Highly professional and accurate',
            createdAt: now,
            updatedAt: now,
          },
        ];

        await queryInterface.bulkInsert('vendor_ratings', vendorRatings, {
          transaction,
        });
      }

      await transaction.commit();
      console.log('✅ Vendor ratings data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor ratings data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('vendor_ratings', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor ratings data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor ratings data:', error);
      throw error;
    }
  },
};
