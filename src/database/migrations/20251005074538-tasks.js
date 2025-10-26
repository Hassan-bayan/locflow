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
      type: {
        type: Sequelize.ENUM,
        values: [
          'File Preparing',
          'In-House Translation',
          'Freelance Translation',
        ],
        allowNull: false,
        defaultValue: 'In-House Translation',
      },
      clientService: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      jobId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'jobs', // JobEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      calculationUnitId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'calculation_units', // CalculationUnitEntity table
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
          model: 'vendors',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      proposalVendors: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      workQuantity: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      vendorCost: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      statusId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'task_status_templates',
          key: 'id',
        },
        onDelete: 'RESTRICT',
        defaultValue: 1, // pending
      },
      vendorBillable: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'users', // UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      updatedById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // UserEntity table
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

    await queryInterface.addIndex('tasks', ['statusId'], {
      name: 'tasks_statusId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('tasks');
  },
};
