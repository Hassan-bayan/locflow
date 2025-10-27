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
            dialect: 'American English',
            ISOCode2L: 'en',
            ISOCode3L: 'eng',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Arabic',
            symbol: 'ar',
            dialect: 'Modern Standard Arabic',
            ISOCode2L: 'ar',
            ISOCode3L: 'arc',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'French',
            symbol: 'fr',
            dialect: 'Standard French',
            ISOCode2L: 'fr',
            ISOCode3L: 'frn',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'German',
            symbol: 'du',
            dialect: 'Standard German',
            ISOCode2L: 'asd',
            ISOCode3L: 'asds',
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
