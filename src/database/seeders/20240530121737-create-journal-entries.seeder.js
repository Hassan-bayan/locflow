'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "journal_entries"`,
    );
    const rowCount = count[0][0].count;
    if (rowCount < 1) {
      await queryInterface.bulkInsert('journal_entries', [
        {
          tenantId: 1,
          referenceNumber: 'JE-01',
          description: 'Sample journal entry description',
          date: '2024-05-23 02:00:00.000',
          createdById: 2,
        },
      ]);

      await queryInterface.bulkInsert('journal_entry_lines', [
        {
          journalEntryId: 1,
          accountId: 4,
          comment: 'test JE',
          debit: 100,
          credit: '0',
        },
        {
          journalEntryId: 1,
          accountId: 4,
          comment: 'test JE2',
          debit: 0,
          credit: '10',
        },
        {
          journalEntryId: 1,
          accountId: 5,
          comment: 'Demo JE Lines',
          debit: 0,
          credit: 90,
        },
      ]);
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('journal_entries', null, {});
  },
};
