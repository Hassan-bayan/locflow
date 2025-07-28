'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('price_rates', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        unique: true,
      },
      priceListId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'price_lists', // name of the referenced table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      unitPrice: {
        type: Sequelize.DECIMAL,
        allowNull: false,
      },
      workUnitId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'calculation_units', // name of the referenced table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      sourceLanguageId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'languages', // name of the referenced table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      targetLanguageId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'languages', // name of the referenced table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      serviceId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'services', // name of the referenced table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      specializationId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the referenced table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the referenced table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      // tenantId: {
      //   type: Sequelize.BIGINT,
      //   allowNull: false,
      //   references: {
      //     model: 'tenants',
      //     key: 'id',
      //   },
      //   onDelete: 'CASCADE',
      // },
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('price_rates');
  },
};
