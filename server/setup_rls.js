const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up RLS policies...');

    // 1. Users table
    await prisma.$executeRawUnsafe(`CREATE POLICY "users_select" ON users FOR SELECT USING (true)`);
    await prisma.$executeRawUnsafe(`CREATE POLICY "users_insert" ON users FOR INSERT WITH CHECK ("supabaseId" = auth.uid()::text)`);
    await prisma.$executeRawUnsafe(`CREATE POLICY "users_update" ON users FOR UPDATE USING ("supabaseId" = auth.uid()::text)`);

    // 2. Workspaces
    await prisma.$executeRawUnsafe(`CREATE POLICY "workspaces_all" ON workspaces FOR ALL USING ("userId" = auth.uid()::text)`);

    // 3. Resources
    await prisma.$executeRawUnsafe(`CREATE POLICY "resources_all" ON resources FOR ALL USING ("userId" = auth.uid()::text)`);

    // 4. Workspace Resources
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "workspace_resources_all" ON workspace_resources FOR ALL 
      USING (
        EXISTS (
          SELECT 1 FROM workspaces 
          WHERE workspaces.id = workspace_resources."workspaceId" 
          AND workspaces."userId" = auth.uid()::text
        )
      )
    `);

    console.log('RLS policies successfully applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
