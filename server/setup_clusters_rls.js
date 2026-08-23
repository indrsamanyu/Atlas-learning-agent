const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Setting up RLS for clusters...');

  // Enable RLS
  await prisma.$executeRawUnsafe(`ALTER TABLE "resource_clusters" ENABLE ROW LEVEL SECURITY;`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "resource_cluster_items" ENABLE ROW LEVEL SECURITY;`);

  // Drop existing policies if any
  try {
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can view their own cluster items" ON "resource_cluster_items";`);
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can insert their own cluster items" ON "resource_cluster_items";`);
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can delete their own cluster items" ON "resource_cluster_items";`);
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can view clusters they have resources in" ON "resource_clusters";`);
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can create clusters" ON "resource_clusters";`);
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Users can update clusters they have resources in" ON "resource_clusters";`);
  } catch (e) {
    console.log("No existing policies to drop.");
  }

  // resource_cluster_items policies
  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can view their own cluster items"
    ON "resource_cluster_items" FOR SELECT
    USING (EXISTS (SELECT 1 FROM "resources" WHERE "resources"."id" = "resource_cluster_items"."resourceId" AND "resources"."userId" = auth.uid()::text));
  `);

  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can insert their own cluster items"
    ON "resource_cluster_items" FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM "resources" WHERE "resources"."id" = "resource_cluster_items"."resourceId" AND "resources"."userId" = auth.uid()::text));
  `);

  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can delete their own cluster items"
    ON "resource_cluster_items" FOR DELETE
    USING (EXISTS (SELECT 1 FROM "resources" WHERE "resources"."id" = "resource_cluster_items"."resourceId" AND "resources"."userId" = auth.uid()::text));
  `);

  // resource_clusters policies
  // Allow all inserts so a user can create an empty cluster before adding items
  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can create clusters"
    ON "resource_clusters" FOR INSERT
    WITH CHECK (true);
  `);

  // In order to let the user select the cluster immediately after inserting, we can check if they own ANY item in it.
  // BUT wait, when inserting, it's empty, so they can't select it.
  // Actually, returning just the cluster doesn't matter much. We can just use the CUID.
  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can view clusters they have resources in"
    ON "resource_clusters" FOR SELECT
    USING (
      EXISTS (
        SELECT 1 FROM "resource_cluster_items"
        JOIN "resources" ON "resources"."id" = "resource_cluster_items"."resourceId"
        WHERE "resource_cluster_items"."clusterId" = "resource_clusters"."id"
        AND "resources"."userId" = auth.uid()::text
      )
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE POLICY "Users can update clusters they have resources in"
    ON "resource_clusters" FOR UPDATE
    USING (
      EXISTS (
        SELECT 1 FROM "resource_cluster_items"
        JOIN "resources" ON "resources"."id" = "resource_cluster_items"."resourceId"
        WHERE "resource_cluster_items"."clusterId" = "resource_clusters"."id"
        AND "resources"."userId" = auth.uid()::text
      )
    );
  `);

  console.log('RLS setup complete.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
