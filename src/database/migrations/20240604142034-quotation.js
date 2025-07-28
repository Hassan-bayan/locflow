'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop existing indexes if they exist
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "quotations_tenantId_name_unique";',
    );

    // Create the table
    await queryInterface.createTable('quotations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.BIGINT,
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        unique: true,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING(255),
      },
      serviceId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'services', // name of the ServiceEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      specializationId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'lookups', // name of the LookupEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      primaryPMId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      clientId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'clients', // name of the ClientEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      projectId: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'projects', // name of the ProjectEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      sourceLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'languages', // name of the LanguageEntity table
          key: 'id',
        },
      },
      targetLanguageId: {
        allowNull: false,
        type: Sequelize.BIGINT,
      },
      status: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: ['New', 'Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'],
      },
      quotationDate: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      validUntil: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      calculationUnitId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'calculation_units', // name of the CalculationUnitEntity table
          key: 'id',
        },
      },
      workQuantity: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      jobInstructions: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      tenantId: {
        allowNull: false,
        type: Sequelize.BIGINT,
        references: {
          model: 'tenants', // name of the TenantEntity table
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      createdById: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users', // name of the UserEntity table
          key: 'id',
        },
        onDelete: 'SET NULL',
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

    // Add the indexes
    await queryInterface.addIndex('quotations', {
      fields: ['tenantId', 'name'],
      unique: true,
      name: 'quotations_tenantId_name_unique',
      where: {
        deletedAt: null,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('quotations');
  },
};
