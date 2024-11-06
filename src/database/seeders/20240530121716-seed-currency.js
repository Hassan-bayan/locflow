'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "currencies"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'currencies',
        [
          {
            name: 'US Dollar',
            symbol: 'USD',
            ISOCode: 'USD',
            exchangeRate: 1.0,
            tenantId: 1,
            default: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Canadian Dollar',
            symbol: 'CAD',
            ISOCode: 'CAD',
            exchangeRate: 1.25,
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    const currencyNames = ['US Dollar', 'Canadian Dollar'];
    await queryInterface.bulkDelete('currencies', { name: currencyNames }, {});
  },
};
