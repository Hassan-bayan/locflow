'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const clients = await queryInterface.sequelize.query(
      `SELECT id FROM clients`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const tools = await queryInterface.sequelize.query(
      `SELECT id FROM lookups WHERE "lookupType" = 'tool'`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const clientTools = [];

    for (const client of clients) {
      // pick 2 random tools for each client
      const randomTools = tools.sort(() => 0.5 - Math.random()).slice(0, 2);
      for (const tool of randomTools) {
        clientTools.push({
          clientId: client.id,
          toolId: tool.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    await queryInterface.bulkInsert('client_tools', clientTools);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('client_tools', null, {});
  },
};
