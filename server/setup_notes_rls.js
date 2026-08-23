const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up Notes RLS policy...');

    await prisma.$executeRawUnsafe(`
      CREATE POLICY "notes_all" ON notes FOR ALL 
      USING (
        ("workspaceId" IS NOT NULL AND EXISTS (SELECT 1 FROM workspaces WHERE id = notes."workspaceId" AND "userId" = auth.uid()::text))
        OR 
        ("resourceId" IS NOT NULL AND EXISTS (SELECT 1 FROM resources WHERE id = notes."resourceId" AND "userId" = auth.uid()::text))
      )
    `);

    console.log('Notes RLS policy applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
