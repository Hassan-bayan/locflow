'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "vendors_name_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "vendors_tenantId";',
    );

    // Create the table
    await queryInterface.createTable('vendors', {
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
      userId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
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
      countryId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // Name of the LookupEntity table
          key: 'id',
        },
        constraints: false,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['Freelancer', 'In-House', 'Company'], // Enum values
        allowNull: false,
      },
      contactNumber: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add the indexes
    await queryInterface.addIndex('vendors', {
      fields: ['tenantId', 'name'],
      unique: true,
      name: 'vendors_name_tenantId',
      where: {
        deletedAt: null,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendors');
  },
};
