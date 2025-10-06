'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('task_status_templates', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    // Seed system statuses globally
    await queryInterface.bulkInsert('task_status_templates', [
      { name: 'Pending', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Assigned', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Completed', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Closed', createdAt: new Date(), updatedAt: new Date() },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('task_status_templates');
  },
};