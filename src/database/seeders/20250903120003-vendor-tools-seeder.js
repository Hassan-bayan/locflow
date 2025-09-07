'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      // Helper function to check if table exists
      const tableExists = async (tableName) => {
        try {
          await queryInterface.sequelize.query(
            `SELECT 1 FROM ${tableName} LIMIT 1`,
            { type: Sequelize.QueryTypes.SELECT, transaction },
          );
          return true;
        } catch (error) {
          return false;
        }
      };

      // Check if vendor_tools table exists
      if (await tableExists('vendor_tools')) {
        const now = new Date();

        // First, ensure all required tool lookups exist
        const toolNames = [
          'SDL Trados Studio',
          'memoQ',
          'Wordfast Pro',
          'CAT Tool',
          'Déjà Vu',
          'Transit NXT',
          'Across',
          'OmegaT',
          'Memsource',
          'SmartCAT',
          'Phrase',
          'MultiTerm',
          'XTM Cloud',
          'Lokalise',
          'Crowdin',
        ];

        // Get existing tools from lookups table
        const existingTools = await queryInterface.sequelize.query(
          `SELECT id, name FROM lookups WHERE "lookupType" = 'tool'`,
          { type: Sequelize.QueryTypes.SELECT, transaction },
        );

        const existingToolNames = existingTools.map((tool) => tool.name);
        const toolsToCreate = toolNames.filter(
          (name) => !existingToolNames.includes(name),
        );

        // Create missing tools in lookups table
        if (toolsToCreate.length > 0) {
          const newTools = toolsToCreate.map((name) => ({
            name,
            lookupType: 'tool',
            createdAt: now,
            updatedAt: now,
          }));

          await queryInterface.bulkInsert('lookups', newTools, { transaction });
        }

        // Get all tools again after potential insertions
        const allTools = await queryInterface.sequelize.query(
          `SELECT id, name FROM lookups WHERE "lookupType" = 'tool'`,
          { type: Sequelize.QueryTypes.SELECT, transaction },
        );

        // Create a mapping of tool names to IDs
        const toolMap = {};
        allTools.forEach((tool) => {
          toolMap[tool.name] = tool.id;
        });

        const vendorTools = [
          // Vendor 1 - Legal Translator
          {
            id: 1,
            vendorId: 1,
            toolId: toolMap['SDL Trados Studio'] || toolMap['Trados'], // fallback to existing 'Trados'
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 2,
            vendorId: 1,
            toolId: toolMap['memoQ'] || toolMap['MemoQ'], // fallback to existing 'MemoQ'
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 2 - Medical Translator
          {
            id: 3,
            vendorId: 2,
            toolId: toolMap['Wordfast Pro'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 4,
            vendorId: 2,
            toolId: toolMap['CAT Tool'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 3 - Legal Specialist
          {
            id: 5,
            vendorId: 3,
            toolId: toolMap['Déjà Vu'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 6,
            vendorId: 3,
            toolId: toolMap['Transit NXT'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 4 - Technical Translator
          {
            id: 7,
            vendorId: 4,
            toolId: toolMap['SDL Trados Studio'] || toolMap['Trados'], // fallback to existing 'Trados'
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 8,
            vendorId: 4,
            toolId: toolMap['Across'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 5 - Business Translator
          {
            id: 9,
            vendorId: 5,
            toolId: toolMap['OmegaT'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 10,
            vendorId: 5,
            toolId: toolMap['Memsource'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 6 - Literary Translator
          {
            id: 11,
            vendorId: 6,
            toolId: toolMap['SmartCAT'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 12,
            vendorId: 6,
            toolId: toolMap['Phrase'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 7 - Technical Specialist
          {
            id: 13,
            vendorId: 7,
            toolId: toolMap['MultiTerm'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 14,
            vendorId: 7,
            toolId: toolMap['XTM Cloud'],
            createdAt: now,
            updatedAt: now,
          },
          // Vendor 8 - Financial Translator
          {
            id: 15,
            vendorId: 8,
            toolId: toolMap['Lokalise'],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 16,
            vendorId: 8,
            toolId: toolMap['Crowdin'],
            createdAt: now,
            updatedAt: now,
          },
        ];

        // Filter out any entries with undefined toolId
        const validVendorTools = vendorTools.filter(
          (vt) => vt.toolId !== undefined,
        );

        if (validVendorTools.length > 0) {
          await queryInterface.bulkInsert('vendor_tools', validVendorTools, {
            transaction,
          });
        } else {
          console.log(
            '⚠️ No valid vendor tools to insert (no matching tool IDs found)',
          );
        }
      }

      await transaction.commit();
      console.log('✅ Vendor tools data seeded successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor tools data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('vendor_tools', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor tools data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor tools data:', error);
      throw error;
    }
  },
};
