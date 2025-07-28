'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendor_payment_methods', {
      id: {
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
      tenantId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id',
        },
      },
      vendorId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'vendors',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      paymentMethodId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'payment_methods',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      details: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add a unique index for `paymentMethodId`, `tenantId`, and `vendorId`
    await queryInterface.addIndex('vendor_payment_methods', {
      fields: ['tenantId', 'paymentMethodId', 'vendorId'],
      unique: true,
      name: 'unique_vendor_payment_methods',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_payment_methods');
  },
};
