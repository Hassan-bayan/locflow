'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const clients = await queryInterface.sequelize.query(
      `SELECT id, "tenantId", "accountManagerId" FROM "clients"`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const poClosingOptions = ['WEEKLY', 'MONTHLY', 'QUARTERLY'];
    const offices = [];

    clients.forEach(client => {
      for (let i = 0; i < 3; i++) {
        const randomPoClosing =
          poClosingOptions[Math.floor(Math.random() * poClosingOptions.length)];

        const officeCode = `OFF-${client.id}-${i + 1}-${Math.floor(Math.random() * 1000)}`;

        offices.push({
          name: `Client Office ${i + 1} - Client ${client.id}`,
          address: `${100 + i} Example Street, Cairo, Egypt`,
          code: officeCode,
          poClosing: randomPoClosing,
          status: i % 2 === 0,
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

    if (offices.length > 0) {
      await queryInterface.bulkInsert('client_offices', offices, {});
      console.log(`✅ Inserted ${offices.length} client offices successfully.`);
    } else {
      console.log('⚠️ No clients found. No offices inserted.');
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('client_offices', null, {});
  },
};
