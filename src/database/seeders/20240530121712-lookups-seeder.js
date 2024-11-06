'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "lookups"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'lookups',
        [
          // specialization
          {
            name: 'Computer Science',
            lookupType: 'specialization',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Electrical Engineering',
            lookupType: 'specialization',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // accounts
          {
            name: 'Google',
            lookupType: 'account',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Uber',
            lookupType: 'account',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'United States',
            lookupType: 'country',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: 'Canada',
            lookupType: 'country',
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('lookups', {}, {});
  },
};
