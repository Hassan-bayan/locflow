'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "currencies_name_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "currencies_symbol_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "currencies_iso_code_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "currencies_tenant_id";',
    );

    // Create the table
    await queryInterface.createTable('currencies', {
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
      symbol: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      ISOCode: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      exchangeRate: {
        type: Sequelize.DECIMAL,
        defaultValue: '1.000',
        allowNull: false,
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
    await queryInterface.addIndex('currencies', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'currencies_name_tenant_id',
    });

    await queryInterface.addIndex('currencies', {
      fields: ['symbol', 'tenantId'],
      unique: true,
      name: 'currencies_symbol_tenant_id',
    });

    await queryInterface.addIndex('currencies', {
      fields: ['ISOCode', 'tenantId'],
      unique: true,
      name: 'currencies_iso_code_tenant_id',
    });

    await queryInterface.addIndex('currencies', {
      fields: ['tenantId'],
      name: 'currencies_tenant_id',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('currencies');
  },
};
