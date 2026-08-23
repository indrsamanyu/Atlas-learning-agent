const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up Progress RLS policy...');

    await prisma.$executeRawUnsafe(`
      CREATE POLICY "progress_all" ON progress FOR ALL 
      USING (
        EXISTS (
          SELECT 1 FROM resources 
          WHERE resources.id = progress."resourceId" 
          AND resources."userId" = auth.uid()::text
        )
      )
    `);

    console.log('Progress RLS policy applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
