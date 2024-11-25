'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "jobs_tenantId_projectId_name";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "jobs_tenantId";',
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
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      tenantId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'tenants', // name of the TenantEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      serviceId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'services', // name of the ServiceEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      sourceLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'languages', // name of the LanguageEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      targetLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'languages', // name of the LanguageEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      projectId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'projects', // name of the ProjectEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      calculationUnitId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'calculation_units', // name of the CalculationUnitEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      workQuantity: {
        allowNull: false,
        type: Sequelize.FLOAT, // or INTEGER, based on your actual requirement
      },
      jobInstructions: {
        type: Sequelize.TEXT,
        allowNull: true,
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

    // Add the indexes
    await queryInterface.addIndex('jobs', {
      fields: ['tenantId', 'projectId', 'name'],
      name: 'jobs_tenantId_projectId_name',
    });

    await queryInterface.addIndex('jobs', {
      fields: ['tenantId'],
      name: 'jobs_tenantId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('jobs');
  },
};
