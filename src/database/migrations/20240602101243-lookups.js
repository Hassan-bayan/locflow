'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "lookups_name_lookupType_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "lookups_tenantId";',
    );

    // Create the table
    await queryInterface.createTable('lookups', {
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
      lookupType: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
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
    await queryInterface.addIndex('lookups', {
      fields: ['name', 'lookupType', 'tenantId'],
      unique: true,
      name: 'lookups_name_lookupType_tenantId',
    });

    await queryInterface.addIndex('lookups', {
      fields: ['tenantId'],
      name: 'lookups_tenantId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('lookups');
  },
};
