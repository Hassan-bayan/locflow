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

      // Check if price_lists table exists
      if (await tableExists('price_lists')) {
        // Check if there are already vendor price lists
        const existingVendorPriceLists = await queryInterface.sequelize.query(
          `SELECT COUNT(*) AS count FROM "price_lists" WHERE "priceListableType" = 'vendor'`,
          { type: Sequelize.QueryTypes.SELECT, transaction },
        );

        if (existingVendorPriceLists[0].count > 0) {
          console.log('Vendor price lists already exist, skipping seeding');
          await transaction.commit();
          return;
        }

        const now = new Date();

        const priceLists = [
          {
            name: 'Legal Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 1,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Medical Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 2,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Legal Services Premium',
            priceListableType: 'vendor',
            priceListableId: 3,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Technical Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 4,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Business Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 5,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Literary Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 6,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Technical Services Standard',
            priceListableType: 'vendor',
            priceListableId: 7,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Financial Translation Rates',
            priceListableType: 'vendor',
            priceListableId: 8,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Educational Translation Rates',
            priceListableType: 'client',
            priceListableId: 1,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Industrial Translation Rates',
            priceListableType: 'client',
            priceListableId: 2,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Mechanical Translation Rates',
            priceListableType: 'client',
            priceListableId: 3,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            name: 'Surgerical Translation Rates',
            priceListableType: 'client',
            priceListableId: 4,
            tenantId: 1,
            currencyId: 1,
            active: true,
            createdAt: now,
            updatedAt: now,
          },
        ];
        await queryInterface.bulkInsert('price_lists', priceLists, {
          transaction,
        });
      }

      await transaction.commit();
      console.log('✅ Vendor price lists data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor price lists data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete(
        'price_lists',
        {
          priceListableType: 'vendor',
        },
        { transaction },
      );

      await transaction.commit();
      console.log('✅ Vendor price lists data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor price lists data:', error);
      throw error;
    }
  },
};
