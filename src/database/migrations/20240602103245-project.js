'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "projects_name_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "projects_tenantId";',
    );

    // Create the table
    await queryInterface.createTable('projects', {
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
      clientId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'clients', // name of the ClientEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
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
      specializationId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the LookupEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the LookupEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      primaryPMId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      secondaryPMId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      salesPersonId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountManagerId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      deadline: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      clientNote: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      internalNote: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['Pending', 'Approved', 'In Progress', 'Completed', 'Paid'],
        allowNull: false,
        defaultValue: 'Pending',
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
    await queryInterface.addIndex('projects', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'projects_name_tenantId',
    });

    await queryInterface.addIndex('projects', {
      fields: ['tenantId'],
      name: 'projects_tenantId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('projects');
  },
};
