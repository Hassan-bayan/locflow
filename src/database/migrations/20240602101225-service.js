'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "services_name_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "services_tenant_id";',
    );

    // Create the table
    await queryInterface.createTable('services', {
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
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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
      default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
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
    await queryInterface.addIndex('services', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'services_name_tenant_id',
    });

    await queryInterface.addIndex('services', {
      fields: ['tenantId'],
      name: 'services_tenant_id',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('services');
  },
};
