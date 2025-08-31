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

      const proposalVendors = [
        {
          id: '1',
          name: 'Vendor1',
          status: 'Proposal Sent',
          currency: 'Canadian Dollar',
          unitPrice: 100,
          currencyId: 2,
        },
        {
          id: '2',
          name: 'Vendor2',
          status: 'Proposal Sent',
          currency: 'US Dollar',
          unitPrice: 150,
          currencyId: 1,
        },
      ];

      // Track how many Freelance tasks got proposals
      let freelanceProposalCount = 0;

      const tasks = Array.from({ length: 20 }, (_, index) => {
        const type = taskTypes[index % taskTypes.length];

        return {
          uuid: Sequelize.literal('uuid_generate_v4()'),
          name: `Task${index + 1}`,
          type,
          jobId: jobIds[index % jobIds.length],
          calculationUnitId: 1,
          startDate: new Date(),
          endDate: new Date(new Date().setDate(new Date().getDate() + 6)),
          workQuantity: 50,
          statusId: 1,
          createdById: 2,
          description: '',
          proposalVendors:
            type === 'Freelance Translation' && freelanceProposalCount < 2
              ? (freelanceProposalCount++, JSON.stringify(proposalVendors))
              : null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      await queryInterface.bulkInsert('tasks', tasks, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('tasks', null, {});
  },
};
