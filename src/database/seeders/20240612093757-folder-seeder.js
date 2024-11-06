'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "folders"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'folders',
        [
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'root#1',
            slug: 'root#1',
            path: '/root#1',
            parentId: null,
            tenantId: 1,
            referenceType: null,
            referenceId: null,
            createdById: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('folders', null, {});
  },
};
