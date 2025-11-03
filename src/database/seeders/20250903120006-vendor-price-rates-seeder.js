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

      // Check if price_rates table exists
      if (await tableExists('price_rates')) {
        // Check if there are already price rates
        const existingPriceRates = await queryInterface.sequelize.query(
          `SELECT COUNT(*) AS count FROM "price_rates"`,
          { type: Sequelize.QueryTypes.SELECT, transaction },
        );

        if (existingPriceRates[0].count > 0) {
          console.log('Price rates already exist, skipping seeding');
          await transaction.commit();
          return;
        }

        const now = new Date();

        const priceRates = [
          // Legal Translation Rates (Price List 1)
          {
            priceListId: 1,
            sourceLanguageId: 1, // English
            targetLanguageId: 2, // Arabic
            unitPrice: 0.15,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 1, // Legal specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 1,
            sourceLanguageId: 2, // Arabic
            targetLanguageId: 1, // English
            unitPrice: 0.18,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 1, // Legal specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Medical Translation Rates (Price List 2)
          {
            priceListId: 2,
            sourceLanguageId: 1, // English
            targetLanguageId: 2, // Arabic
            unitPrice: 0.2,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 2, // Medical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 2,
            sourceLanguageId: 2, // Arabic
            targetLanguageId: 1, // English
            unitPrice: 0.22,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 2, // Medical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Technical Translation Rates (Price List 4)
          {
            priceListId: 4,
            sourceLanguageId: 1, // English
            targetLanguageId: 3, // French (changed from Spanish)
            unitPrice: 0.14,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 3, // Technical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 4,
            sourceLanguageId: 3, // French (changed from Spanish)
            targetLanguageId: 1, // English
            unitPrice: 0.16,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 3, // Technical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Business Translation Rates (Price List 5)
          {
            priceListId: 5,
            sourceLanguageId: 4, // German (changed from Japanese)
            targetLanguageId: 1, // English
            unitPrice: 0.25,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 4, // Business specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 5,
            sourceLanguageId: 1, // English
            targetLanguageId: 4, // German (changed from Japanese)
            unitPrice: 0.28,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 4, // Business specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Literary Translation Rates (Price List 6)
          {
            priceListId: 6,
            sourceLanguageId: 3, // French
            targetLanguageId: 1, // English
            unitPrice: 0.18,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 5, // Literary specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 6,
            sourceLanguageId: 1, // English
            targetLanguageId: 3, // French
            unitPrice: 0.2,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 5, // Literary specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Technical Services Standard (Price List 7)
          {
            priceListId: 7,
            sourceLanguageId: 1, // English
            targetLanguageId: 4, // German
            unitPrice: 0.16,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 3, // Technical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 7,
            sourceLanguageId: 4, // German
            targetLanguageId: 1, // English
            unitPrice: 0.18,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 3, // Technical specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          // Financial Translation Rates (Price List 8)
          {
            priceListId: 8,
            sourceLanguageId: 2, // Arabic
            targetLanguageId: 1, // English
            unitPrice: 0.19,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 6, // Financial specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 8,
            sourceLanguageId: 1, // English
            targetLanguageId: 2, // Arabic
            unitPrice: 0.21,
            workUnitId: 1, // Word
            serviceId: 1, // Translation
            specializationId: 6, // Financial specialization
            accountId: 1, // Default account
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 9,
            sourceLanguageId: 4,
            targetLanguageId: 1,
            unitPrice: 0.5,
            workUnitId: 1,
            serviceId: 1,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 10,
            sourceLanguageId: 1,
            targetLanguageId: 3,
            unitPrice: 0.3,
            workUnitId: 2,
            serviceId: 2,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 10,
            sourceLanguageId: 2,
            targetLanguageId: 1,
            unitPrice: 0.12,
            workUnitId: 2,
            serviceId: 2,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 11,
            sourceLanguageId: 4,
            targetLanguageId: 1,
            unitPrice: 0.43,
            workUnitId: 1,
            serviceId: 2,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 12,
            sourceLanguageId: 1,
            targetLanguageId: 4,
            unitPrice: 0.52,
            workUnitId: 1,
            serviceId: 2,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
          {
            priceListId: 12,
            sourceLanguageId: 3,
            targetLanguageId: 2,
            unitPrice: 0.27,
            workUnitId: 2,
            serviceId: 2,
            specializationId: 6,
            accountId: 1,
            createdAt: now,
            updatedAt: now,
          },
        ];

        await queryInterface.bulkInsert('price_rates', priceRates, {
          transaction,
        });
      }

      await transaction.commit();
      console.log('✅ Vendor price rates data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor price rates data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('price_rates', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor price rates data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor price rates data:', error);
      throw error;
    }
  },
};
