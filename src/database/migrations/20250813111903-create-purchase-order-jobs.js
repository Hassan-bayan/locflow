'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('purchase_order_jobs', {
      purchaseOrderId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'purchase_orders',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      jobId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'jobs',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      jobPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
    });

    // Add unique constraint to prevent duplicates
    await queryInterface.addConstraint('purchase_order_jobs', {
      fields: ['purchaseOrderId', 'jobId'],
      type: 'unique',
      name: 'unique_purchase_order_job',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint(
      'purchase_order_jobs',
      'unique_purchase_order_job'
    );
    await queryInterface.dropTable('purchase_order_jobs');
  },
};
