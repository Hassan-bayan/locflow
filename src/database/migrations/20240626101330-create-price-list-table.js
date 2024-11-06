'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('price_lists', {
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
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      currencyId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'currencies', // name of Target model
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      priceListableType: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      priceListableId: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of Target model
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      tenantId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'tenants', // name of Target model
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('now()'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('now()'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('price_lists', {
      name: 'idx_price_list_name',
      fields: ['name', 'priceListableId', 'priceListableType', 'tenantId'],
    });

    await queryInterface.addIndex('price_lists', {
      name: 'idx_price_list_currency',
      fields: [
        'currencyId',
        'priceListableId',
        'priceListableType',
        'tenantId',
      ],
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('price_lists');
  },
};
