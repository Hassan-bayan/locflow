'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('client_offices', [
      {
        name: 'Client Office 1',
        address: '123 Main St, City, Country',
        default: false,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Client Office 2',
        address: '456 Oak Ave, City, Country',
        default: true,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Client Office 3',
        address: '789 Pine Rd, City, Country',
        default: false,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Client Office 4',
        address: '101 Maple Blvd, City, Country',
        default: false,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Client Office 5',
        address: '202 Elm St, City, Country',
        default: true,
        countryId: 1,
        currencyId: 1,
        accountManagerId: 1,
        clientId: 1,
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('client_offices', { clientId: 1 }, {});
  }
};
