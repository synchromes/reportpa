import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Location code mapping
const locationCodes: { [key: string]: string } = {
  'Sanggau Kapuas': 'SGU001',
  'Balai Karangan': 'SGU002',
};

// Additional employee location updates (27-31)
const updates = [
  { name: 'JOSE ARMANDO PUTRATAMA', newLocation: 'Sanggau Kapuas' },
  { name: 'RIFQI ALFARABI', newLocation: 'Balai Karangan' },
  { name: 'RIZKY HIDAYAT', newLocation: 'Sanggau Kapuas' },
  { name: 'AR RIZKI CINDY INDAH KUSUMAWATI', newLocation: 'Sanggau Kapuas' }, // Arrizki Cindy
  { name: 'IRINE DEARINI', newLocation: 'Sanggau Kapuas' },
];

async function main() {
  console.log('🚀 Starting location update for 5 additional employees...\n');

  // 1. Get all locations
  console.log('📍 Fetching locations from database...');
  const locations = await prisma.location.findMany();
  console.log(`Found ${locations.length} locations\n`);

  // Create location code to ID mapping
  const locationCodeToId: { [key: string]: number } = {};
  locations.forEach(loc => {
    locationCodeToId[loc.code] = loc.id;
  });

  // 2. Process updates
  let successCount = 0;
  let notFoundCount = 0;
  let failCount = 0;
  const errors: string[] = [];
  const successful: string[] = [];
  const notFound: string[] = [];

  for (const update of updates) {
    try {
      // Find user by name
      const user = await prisma.user.findFirst({
        where: {
          fullName: update.name
        },
        include: {
          location: true
        }
      });

      if (!user) {
        notFoundCount++;
        notFound.push(`⚠️  ${update.name} - User not found in database`);
        continue;
      }

      // Get new location ID
      const locationCode = locationCodes[update.newLocation];
      const newLocationId = locationCode ? locationCodeToId[locationCode] : null;

      if (!newLocationId) {
        failCount++;
        errors.push(`❌ ${update.name} - Location "${update.newLocation}" not found`);
        continue;
      }

      // Check if already at correct location
      if (user.locationId === newLocationId) {
        console.log(`✓ ${update.name} - Already at ${update.newLocation}, skipping`);
        successCount++;
        continue;
      }

      // Update location
      const oldLocation = user.location?.name || 'Unknown';
      await prisma.user.update({
        where: { id: user.id },
        data: { locationId: newLocationId }
      });

      successCount++;
      successful.push(`✅ ${update.name}: ${oldLocation} → ${update.newLocation}`);
      console.log(`✅ ${update.name}: ${oldLocation} → ${update.newLocation}`);

    } catch (error) {
      failCount++;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`❌ ${update.name}: ${errorMsg}`);
    }
  }

  // 3. Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 LOCATION UPDATE SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Updates Requested: ${updates.length}`);
  console.log(`✅ Successfully Updated:  ${successCount}`);
  console.log(`⚠️  Not Found:            ${notFoundCount}`);
  console.log(`❌ Failed:                ${failCount}`);
  console.log('='.repeat(70));

  if (successful.length > 0) {
    console.log('\n✅ SUCCESSFUL UPDATES:');
    successful.forEach(msg => console.log(msg));
  }

  if (notFound.length > 0) {
    console.log('\n⚠️  NOT FOUND:');
    notFound.forEach(msg => console.log(msg));
  }

  if (errors.length > 0) {
    console.log('\n❌ ERRORS:');
    errors.forEach(err => console.log(err));
  }

  console.log('\n✅ Location update completed!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during location update:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
