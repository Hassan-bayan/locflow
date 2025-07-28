'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('fields', {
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
      yearOfExperience: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      specializationId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      accountId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      experienceLevel: {
        type: Sequelize.ENUM,
        values: ['Beginner', 'Intermediate', 'Experienced'],
        allowNull: false,
      },
      wordCount: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      vendorId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'vendors',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('fields');
  },
};
