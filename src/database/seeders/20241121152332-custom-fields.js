'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('custom-field', [
      {
        name: 'Birthdate',
        dataType: 'Date',
        modelName: 'Client',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Reachable',
        dataType: 'Boolean',
        modelName: 'Vendor',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('custom-field', null, {});
  },
};
