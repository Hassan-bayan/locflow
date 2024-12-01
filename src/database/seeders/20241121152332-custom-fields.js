'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('custom-field', [
      {
        name: 'Document',
        dataType: 'String',
        modelName: 'Project',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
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
        modelName: 'ClientOffice',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('custom-field', null, {});
  },
};
