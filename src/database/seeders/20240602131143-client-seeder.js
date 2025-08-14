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
            email: 'info@businesswire.com',
            contactNumber: '01123234342',
            taxNo: '3n23rbbr43brbjh',
            individual: true,
            countryId: 1,
            userId: 6,
            accountManagerId: 7,
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
            note: 'Prefers early delivery of translations; very detail-oriented on press releases.',
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Uber',
            email: 'info@uber.com',
            contactNumber: '01243434565',
            taxNo: '3n23rbbrfwefnjnh',
            individual: true,
            countryId: 1,
            userId: 8,
            accountManagerId: 7,
            tenantId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
            note: 'Often requests urgent turnarounds; values concise and direct communication.',
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Morning Side',
            email: 'info@morningside.com',
            contactNumber: '01123234353',
            taxNo: '9d23rdwendj43443brbjh',
            individual: true,
            countryId: 1,
            userId: 9,
            accountManagerId: 12,
            tenantId: 2,
            createdAt: new Date(),
            updatedAt: new Date(),
            note: 'Specializes in legal translation; appreciates extra proofreading.',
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
