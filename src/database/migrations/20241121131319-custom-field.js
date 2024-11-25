'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('custom-field', {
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

      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },

      dataType: {
        allowNull: false,
        type: Sequelize.STRING,
      },

      modelName: {
        allowNull: false,
        type: Sequelize.STRING,
      },

      // modelId: {
      //   type: Sequelize.BIGINT,
      //   allowNull: false,
      //   references: {
      //     model: 'models',
      //     key: 'id',
      //   },
      //   onDelete: 'CASCADE',
      // },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('custom-field');
  }
};
