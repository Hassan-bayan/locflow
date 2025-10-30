'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('job_lookups', {
      jobId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'jobs',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      lookupId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
    });

    // Unique constraint to prevent duplicates
    await queryInterface.addConstraint('job_lookups', {
      fields: ['jobId', 'lookupId'],
      type: 'unique',
      name: 'job_lookup_unique',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('job_lookups');
  },
};
