'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_requests_request_type";',
    );
    await queryInterface.createTable('requests', {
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
      title: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      request_type: {
        type: Sequelize.ENUM('vm', 'le', 'dtp', 'quote_request'),
        allowNull: false,
        comment: 'VM Request, Language Expert, Desktop Publishing',
      },
      request_purpose: {
        type: Sequelize.STRING,
        allowNull: false,
        comment: 'Purpose of the request - why it is needed',
      },
      status: {
        type: Sequelize.ENUM(
          'pending',
          'assigned',
          'in_progress',
          'review',
          'completed',
          'cancelled',
          'on_hold',
        ),
        defaultValue: 'pending',
        allowNull: false,
      },
      priority: {
        type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'),
        defaultValue: 'medium',
        allowNull: false,
      },
      deadline_date: {
        type: Sequelize.DATE,
        allowNull: false,
        comment: 'Expected completion deadline',
      },
      expected_tat: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Expected Turnaround Time',
      },
      task_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        comment: 'Task this request is related to',
        references: {
          model: 'tasks',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      job_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        comment: 'Job this request is related to',
        references: {
          model: 'jobs',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      tenant_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      custom_fields: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      created_by_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      updated_by_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      client_info: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Client information object containing client details',
      },
      task_services: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Array of task services with their details',
      },
      attachments: {
        type: Sequelize.JSON,
        allowNull: true,
        comment:
          'Array of file attachment references to uploaded files in file manager',
      },
      people: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Array of user IDs assigned to this request',
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('now()'),
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add indexes for better performance
    await queryInterface.addIndex('requests', {
      fields: ['task_id'],
      name: 'requests_task_id',
      where: {
        task_id: {
          [Sequelize.Op.ne]: null,
        },
      },
    });

    await queryInterface.addIndex('requests', {
      fields: ['tenant_id'],
      name: 'requests_tenant_id',
      where: {
        tenant_id: {
          [Sequelize.Op.ne]: null,
        },
      },
    });

    await queryInterface.addIndex('requests', {
      fields: ['status'],
      name: 'requests_status',
    });

    await queryInterface.addIndex('requests', {
      fields: ['priority'],
      name: 'requests_priority',
    });

    await queryInterface.addIndex('requests', {
      fields: ['deadline_date'],
      name: 'requests_deadline_date',
    });

    await queryInterface.addIndex('requests', {
      fields: ['created_by_id'],
      name: 'requests_created_by_id',
      where: {
        created_by_id: {
          [Sequelize.Op.ne]: null,
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('requests');
  },
};
