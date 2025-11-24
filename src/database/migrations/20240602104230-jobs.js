'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "jobs_tenantId_projectId_name";',
    );

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_jobs_status";',
    );

    // Create the table
    await queryInterface.createTable('jobs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.BIGINT,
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
      tenantId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'tenants',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      serviceId: {
        allowNull: true,
        type: Sequelize.BIGINT,
        references: {
          model: 'services',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      sourceLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'languages',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      targetLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'languages',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      projectId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'projects',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      calculationUnitId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'calculation_units',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      workQuantity: {
        allowNull: false,
        type: Sequelize.FLOAT,
      },
      customTotalPrice: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
      },
      jobInstructions: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['New', 'In-Progress', 'Completed', 'Invoiced'],
        defaultValue: 'New',
      },
      purchaseOrderStatus: {
        type: Sequelize.ENUM,
        values: ['Pending', 'Mismatch', 'Confirmed'],
        defaultValue: 'Pending',
      },
      clientService: {
        type: Sequelize.STRING,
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
      completedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      updatedById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('jobs', {
      fields: ['tenantId', 'projectId', 'name'],
      name: 'jobs_tenantId_projectId_name',
      where: {
        deletedAt: null,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('jobs');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_jobs_status";',
    );
  },
};
