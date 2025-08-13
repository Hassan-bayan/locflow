'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const clients = await queryInterface.sequelize.query(
      `SELECT id, "tenantId", "accountManagerId" FROM "clients"`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const offices = [];

    clients.forEach(client => {
      for (let i = 0; i < 3; i++) {
        offices.push({
          name: `Client Office ${i + 1} - Client ${client.id}`,
          address: `${100 + i} Some Street, City, Country`,
          default: i === 0,
          countryId: 5,
          currencyId: 1,
          accountManagerId: client.accountManagerId,
          clientId: client.id,
          tenantId: client.tenantId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    });

    await queryInterface.bulkInsert('client_offices', offices, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('client_offices', null, {});
  }
};
