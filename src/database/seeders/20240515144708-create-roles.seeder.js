/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    // await queryInterface.sequelize.query(`TRUNCATE TABLE "roles";`);
    // await queryInterface.sequelize.query(
    //   `TRUNCATE TABLE "roles" RESTART IDENTITY;`,
    // );

    // Check if there are any existing roles in the database
    const count = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "roles"`,
    );

    // Fetch all permissions from the database
    const permissions = await queryInterface.sequelize.query(
      `SELECT id, name FROM "permissions"`,
    );
    const permissionData = permissions[0];
    const rowCount = count[0][0].count;

    if (rowCount < 1) {
      // Insert roles into the database
      await queryInterface.bulkInsert(
        'roles',
        [
          { name: 'superadmin' },
          { name: 'admin', tenantId: 1 },
          { name: 'PM', tenantId: 1 },
          { name: 'vendor' },
          { name: 'freelancer' },
          { name: 'DTP'},
          { name: 'LE'},
          { name: 'AM', tenantId: 1 },
          { name: 'VM', tenantId: 1 },
          { name: 'BD', tenantId: 1 },
          { name: 'Client' },
        ],
        {},
      );

      // Define roles and their respective permissions
      const rolesPermissions = [];

      // Assign all permissions to superadmin (roleId: 1)
      const superadminPermissions = permissionData.map((perm) => ({
        roleId: 1, // superadmin role ID
        permissionId: perm.id,
      }));

      // Assign all permissions to admin (roleId: 2)
      const adminPermissions = permissionData.map((perm) => ({
        roleId: 2, // admin role ID
        permissionId: perm.id,
      }));

      rolesPermissions.push(...superadminPermissions, ...adminPermissions);

      // Assign specific permissions to PM (roleId: 3)
      const pmPermissions = permissionData
        .filter((perm) =>
          [
            'project.create',
            'project.update',
            'project.delete',
            'project.view',
            'job.view',
            'job.create',
            'job.update',
            'job.delete',
            'task.view',
            'task.create',
            'task.update',
            'task.delete',
          ].includes(perm.name),
        )
        .map((perm) => ({
          roleId: 3, // PM role ID
          permissionId: perm.id,
        }));

      rolesPermissions.push(...pmPermissions);

      // Assign vendor-specific permissions (roleId: 4)
      const vendorPermissions = permissionData
        .filter((perm) => ['project.view', 'job.view'].includes(perm.name))
        .map((perm) => ({
          roleId: 4, // vendor role ID
          permissionId: perm.id,
        }));

      rolesPermissions.push(...vendorPermissions);

      // Assign freelancer-specific permissions (roleId: 5)
      const freelancerPermissions = permissionData
        .filter((perm) => ['task.view'].includes(perm.name))
        .map((perm) => ({
          roleId: 5, // freelancer role ID
          permissionId: perm.id,
        }));

      rolesPermissions.push(...freelancerPermissions);

      // Insert role-permission associations into 'roles_permissions' table
      await queryInterface.bulkInsert(
        'roles_permissions',
        rolesPermissions,
        {},
      );
    }
  },

  async down(queryInterface, Sequelize) {
    // Remove inserted roles and permissions associations in case of rollback
    await queryInterface.bulkDelete('roles', null, {});
    await queryInterface.bulkDelete('roles_permissions', null, {});
  },
};
