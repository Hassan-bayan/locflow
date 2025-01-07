'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "payment_methods"`,
    );

    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert('payment_methods', [
        {
          name: 'Credit Card',
          tenantId: 1,
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          name: 'PayPal',
          tenantId: 1,
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          name: 'Bank Transfer',
          tenantId: 1,
          active: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('payment_methods', null, {});
  },
};
