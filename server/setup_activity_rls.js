const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up Activity RLS policies...');

    await prisma.$executeRawUnsafe(`CREATE POLICY "activities_all" ON activities FOR ALL USING ("userId" = auth.uid()::text)`);

    console.log('Activity RLS policies applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
