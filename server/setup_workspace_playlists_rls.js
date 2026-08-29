import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Applying RLS for workspace_playlists...');

  try {
    // 1. Enable RLS on the table
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "workspace_playlists" ENABLE ROW LEVEL SECURITY;
    `);
    
    // 2. Drop existing policies if any
    await prisma.$executeRawUnsafe(`
      DROP POLICY IF EXISTS "Users can view workspace_playlists of their workspaces" ON "workspace_playlists";
    `);
    await prisma.$executeRawUnsafe(`
      DROP POLICY IF EXISTS "Users can insert workspace_playlists to their workspaces" ON "workspace_playlists";
    `);
    await prisma.$executeRawUnsafe(`
      DROP POLICY IF EXISTS "Users can delete workspace_playlists from their workspaces" ON "workspace_playlists";
    `);

    // 3. Create SELECT policy (user can see playlists linked to workspaces they own)
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "Users can view workspace_playlists of their workspaces" 
      ON "workspace_playlists" FOR SELECT 
      USING (
        EXISTS (
          SELECT 1 FROM workspaces 
          WHERE workspaces.id = workspace_playlists."workspaceId" 
          AND workspaces."userId" = auth.uid()::text
        )
      );
    `);

    // 4. Create INSERT policy
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "Users can insert workspace_playlists to their workspaces" 
      ON "workspace_playlists" FOR INSERT 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM workspaces 
          WHERE workspaces.id = workspace_playlists."workspaceId" 
          AND workspaces."userId" = auth.uid()::text
        )
      );
    `);

    // 5. Create DELETE policy
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "Users can delete workspace_playlists from their workspaces" 
      ON "workspace_playlists" FOR DELETE 
      USING (
        EXISTS (
          SELECT 1 FROM workspaces 
          WHERE workspaces.id = workspace_playlists."workspaceId" 
          AND workspaces."userId" = auth.uid()::text
        )
      );
    `);

    console.log('✅ workspace_playlists RLS policies applied successfully.');

  } catch (err) {
    console.error('❌ Error applying RLS:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
