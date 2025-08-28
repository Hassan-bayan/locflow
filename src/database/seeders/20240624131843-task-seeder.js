'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "tasks"`
    );
    const rowCount = parseInt(countResult[0][0].count, 10);

    if (rowCount < 1) {
      const jobs = await queryInterface.sequelize.query(
        `SELECT id FROM "jobs"`,
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );

      const jobIds = jobs.map((job) => job.id);

      const taskTypes = [
        'In-House Translation',
        'File Preparing',
        'Freelance Translation',
      ];

      const tasks = Array.from({ length: 20 }, (_, index) => ({
        uuid: Sequelize.literal('uuid_generate_v4()'),
        name: `Task${index + 1}`,
        type: taskTypes[index % taskTypes.length],
        jobId: jobIds[index % jobIds.length],
        calculationUnitId: 1,
        startDate: new Date(),
        endDate: new Date(new Date().setDate(new Date().getDate() + 6)),
        workQuantity: 50,
        statusId: 1,
        createdById: 2,
        description: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      await queryInterface.bulkInsert('tasks', tasks, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('tasks', null, {});
  },
};
