'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "services"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'services',
        [
          {
            name: 'DTP',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Translation',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Proofreading',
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
