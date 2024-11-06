'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "account_types"`,
    );
    const rowCount = count[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert('account_types', [
        {
          id: 1,
          tenantId: 1,
          name: 'الاصول',
          localName: 'Asset',
        },
        {
          id: 2,
          parentId: 1,
          tenantId: 1,
          name: 'الأصول المتداولة',
          localName: 'Current Assets',
        },
        {
          id: 3,
          parentId: 2,
          tenantId: 1,
          name: 'النقدية ومافي حكمها',
          localName: 'Non-bank Cash and equivalents',
        },
        {
          id: 4,
          parentId: 2,
          tenantId: 1,
          name: 'عهد نقدية',
          localName: 'Petty cash',
        },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('account_types', null, {});
  },
};
