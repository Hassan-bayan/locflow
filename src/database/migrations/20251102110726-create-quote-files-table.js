'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('quote_files', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.BIGINT,
      },
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        allowNull: false,
        unique: true,
      },
      quoteId: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'quotes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      direction: {
        type: Sequelize.ENUM('in', 'out'),
        allowNull: false,
        defaultValue: 'in',
      },
      attachmentUrl: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add indexes
    await queryInterface.addIndex('quote_files', ['quoteId']);
    await queryInterface.addIndex('quote_files', ['direction']);
    await queryInterface.addIndex('quote_files', ['createdAt']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('quote_files');
  },
};
