'use strict';

const { CreatedAt, UpdatedAt } = require('sequelize-typescript');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "clients"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'clients',
        [
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Business Wire',
            individual: true,
            countryId: 1,
            userId: 6,
            accountManagerId: 7,
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Uber',
            individual: true,
            countryId: 1,
            userId: 8,
            accountManagerId: 7,
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Morning Side',
            individual: true,
            countryId: 1,
            userId: 9,
            accountManagerId: 12,
            tenantId: 2,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('clients', null, {});
  },
};
