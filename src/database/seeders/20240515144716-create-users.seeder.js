'use strict';
const { genSaltSync, hashSync } = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // await queryInterface.sequelize.query(`TRUNCATE TABLE "users";`);
    // await queryInterface.sequelize.query(
    //   `TRUNCATE TABLE "users" RESTART IDENTITY;`,
    // );

    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "users"`,
    );
    const rowCount = count[0][0].count;

    if (rowCount < 1) {
      const salt = genSaltSync(10);

      // Fetch the role IDs from the roles table to avoid hardcoding the IDs
      const roles = await queryInterface.sequelize.query(
        `SELECT id, name FROM "roles"`,
      );
      const roleData = roles[0];
      const roleMap = {};

      roleData.forEach((role) => {
        roleMap[role.name] = role.id;
      });

      await queryInterface.bulkInsert(
        'users',
        [
          {
            firstName: 'admin',
            lastName: 'admin',
            email: 'super@admin.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 1, // Assign correct roleId for superadmin
          },
          {
            firstName: 'brand admin',
            lastName: 'admin',
            email: 'admin@laoret.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 2,
            tenantId: 1,
          },
          {
            firstName: 'vendor1',
            lastName: 'vendor2',
            email: 'v1@v1.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 4,
          },
          {
            firstName: 'freelancer1',
            lastName: 'freelancer2',
            email: 'freelancer@freelancer.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 5,
          },
          {
            firstName: 'project manager',
            lastName: '',
            email: 'pm@laoret.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 3,
            tenantId: 1,
          },
          {
            firstName: 'businesswire',
            lastName: '',
            email: 'businesswire@businesswire.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 11,
            tenantId: 1
          },
          {
            firstName: 'AM',
            lastName: '',
            email: 'am@laoret.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 8,
            tenantId: 1,
          },
          {
            firstName: 'Uber',
            lastName: 'Uber',
            email: 'uber@uber.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 11,
            tenantId: 1
          },
          {
            firstName: 'Morning Side',
            lastName: '',
            email: 'morningside@morningside.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 11,
            tenantId: 2
          },
          {
            firstName: 'brand admin',
            lastName: 'admin',
            email: 'admin@bayan-europe.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 2,
            tenantId: 2,
          },
          {
            firstName: 'project manager',
            lastName: '',
            email: 'pm@bayan-europe.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 3,
            tenantId: 2,
          },
          {
            firstName: 'AM',
            lastName: '',
            email: 'am@bayan-europe.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 8,
            tenantId: 2,
          },
          {
            firstName: 'Hossam',
            lastName: 'Sherif',
            email: 'hossam@bayan-tech.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 7,
          },
          {
            firstName: 'Nada',
            email: 'nade@bayan-tech.com',
            password: hashSync('123456', salt),
            gender: 'female',
            roleId: 7,
          },
          {
            firstName: 'vendor',
            email: 'v2@v2.com',
            password: hashSync('123456', salt),
            gender: 'female',
            roleId: 4,
          },
          {
            firstName: 'vendor',
            email: 'v3@v3.com',
            password: hashSync('123456', salt),
            gender: 'female',
            roleId: 4,
          },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
