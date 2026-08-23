const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupRLS() {
  try {
    console.log('Setting up Playlists RLS policies...');

    await prisma.$executeRawUnsafe(`CREATE POLICY "playlists_all" ON playlists FOR ALL USING ("userId" = auth.uid()::text)`);
      
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "playlist_items_all" ON playlist_items FOR ALL 
      USING (
        EXISTS (
          SELECT 1 FROM playlists 
          WHERE playlists.id = playlist_items."playlistId" 
          AND playlists."userId" = auth.uid()::text
        )
      )
    `);

    console.log('Playlists RLS policies applied!');
  } catch (e) {
    console.error('Error applying RLS:', e);
  } finally {
    await prisma.$disconnect();
  }
}
setupRLS();
