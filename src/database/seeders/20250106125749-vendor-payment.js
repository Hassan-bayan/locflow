'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "vendor_payment_methods"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {

      const vendors = await queryInterface.sequelize.query(
        `SELECT id FROM "vendors"`,
        { type: queryInterface.sequelize.QueryTypes.SELECT },
      );

      const vendorIds = vendors.map((vendor) => vendor.id);

      const vendorPaymentMethods = Array.from({ length: 3 }, (_, index) => ({
        uuid: Sequelize.literal('uuid_generate_v4()'),
        vendorId: vendorIds[index % vendorIds.length],
        paymentMethodId: index + 1,
        details: JSON.stringify({
          accountNumber: `ACC${vendorIds.length}`,
          bankName: `Bank ${vendorIds.length}`,
        }),
        tenantId:1,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      await queryInterface.bulkInsert('vendor_payment_methods', vendorPaymentMethods);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('vendor_payment_methods', null, {});
  },
};
