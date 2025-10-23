'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('client_offices', {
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
      address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      code: { // missing in your migration
        type: Sequelize.STRING,
        allowNull: true,
      },
      default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      poClosing: {
        type: Sequelize.ENUM('WEEKLY', 'MONTHLY', 'QUARTERLY', 'ANUALLY'),
        allowNull: false,
        defaultValue: 'WEEKLY',
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      countryId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      currencyId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'currencies',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountManagerId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      clientId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'clients',
          key: 'id',
        },
        onDelete: 'CASCADE',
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
        defaultValue: queryInterface.sequelize.literal('now()'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: queryInterface.sequelize.literal('now()'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('client_offices', {
      unique: true,
      fields: ['tenantId', 'name', 'clientId'],
      where: {
        deletedAt: null,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('client_offices');
  },
};
