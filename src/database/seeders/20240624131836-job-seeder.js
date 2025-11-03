'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "jobs"`
    );
    const rowCount = countResult[0][0].count;

    if (rowCount < 1) {
      const projects = await queryInterface.sequelize.query(
        `SELECT id FROM "projects"`,
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );

      const projectIds = projects.map((p) => p.id);
      const languageIds = [1, 2, 3, 4];

      const jobs = Array.from({ length: 20 }, (_, index) => {
        const sourceLanguageId = languageIds[index % languageIds.length];
        let targetLanguageId =
          languageIds[(index + 1) % languageIds.length];

        return {
          uuid: Sequelize.literal('uuid_generate_v4()'),
          name: `Job${index + 1}`,
          startDate: new Date(),
          endDate: new Date(new Date().setDate(new Date().getDate() + 8)),
          projectId: projectIds[index % projectIds.length],
          sourceLanguageId,
          targetLanguageId,
          tenantId: 1,
          calculationUnitId: 1,
          workQuantity: 50,
          serviceId: 1,
          jobInstructions: `Instructions for Job${index + 1}`,
          clientService: `Client Service ${index + 1}`,
          createdById: 2,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      await queryInterface.bulkInsert('jobs', jobs, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('jobs', null, {});
  },
};
