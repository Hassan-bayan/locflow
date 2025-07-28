'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('education', {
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
      organization: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      fieldOfStudy: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      degree: {
        type: Sequelize.ENUM,
        values: ['Bachelor', 'Master', 'PHD', 'Diploma'],
        allowNull: false,
      },
      grade: {
        type: Sequelize.ENUM,
        values: ['Excellent', 'Very-good', 'Good', 'Pass', 'Fail'],
        allowNull: false,
      },
      from: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      to: {
        type: Sequelize.DATEONLY,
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
    await queryInterface.dropTable('education');
  },
};
