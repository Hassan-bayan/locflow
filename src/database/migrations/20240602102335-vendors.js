'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "vendors_name_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "vendors_tenantId";',
    );

    // Create the table
    await queryInterface.createTable('vendors', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      tenantId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'tenants', // Name of the TenantEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      countryId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // Name of the LookupEntity table
          key: 'id',
        },
        constraints: false,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['Freelancer', 'In-House', 'Company'], // Enum values
        allowNull: false,
      },
      contactNumber: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      userId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'users', // Name of the UserEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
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
    await queryInterface.addIndex('vendors', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'vendors_name_tenantId',
    });

    await queryInterface.addIndex('vendors', {
      fields: ['tenantId'],
      name: 'vendors_tenantId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendors');
  },
};
