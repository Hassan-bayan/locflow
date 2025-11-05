'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "quotes_tenantId_code_unique";',
    );

    // Create the quotes table
    await queryInterface.createTable('quotes', {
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
        type: Sequelize.STRING(255),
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
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      clientId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'clients',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      clientOfficeId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'client_offices',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      startDate: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      endDate: {
        allowNull: false,
        type: Sequelize.DATE,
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
      targetLanguageIds: {
        allowNull: false,
        type: Sequelize.ARRAY(Sequelize.BIGINT),
      },
      clientService: {
        allowNull: true,
        type: Sequelize.STRING,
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
      field: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      instructions: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      status: {
        allowNull: false,
        type: Sequelize.ENUM(
          'IN_PROGRESS',
          'CANCELLED',
          'ON_HOLD',
          'CONVERTED',
        ),
        defaultValue: 'IN_PROGRESS',
      },
      cancelReason: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add the unique index for code and tenantId
    await queryInterface.addIndex('quotes', {
      fields: ['code', 'tenantId'],
      unique: true,
      name: 'quotes_tenantId_code_unique',
      where: {
        deletedAt: null,
      },
    });
  },

  async down(queryInterface) {
    // Drop the table
    await queryInterface.dropTable('quotes');
  },
};
