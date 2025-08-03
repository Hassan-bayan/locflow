'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {

    // await queryInterface.sequelize.query(`TRUNCATE TABLE "tenants";`);
    // await queryInterface.sequelize.query(
    //   `TRUNCATE TABLE "tenants" RESTART IDENTITY;`,
    // );

    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "tenants"`,
    );
    const rowCount = countResult[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'tenants',
        [
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Bayan-tech',
            email: 'bayan-tech@bayan-tech.com',
            address: 'unknown',
            phone: '+201030352710',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Laoret',
            email: 'laoret@laoret.com',
            address: 'unknown',
            phone: '+201030352720',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Bayan Europe',
            email: 'bayan-europe@bayan.com',
            address: 'unknown',
            phone: '+201030352730',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Bayan US',
            email: 'bayan-us@bayan.com',
            address: 'unknown',
            phone: '+201030352740',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Sawatech',
            email: 'sawatech@sawatech.com',
            address: 'unknown',
            phone: '+201030352750',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Asia Localize',
            email: 'asia-localize@asia.com',
            address: 'unknown',
            phone: '+201030352760',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            uuid: Sequelize.literal('uuid_generate_v4()'),
            name: 'Transpalm',
            email: 'transpalm@transpalm.com',
            address: 'unknown',
            phone: '+201030352770',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('tenants', null, {});
  },
};
