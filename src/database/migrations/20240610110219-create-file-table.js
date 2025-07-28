'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('files', {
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
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      size: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      mimeType: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      folderId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'folders', // name of Target model
          key: 'id',
        },
        onDelete: 'CASCADE',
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
      meta: {
        type: Sequelize.JSONB,
        allowNull: true,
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('files');
  },
};
