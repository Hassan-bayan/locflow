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
            firstName: 'admin',
            lastName: 'admin',
            email: 'admin@admin.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 2, // Assign correct roleId for admin
            tenantId: 1,
          },
          {
            firstName: 'vendor1',
            lastName: 'vendor2',
            email: 'v1@v1.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 4, // Assign correct roleId for vendor
          },
          {
            firstName: 'freelancer1',
            lastName: 'freelancer2',
            email: 'freelancer@freelancer.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 5, // Assign correct roleId for freelancer
          },
          {
            firstName: 'pm',
            lastName: 'pm',
            email: 'pm@pm.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 3,
            tenantId: 1,
          },
          {
            firstName: 'client',
            lastName: 'client',
            email: 'client@client.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 11,
          },
          {
            firstName: 'AM',
            lastName: 'AM',
            email: 'am@am.com',
            password: hashSync('123456', salt),
            gender: 'male',
            roleId: 8,
            tenantId: 1,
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
