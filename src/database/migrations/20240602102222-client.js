'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "clients_name_tenant_id";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "clients_tenant_id";',
    );

    // Create the table
    await queryInterface.createTable('clients', {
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
      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      contactNumber: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      taxNo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      taxNo2: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      individual: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      countryId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the LookupEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      state: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      currencyId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'currencies', // name of the CurrencyEntity table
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
      source: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['linked-in'],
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
      tenantId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'tenants', // name of the TenantEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      note: {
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
    await queryInterface.addIndex('clients', {
      fields: ['name', 'tenantId'],
      unique: true,
      name: 'clients_name_tenant_id',
    });

    await queryInterface.addIndex('clients', {
      fields: ['tenantId'],
      name: 'clients_tenant_id',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('clients');
  },
};
