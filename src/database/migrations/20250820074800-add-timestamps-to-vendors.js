'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add timestamp columns to vendors table
    await queryInterface.addColumn('vendors', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW,
    });

    await queryInterface.addColumn('vendors', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW,
    });

    await queryInterface.addColumn('vendors', 'createdById', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });

    await queryInterface.addColumn('vendors', 'updatedById', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the added columns
    await queryInterface.removeColumn('vendors', 'createdAt');
    await queryInterface.removeColumn('vendors', 'updatedAt');
    await queryInterface.removeColumn('vendors', 'createdById');
    await queryInterface.removeColumn('vendors', 'updatedById');
  },
};
