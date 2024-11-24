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
        defaultValue: Sequelize.literal('uuid_generate_v4()'), // UUID column added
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
          model: 'lookups', // Reference to the lookups table
          key: 'id', // Use 'id' as the reference key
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

    // Add index to improve query performance
    await queryInterface.addIndex('vendor_tools', {
      fields: ['vendorId', 'toolId', 'tenantId'],
      unique: true,
      name: 'vendor_tools_vendorId_toolId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_tools');
  },
};
