'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "vendors"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'vendors',
        [
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Vendor1',
            type: 'Freelancer',
            userId: 3,
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Vendor2',
            type: 'Freelancer',
            userId: 15,
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Vendor3',
            type: 'Freelancer',
            userId: 16,
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('vendors', null, {});
  },
};