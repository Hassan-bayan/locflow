'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // First, drop the existing foreign key constraint
    await queryInterface.removeConstraint('requests', 'requests_task_id_fkey');

    // Change the column to allow null
    await queryInterface.changeColumn('requests', 'task_id', {
      type: Sequelize.BIGINT,
      allowNull: true,
      comment: 'Task this request is related to',
    });

    // Add the foreign key constraint back with SET NULL
    await queryInterface.addConstraint('requests', {
      fields: ['task_id'],
      type: 'foreign key',
      name: 'requests_task_id_fkey',
      references: {
        table: 'tasks',
        field: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the foreign key constraint
    await queryInterface.removeConstraint('requests', 'requests_task_id_fkey');

    // Change the column back to not null
    await queryInterface.changeColumn('requests', 'task_id', {
      type: Sequelize.BIGINT,
      allowNull: false,
      comment: 'Task this request is related to',
    });

    // Add the foreign key constraint back with CASCADE
    await queryInterface.addConstraint('requests', {
      fields: ['task_id'],
      type: 'foreign key',
      name: 'requests_task_id_fkey',
      references: {
        table: 'tasks',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },
};
