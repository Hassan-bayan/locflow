'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "languages"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'languages',
        [
          {
            name: 'English',
            symbol: 'en',
            ISOCode2L: 'en',
            ISOCode3L: 'eng',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Arabic',
            symbol: 'ar',
            ISOCode2L: 'ar',
            ISOCode3L: 'arc',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'French',
            symbol: 'fr',
            ISOCode2L: 'fr',
            ISOCode3L: 'frn',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'German',
            symbol: 'du',
            ISOCode2L: 'asd',
            ISOCode3L: 'asds',
            tenantId: 1,
            default: false,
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
