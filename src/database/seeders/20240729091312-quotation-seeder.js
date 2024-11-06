'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "quotations"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'quotations',
        [
          {
            name: 'Q1',
            serviceId: 1,
            clientId: 1,
            sourceLanguageId: 1,
            targetLanguageId: 2,
            workQuantity: 500,
            calculationUnitId: 1,
            primaryPMId: 2,
            jobInstructions: 'Crack code interview',
            quotationDate: '2024-06-02 13:32:35.078 +0200',
            specializationId: 2,
            startDate: '2024-09-02 13:32:35.078 +0200',
            endDate: '2024-10-02 13:32:35.078 +0200',
            status: 'Draft',
            tenantId: 1,
          },
          {
            name: 'Q2',
            serviceId: 1,
            clientId: 1,
            sourceLanguageId: 1,
            targetLanguageId: 3,
            workQuantity: 100,
            calculationUnitId: 1,
            primaryPMId: 2,
            jobInstructions: 'Hello world',
            quotationDate: '2024-06-02 13:32:35.078 +0200',
            specializationId: 2,
            startDate: '2024-10-02 13:32:35.078 +0200',
            endDate: '2024-12-02 13:32:35.078 +0200',
            status: 'New',
            tenantId: 1,
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('quotations', null, {});
  },
};
