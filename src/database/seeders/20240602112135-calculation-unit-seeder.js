'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "calculation_units"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'calculation_units',
        [
          {
            name: 'Word',
            tenantId: 1,
            exchangeRatio: '1.5',
            type: 'percentage',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Page',
            type: 'percentage',
            exchangeRatio: '1.2',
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
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  },
};
