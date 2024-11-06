'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "tasks"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'tasks',
        [
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'T1',
            jobId: 1,
            calculationUnitId: 1,
            startDate: '2024-05-23 10:54:54.933',
            endDate: '2024-05-25 10:54:54.933',
            vendorId: 1,
            workQuantity: 50,
            description: '',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('tasks', null, {});
  },
};
