'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('add_ones', {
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

      entityName: {
        type: Sequelize.ENUM,
        values: ['Project', 'Client'],
        allowNull: false,
      },

      entityId: {
        allowNull: false,
        type: Sequelize.BIGINT,
      },

      attrName: {
        allowNull: false,
        type: Sequelize.STRING,
      },

      // attrValue: {
      //   allowNull: false,
      //   type: Sequelize.STRING,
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
    await queryInterface.dropTable('add_ones');
  },
};
