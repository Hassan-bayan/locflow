'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'client_offices',
      Array.from({ length: 20 }, (_, index) => ({
        name: `Client Office ${index + 1}`,
        address: `${100 + index} Some Street, City, Country`,
        default: index % 2 === 0,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('client_offices', { clientId: 1 }, {});
  }
};
