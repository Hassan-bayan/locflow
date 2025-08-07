'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Insert seed data into the VendorTools table
    await queryInterface.bulkInsert('vendor_tools', [
      {
        vendorId: 1,
        toolId: 7,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Delete seed data from the vendor_tools table
    await queryInterface.bulkDelete('vendor_tools', {
      vendorId: [1],
    });
  },
};
