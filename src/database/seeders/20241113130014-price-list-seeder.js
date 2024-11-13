'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "price_lists"`
    );
    const rowCount = countResult[0][0].count;

    if (rowCount < 1) {
      const clientOffices = await queryInterface.sequelize.query(
        `SELECT id FROM "client_offices"`,
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      const clientOfficeIds = clientOffices.map((clientOffice) => clientOffice.id);

      const priceLists = Array.from({ length: 20 }, (_, index) => ({
        name: `Price List ${index + 1}`,
        tenantId: 1,
        currencyId: 1,
        active: index % 2 === 0,
        createdById: 1,
        priceListableId: clientOfficeIds[index % clientOfficeIds.length],
        priceListableType: 'client',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      priceLists.push({
        name: 'Vendor Price List',
        tenantId: 1,
        currencyId: 1,
        active: true,
        createdById: 1,
        priceListableId: 1,
        priceListableType: 'vendor',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await queryInterface.bulkInsert('price_lists', priceLists, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('price_lists', null, {});
  },
};
