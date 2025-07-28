'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendor_tools', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        unique: true,
      },
      vendorId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'vendors', // Reference to the vendors table
          key: 'id', // Use 'id' as the reference key
        },
        onDelete: 'CASCADE',
      },
      tenantId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      toolId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'CASCADE',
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

    await queryInterface.addIndex('vendor_tools', {
      fields: ['tenantId', 'vendorId', 'toolId'],
      unique: true,
      name: 'vendor_tools_vendorId_toolId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_tools');
  },
};
