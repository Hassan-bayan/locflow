'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('project_users', [
      {
        projectId: 1,
        userId: 2,
      },
      {
        projectId: 1,
        userId: 5,
      },
      {
        projectId: 2,
        userId: 2,
      },
      {
        projectId: 2,
        userId: 5,
      },
      {
        projectId: 3,
        userId: 2,
      },
      {
        projectId: 3,
        userId: 5,
      },
      {
        projectId: 4,
        userId: 2,
      },
      {
        projectId: 4,
        userId: 5,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('project_users', null, {});
  }
};
