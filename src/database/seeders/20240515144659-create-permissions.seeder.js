'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    // await queryInterface.sequelize.query(`TRUNCATE TABLE "permissions";`);
    // await queryInterface.sequelize.query(
    //   `TRUNCATE TABLE "permissions" RESTART IDENTITY;`,
    // );


    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "permissions"`,
    );

    const rowCount = count[0][0].count;

    if (rowCount < 1) {
      await queryInterface.bulkInsert(
        'permissions',
        [
          { name: 'user.create' },
          { name: 'user.update' },
          { name: 'user.delete' },
          { name: 'user.view' },
          { name: 'role.create' },
          { name: 'role.update' },
          { name: 'role.delete' },
          { name: 'role.view' },
          { name: 'project.create' },
          { name: 'project.update' },
          { name: 'project.delete' },
          { name: 'project.view' },

          { name: 'settings.create' },
          { name: 'settings.update' },
          { name: 'settings.delete' },
          { name: 'settings.view' },

          { name: 'job.view' },
          { name: 'job.create' },
          { name: 'job.update' },
          { name: 'job.delete' },
          { name: 'task.view' },
          { name: 'task.create' },
          { name: 'task.update' },
          { name: 'task.delete' },
          { name: 'quote.view' },
          { name: 'quote.create' },
          { name: 'quote.update' },
          { name: 'quote.delete' },
          { name: 'client.view' },
          { name: 'client.create' },
          { name: 'client.update' },
          { name: 'client.delete' },
          { name: 'vendors.view' },
          { name: 'vendors.create' },
          { name: 'vendors.update' },
          { name: 'vendors.delete' },
          { name: 'accounting.view' },
          { name: 'accounting.create' },
          { name: 'accounting.update' },
          { name: 'accounting.delete' },
          { name: 'manuel_journal_entries.view' },
          { name: 'manuel_journal_entries.create' },
          { name: 'manuel_journal_entries.update' },
          { name: 'manuel_journal_entries.delete' },
        ],
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('permissions', null, {});
  },
};
