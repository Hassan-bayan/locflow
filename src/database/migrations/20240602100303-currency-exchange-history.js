'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "currencies_exchange_rate_history_currencyId";',
    );

    // Create the table
    await queryInterface.createTable('currencies_exchange_rate_history', {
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
      currencyId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'currencies',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      exchangeRate: {
        type: Sequelize.DECIMAL,
        allowNull: false,
      },
      from: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      to: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      orignDetails: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      publicationDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      lastModification: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add the index
    await queryInterface.addIndex('currencies_exchange_rate_history', {
      fields: ['currencyId'],
      name: 'currencies_exchange_rate_history_currencyId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('currencies_exchange_rate_history');
  },
};
