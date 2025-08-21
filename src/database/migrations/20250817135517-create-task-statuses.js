'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('task_statuses', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      projectId: {
        type: Sequelize.BIGINT,
        allowNull: true, // 👈 nullable foreign key
        references: {
          model: 'projects',
          key: 'id',
        },
        onDelete: 'CASCADE', // if project is deleted, delete its statuses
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

    // seed default statuses with order
    await queryInterface.bulkInsert('task_statuses', [
      {
        name: 'Pending',
        order: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Assigned',
        order: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Completed',
        order: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Closed',
        order: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('task_statuses');
  },
};
