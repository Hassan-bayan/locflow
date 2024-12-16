'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const clientOffices = await queryInterface.sequelize.query(
      'SELECT id FROM client_offices;',
      { type: Sequelize.QueryTypes.SELECT },
    );

    const wwcData = clientOffices.map((clientOffice, index) => ({
      name: `Match ${index + 1}`,
      clientOfficeId: clientOffice.id,
      weight: Math.random() * 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert('wwc', wwcData);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('wwc', null, {});
  },
};
