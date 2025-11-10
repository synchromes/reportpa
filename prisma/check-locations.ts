import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('📍 Checking existing locations in database...\n');

  const locations = await prisma.location.findMany({
    select: {
      id: true,
      code: true,
      name: true,
    },
    orderBy: {
      code: 'asc'
    }
  });

  console.log(`Found ${locations.length} locations:\n`);
  console.log('ID\tCODE\t\t\tNAME');
  console.log('='.repeat(80));

  locations.forEach(loc => {
    console.log(`${loc.id}\t${loc.code.padEnd(20)}\t${loc.name}`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
