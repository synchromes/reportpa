import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Location code mapping
const locationCodes: { [key: string]: string } = {
  'Ketapang': 'KTP001',
  'Singkawang': 'SKW001',
  'Sambas': 'SMBS1',
  'Sintang': 'SNT001',
  'Balai Karangan': 'SGU002',
  'Bengkayang': 'BKY001',
};

// Employee location updates
const updates = [
  { name: 'INDRIANI JULYANTI', newLocation: 'Ketapang' },
  { name: 'LYDIA YUANITA JATI KUSUMANINGTYAS', newLocation: 'Ketapang' },
  { name: 'CHAERUL GUZTI MARYADI', newLocation: 'Ketapang' },
  { name: 'MENDY PRESTI MALLDINI', newLocation: 'Ketapang' },
  { name: 'TRI WAHYU PUTRA', newLocation: 'Ketapang' },
  { name: 'WIDYA FATMASARI', newLocation: 'Singkawang' },
  { name: 'CHANDRA CLOUDIA ZEIN', newLocation: 'Singkawang' },
  { name: 'FAHD ABDULLAH', newLocation: 'Sambas' },
  { name: 'HABIB', newLocation: 'Sambas' },
  { name: 'KHOERUN NISA FAJARI', newLocation: 'Sambas' },
  { name: 'GRACE NADA ARNELIA BR NAINGGOLAN', newLocation: 'Sambas' },
  { name: 'AMANDA CORNELLIA', newLocation: 'Singkawang' },
  { name: 'M.FAIZ R.A PRAWRADIENNAGARA', newLocation: 'Singkawang' },
  { name: 'M. ZAKI ABDILLAH', newLocation: 'Sintang' },
  { name: 'AKMAL MUHAMMAD RIDHO', newLocation: 'Sintang' },
  { name: 'KHOLIL NOER VELAYATI', newLocation: 'Balai Karangan' },
  { name: 'KADAFI LABURA AKBAR', newLocation: 'Sintang' },
  { name: 'ARUM WISANTAYA', newLocation: 'Bengkayang' },
  { name: 'MUHAMMAD ALI DAFA', newLocation: 'Sintang' },
  { name: 'GALANG PATRIA BANGSA', newLocation: 'Sintang' },
  { name: 'GILANG CAHYO PANYULUH', newLocation: 'Sintang' },
  { name: 'DAMAR AMANAH PUTRA PRATAMA', newLocation: 'Sintang' },
  { name: 'M. RIZKY FARRAZ ZIDAN', newLocation: 'Sintang' },
  { name: 'TIMOTIUS WIJAYA SITORUS', newLocation: 'Sintang' },
  { name: 'MUHAMMAD RIZKI AMRULLAH', newLocation: 'Sintang' },
  { name: 'AGUNG ARI PUTRA', newLocation: 'Sintang' },
];

async function main() {
  console.log('🚀 Starting location update for 26 employees...\n');

  // 1. Get all locations
  console.log('📍 Fetching locations from database...');
  const locations = await prisma.location.findMany();
  console.log(`Found ${locations.length} locations\n`);

  // Create location code to ID mapping
  const locationCodeToId: { [key: string]: number } = {};
  const locationNameToId: { [key: string]: number } = {};
  locations.forEach(loc => {
    locationCodeToId[loc.code] = loc.id;
    locationNameToId[loc.name] = loc.id;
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
