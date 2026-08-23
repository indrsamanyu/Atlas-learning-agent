const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up Tags RLS policies...');

    await prisma.$executeRawUnsafe(`CREATE POLICY "tags_all" ON tags FOR ALL USING ("userId" = auth.uid()::text)`);
      
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "workspace_tags_all" ON workspace_tags FOR ALL 
      USING (
        EXISTS (
          SELECT 1 FROM workspaces 
          WHERE workspaces.id = workspace_tags."workspaceId" 
          AND workspaces."userId" = auth.uid()::text
        )
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE POLICY "resource_tags_all" ON resource_tags FOR ALL 
      USING (
        EXISTS (
          SELECT 1 FROM resources 
          WHERE resources.id = resource_tags."resourceId" 
          AND resources."userId" = auth.uid()::text
        )
      )
    `);

    console.log('Tags RLS policies applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
