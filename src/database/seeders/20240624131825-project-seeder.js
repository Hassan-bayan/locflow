'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "projects"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      const clientOffices = await queryInterface.sequelize.query(
        `SELECT id FROM "client_offices"`,
        { type: queryInterface.sequelize.QueryTypes.SELECT },
      );

      const clientOfficeIds = clientOffices.map(
        (clientOffice) => clientOffice.id,
      );

      const folders = [];
      const projects = Array.from({ length: 20 }, (_, index) => {
        return {
          uuid: Sequelize.literal('uuid_generate_v4()'),
          name: `Project${index + 1}`,
          clientOfficeId: clientOfficeIds[index % clientOfficeIds.length],
          specializationId: 2,
          tenantId: 1,
          primaryPMId: 2,
          accountId: 3,
          createdById: 2,
          startDate: new Date(),
          deadline: new Date(new Date().setDate(new Date().getDate() + 10)),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      await queryInterface.bulkInsert('projects', projects, {});
      const results = await queryInterface.sequelize.query(
        `SELECT id, name FROM "projects"`,
      );
      for (let index = 0; index < results[0].length; index++) {
        const { id, name } = results[0][index];
        folders.push({
          uuid: Sequelize.literal('uuid_generate_v4()'),
          name: name,
          slug: name.replace(' ', '-'),
          path: `/root#1/${name.replace(' ', '-')}`,
          parentId: 1,
          tenantId: 1,
          referenceType: 'project',
          referenceId: id,
          createdById: 2,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      await queryInterface.bulkInsert('folders', folders, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('projects', null, {});
  },
};
