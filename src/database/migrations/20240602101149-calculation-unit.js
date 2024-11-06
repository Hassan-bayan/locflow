'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "calculation_units_name_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "calculation_units_tenant_id";',
    );

    // Create the table
    await queryInterface.createTable('calculation_units', {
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
      exchangeRatio: {
        type: Sequelize.DECIMAL,
        defaultValue: '0.00',
      },
      type: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: ['percentage', 'fixed'],
        defaultValue: 'percentage',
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
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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
    await queryInterface.addIndex('calculation_units', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'calculation_units_name_tenant_id',
    });

    await queryInterface.addIndex('calculation_units', {
      fields: ['tenantId'],
      name: 'calculation_units_tenant_id',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('calculation_units');
  },
};
