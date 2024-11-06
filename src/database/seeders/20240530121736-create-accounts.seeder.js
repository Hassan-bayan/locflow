'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "accounts"`,
    );
    const rowCount = count[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert('accounts', [
        {
          id: 1,
          currencyId: 1,
          tenantId: 1,
          accountTypeId: 1,
          code: '1',
          name: 'Assets',
          localName: 'Assets',
        },
        {
          id: 2,
          currencyId: 1,
          tenantId: 1,
          parentId: 1,
          accountTypeId: 2,
          code: '11',
          name: 'Current Asset',
          localName: 'أصول متداولة',
        },
        {
          id: 3,
          currencyId: 1,
          tenantId: 1,
          parentId: 2,
          accountTypeId: 3,
          code: '1101',
          name: 'Cash and equivalents',
          localName: 'النقد ومايعادله',
        },
        {
          id: 4,
          currencyId: 1,
          tenantId: 1,
          parentId: 3,
          accountTypeId: 3,
          code: '110101',
          name: 'Cash on hand',
          localName: 'النقدية في الخزينة',
        },
        {
          id: 5,
          currencyId: 1,
          tenantId: 1,
          parentId: 3,
          accountTypeId: 4,
          code: '110102',
          name: 'Petty cash',
          localName: 'العهد النقدية',
        },
      ]);
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('accounts', null, {});
  },
};
