'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "contacts_name_contactType_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "contacts_email_contactType_tenantId";',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "contacts_tenantId";',
    );

    // Create the table
    await queryInterface.createTable('contacts', {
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
      contactType: {
        type: Sequelize.ENUM,
        values: ['client', 'vendor'], // Adjust according to your ContactTypeEnum values
        allowNull: false,
      },
      contactId: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      email: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      skype: {
        type: Sequelize.STRING,
        allowNull: true,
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
      phone: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      gender: {
        type: Sequelize.ENUM,
        values: ['male', 'female'], // Adjust according to your Gender enum values
        allowNull: true,
      },
      position: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      default: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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
    await queryInterface.addIndex('contacts', {
      fields: ['name', 'contactType', 'tenantId'],
      unique: true,
      name: 'contacts_name_contactType_tenantId',
    });

    await queryInterface.addIndex('contacts', {
      fields: ['email', 'contactType', 'tenantId'],
      unique: true,
      name: 'contacts_email_contactType_tenantId',
    });

    await queryInterface.addIndex('contacts', {
      fields: ['tenantId'],
      name: 'contacts_tenantId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('contacts');
  },
};
