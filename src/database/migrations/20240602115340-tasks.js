'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "tasks_jobId";');

    // Create the table
    await queryInterface.createTable('tasks', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        unique: true,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      jobId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'jobs', // Name of the JobEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      calculationUnitId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'calculation_units', // Name of the CalculationUnitEntity table
          key: 'id',
        },
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      vendorId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'vendors', // Name of the VendorEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      workQuantity: {
        type: Sequelize.INTEGER, // Changed to INTEGER for better alignment
        allowNull: false,
      },
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      updatedById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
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
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add the indexes
    await queryInterface.addIndex('tasks', ['jobId'], {
      name: 'tasks_jobId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('tasks');
  },
};
